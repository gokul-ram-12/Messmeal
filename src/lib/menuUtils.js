import { doc, writeBatch, serverTimestamp } from 'firebase/firestore';
import { db, appId } from './firebase';
import { loadExcelJS } from './exportUtils';

/**
 * Clean cell text and identify (NV) tags.
 */
const cleanItemXLSX = (item) => {
    if (!item) return null;
    const cleaned = String(item).trim().replace(/^,+|,+$/g, '').trim();
    if (!cleaned) return null;
    return cleaned;
};

const getExcelCellValue = (cell) => {
    if (!cell) return null;
    const val = cell.value;
    if (val === undefined || val === null) return null;
    if (typeof val === 'object') {
        if (Array.isArray(val.richText)) {
            return val.richText.map((part) => part.text || '').join('');
        }
        if (val.result !== undefined && val.result !== null) return val.result;
        if (val.text !== undefined && val.text !== null) return val.text;
        if (val instanceof Date) return val.toISOString();
    }
    return val;
};

/**
 * Parses XLSX/CSV files using dynamically loaded ExcelJS/PapaParse so students don't download it.
 */
export const parseMenuXLSX = async (file, selectedMonth, selectedYear) => {
    const isCsv = String(file?.name || '').toLowerCase().endsWith('.csv');
    let rows = [];

    if (isCsv) {
        const text = await file.text();
        const mod = await import('papaparse');
        const Papa = mod.default || mod;
        const parsed = Papa.parse(text, { skipEmptyLines: false });
        rows = Array.isArray(parsed?.data) ? parsed.data : [];
    } else {
        const buffer = await file.arrayBuffer();
        const ExcelJS = await loadExcelJS();
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(buffer);
        const worksheet = workbook.worksheets[0];
        if (!worksheet) {
            throw new Error('No worksheet found in uploaded Excel file.');
        }

        const totalCols = Math.max(worksheet.columnCount || 0, 5);
        for (let r = 1; r <= worksheet.rowCount; r++) {
            const row = worksheet.getRow(r);
            const rowArr = [];
            for (let c = 1; c <= totalCols; c++) {
                rowArr.push(getExcelCellValue(row.getCell(c)));
            }
            rows.push(rowArr);
        }
    }

    const monthName = new Date(selectedYear, selectedMonth, 1).toLocaleString('default', { month: 'long' });
    const finalMenu = {
        month: `${monthName} ${selectedYear}`,
        year: selectedYear,
        monthNum: selectedMonth,
        days: []
    };

    let currentDayObj = null;

    // Start from row 2 (index 2) skipping Title (0) and Headers (1)
    for (let i = 2; i < rows.length; i++) {
        const row = rows[i];
        if (!row || row.length === 0) continue;

        const colA = row[0] ? String(row[0]).trim() : '';

        // Stop if footer found
        if (colA.toUpperCase().includes("MESS SERVICE INSTRUCTIONS") ||
            colA.toUpperCase().includes("NOTE:")) {
            break;
        }

        // If Col A has text, start a new day group
        if (colA !== '') {
            if (currentDayObj) {
                finalMenu.days.push(currentDayObj);
            }

            // Parse "Sun   1,15,29" -> dayAbbr: "Sun", dates: [1,15,29]
            const dateLabel = colA;
            const dayAbbrMatch = dateLabel.match(/[a-zA-Z]+/);
            const dayAbbr = dayAbbrMatch ? dayAbbrMatch[0] : '';

            const dayNumbers = dateLabel.match(/\d+/g);
            const datesArray = dayNumbers ? dayNumbers.map(d => parseInt(d, 10)) : [];

            currentDayObj = {
                dateLabel,
                dayAbbr,
                dates: datesArray,
                breakfast: [],
                lunch: [],
                snacks: [],
                dinner: []
            };
        }

        if (!currentDayObj) continue;

        // Collect meals
        const b = cleanItemXLSX(row[1]);
        const l = cleanItemXLSX(row[2]);
        const s = cleanItemXLSX(row[3]);
        const d = cleanItemXLSX(row[4]);

        if (b) currentDayObj.breakfast.push(b);
        if (l) currentDayObj.lunch.push(l);
        if (s) currentDayObj.snacks.push(s);
        if (d) currentDayObj.dinner.push(d);
    }

    // Push the last day group object
    if (currentDayObj) {
        finalMenu.days.push(currentDayObj);
    }

    return finalMenu;
};

/**
 * Uploads the monthly parsed menu object to Firestore.
 * Document ID format: HOSTEL_MESSTYPE_YEAR_MONTH
 * Example: MENS_VEG_2026_2
 */
export const uploadMenuBatch = async (processedMenu, targets, messTypes, userId) => {
    const batch = writeBatch(db);
    let count = 0;

    const types = Array.isArray(messTypes) ? messTypes : [messTypes];

    targets.forEach(rawHostel => {
        const hostel = String(rawHostel).trim().toUpperCase();
        types.forEach(rawMessType => {
            const messType = String(rawMessType).trim().toUpperCase();
            const docId = `${hostel}_${messType}_${processedMenu.year}_${processedMenu.monthNum}`;
            const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'menus', docId);

            batch.set(docRef, {
                ...processedMenu,
                hostel,
                messType,
                updatedAt: serverTimestamp(),
                updatedBy: userId
            }, { merge: false }); // Rewrite the entire month document
            count++;
        });
    });

    const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Upload timed out. Check Firestore rules allow writes.')), 20000)
    );
    await Promise.race([batch.commit(), timeoutPromise]);
    return count;
};
