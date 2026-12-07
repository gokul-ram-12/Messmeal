// src/lib/exportUtils.js
// Modular Excel/CSV export helpers with lazy-loaded ExcelJS/PapaParse so students never download spreadsheet code.

import { COMMITTEE_ROLES } from './constants';
import { extractStudentRegNo } from './utils';

export const loadExcelJS = async () => {
    const mod = await import('exceljs');
    if (mod?.Workbook) return mod;
    if (mod?.default?.Workbook) return mod.default;
    if (typeof window !== 'undefined' && window.ExcelJS?.Workbook) return window.ExcelJS;
    throw new Error('Failed to load ExcelJS workbook engine.');
};

const appendRowsWorksheet = (workbook, sheetName, rows) => {
    const safeName = String(sheetName || 'Sheet1').replace(/[\\/?*[\]:]/g, ' ').trim().slice(0, 31) || 'Sheet1';
    const ws = workbook.addWorksheet(safeName);
    const list = Array.isArray(rows) ? rows : [];
    if (list.length === 0) return ws;

    const headers = Object.keys(list[0]);
    ws.addRow(headers);
    const headerRow = ws.getRow(1);
    headerRow.font = { bold: true };

    list.forEach((rowObj) => {
        ws.addRow(headers.map((key) => {
            const val = rowObj?.[key];
            return val === undefined || val === null ? '' : val;
        }));
    });

    headers.forEach((key, idx) => {
        const col = ws.getColumn(idx + 1);
        const maxLen = Math.min(
            Math.max(key.length, ...list.slice(0, 50).map((r) => String(r?.[key] ?? '').length)) + 3,
            48
        );
        col.width = Math.max(maxLen, 12);
    });
    return ws;
};

export const buildMultiSheetXlsxBuffer = async (sheets) => {
    const ExcelJS = await loadExcelJS();
    const workbook = new ExcelJS.Workbook();
    (sheets || []).forEach(({ name, rows }) => {
        appendRowsWorksheet(workbook, name, rows);
    });
    return workbook.xlsx.writeBuffer();
};

export const exportMultiSheetExcel = async (sheets, filename) => {
    const buffer = await buildMultiSheetXlsxBuffer(sheets);
    const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = String(filename).endsWith('.xlsx') ? filename : `${filename}.xlsx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export const rowsToCsvString = async (rows) => {
    const mod = await import('papaparse');
    const Papa = mod.default || mod;
    return Papa.unparse(Array.isArray(rows) ? rows : []);
};

export const formatExcelDate = (val) => {
    if (!val) return '';
    try {
        if (typeof val?.toDate === 'function') return val.toDate().toLocaleString();
        if (typeof val?.seconds === 'number') return new Date(val.seconds * 1000).toLocaleString();
        const d = new Date(val);
        return Number.isNaN(d.getTime()) ? String(val) : d.toLocaleString();
    } catch {
        return '';
    }
};

export const getRecordIdentity = (rec, userByIdMap) => {
    const owner = rec?.studentId && userByIdMap ? userByIdMap.get(rec.studentId) : null;
    const email = String(rec?.email || owner?.email || '').trim().toLowerCase();
    const isFac = owner?.role === 'faculty' || email.endsWith('@vitap.ac.in') || email.endsWith('@vit.ac.in');
    const regNo = isFac
        ? ''
        : String(rec?.registrationId || owner?.registrationId || extractStudentRegNo(email) || '').trim().toUpperCase();
    return { email, regNo, isFac, owner };
};

export const exportToExcel = async (data, filename) => {
    await exportMultiSheetExcel([{ name: 'Sheet1', rows: data }], filename);
};

export const exportUsersExcel = async (filteredUsers) => {
    const data = filteredUsers.map((u, i) => {
        const email = String(u.email || '').trim().toLowerCase();
        const isFac = u.role === 'faculty';
        const regNo = isFac ? '' : (u.registrationId || extractStudentRegNo(email) || '');
        return {
            'S.No': i + 1,
            'Email': email,
            'Registration No': regNo,
            'Name': u.name || '',
            'Role': u.role || '',
            'Hostel': u.hostel || '',
            'Mess Type': u.messType || '',
            'Studying Year': isFac ? '' : (u.studyingYear || ''),
            'Committee Role': u.committeeRole ? (COMMITTEE_ROLES[u.committeeRole] || '') : '',
            'Status': u.approved ? 'Active' : 'Inactive',
            'Created At': formatExcelDate(u.createdAt),
            'Last Active': formatExcelDate(u.lastActive)
        };
    });
    await exportToExcel(data, `MessMeal_Users_${new Date().toLocaleDateString('en-CA')}`);
    return data.length;
};

export const exportRatingsExcel = async (rows, userByIdMap) => {
    const clean = rows.map((r, i) => {
        const { email, regNo, isFac, owner } = getRecordIdentity(r, userByIdMap);
        return {
            'S.No': i + 1,
            'Email': email,
            'Registration No': regNo,
            'Name': r.studentName || owner?.name || '',
            'Hostel': r.hostel || '',
            'Mess Type': r.messType || '',
            'Studying Year': isFac ? '' : (r.studyingYear || owner?.studyingYear || ''),
            'Meal': r.mealType || '',
            'Rating': r.rating ?? '',
            'Comment': r.comment || '',
            'Date': r.date || '',
            'Timestamp': formatExcelDate(r.createdAt)
        };
    });
    await exportToExcel(clean, `MessMeal_Ratings_${new Date().toLocaleDateString('en-CA')}`);
    return clean.length;
};

export const exportReportsExcel = async (rows, userByIdMap) => {
    const clean = rows.map((r, i) => {
        const { email, regNo, owner } = getRecordIdentity(r, userByIdMap);
        return {
            'S.No': i + 1,
            'Email': email,
            'Registration No': regNo,
            'Name': owner?.name || '',
            'Hostel': r.hostel || '',
            'Mess Type': r.messType || '',
            'Description': r.description || '',
            'Status': r.status || 'pending',
            'Screenshot Attached': r.proofImage ? 'Yes' : 'No',
            'Timestamp': formatExcelDate(r.createdAt)
        };
    });
    await exportToExcel(clean, `MessMeal_Reports_${new Date().toLocaleDateString('en-CA')}`);
    return clean.length;
};

export const exportProofsExcel = async (rows, userByIdMap) => {
    const clean = rows.map((p, i) => {
        const { email, regNo, isFac, owner } = getRecordIdentity(p, userByIdMap);
        return {
            'S.No': i + 1,
            'Email': email,
            'Registration No': regNo,
            'Name': p.studentName || owner?.name || '',
            'Hostel': p.hostel || '',
            'Mess Type': p.messType || '',
            'Studying Year': isFac ? '' : (p.studyingYear || owner?.studyingYear || ''),
            'Meal': p.session || p.mealType || '',
            'Date': p.date || '',
            'Description': p.description || '',
            'Status': p.status || 'Pending',
            'Images Attached': Array.isArray(p.images) ? p.images.length : (p.imageUrl ? 1 : 0),
            'Timestamp': formatExcelDate(p.createdAt)
        };
    });
    await exportToExcel(clean, `MessMeal_Complaint_Proofs_${new Date().toLocaleDateString('en-CA')}`);
    return clean.length;
};

const getChecklistMealsByRole = (committeeRole) => (
    committeeRole === 'mess_attendant'
        ? ['Breakfast', 'Lunch', 'Snacks', 'Dinner']
        : ['Breakfast', 'Lunch', 'Dinner']
);

export const exportChecklistRowsExcel = async (filteredChecklists, checklistDateFilter, userByIdMap) => {
    const rows = [];
    filteredChecklists.forEach(checklist => {
        const items = checklist.items || {};
        const mealsForRole = getChecklistMealsByRole(checklist.committeeRole);
        const email = checklist.submittedByEmail || userByIdMap?.get(checklist.submittedBy)?.email || '';
        const regNo = checklist.submittedByRegNo || userByIdMap?.get(checklist.submittedBy)?.registrationId || '';
        const timestamp = formatExcelDate(checklist.submittedAt || checklist.lastEditedAt || checklist.updatedAt || checklist.createdAt);

        Object.entries(items).forEach(([itemId, meals]) => {
            if (typeof meals === 'object' && meals.Breakfast !== undefined) {
                mealsForRole.forEach(meal => {
                    const entry = meals[meal] || {};
                    rows.push({
                        'Email': email,
                        'Registration No': regNo,
                        'Date': checklist.date || checklist.month || '',
                        'Hostel': checklist.hostel || '',
                        'Committee': COMMITTEE_ROLES[checklist.committeeRole] || checklist.committeeRole,
                        'Item': itemId,
                        'Meal': meal,
                        'Status': entry.status || '',
                        'Remarks': entry.remarks || '',
                        'Submitted': checklist.submitted ? 'Yes' : 'No',
                        'Timestamp': timestamp
                    });
                });
            } else {
                const entry = meals || {};
                rows.push({
                    'Email': email,
                    'Registration No': regNo,
                    'Date': checklist.date || checklist.month || '',
                    'Hostel': checklist.hostel || '',
                    'Committee': COMMITTEE_ROLES[checklist.committeeRole] || checklist.committeeRole,
                    'Item': itemId,
                    'Meal': 'Monthly',
                    'Status': entry.status || '',
                    'Remarks': entry.remarks || '',
                    'Submitted': checklist.submitted ? 'Yes' : 'No',
                    'Timestamp': timestamp
                });
            }
        });
    });

    if (rows.length === 0) return 0;
    await exportToExcel(rows, `Checklists_${checklistDateFilter}`);
    return rows.length;
};

export const exportChecklistHistoryExcel = async (checklist, userByIdMap) => {
    const items = checklist.items || {};
    const mealsForRole = getChecklistMealsByRole(checklist.committeeRole);
    const isDailyChecklist = Object.values(items).some(item =>
        item && typeof item === 'object' && mealsForRole.some(meal => item[meal] !== undefined)
    );

    const baseMeta = {
        'Email': checklist.submittedByEmail || userByIdMap?.get(checklist.submittedBy)?.email || '',
        'Registration No': checklist.submittedByRegNo || userByIdMap?.get(checklist.submittedBy)?.registrationId || '',
        'Date': checklist.date || checklist.month || '',
        'Hostel': checklist.hostel || '',
        'Committee': COMMITTEE_ROLES[checklist.committeeRole] || checklist.committeeRole || '',
        'Submitted': checklist.submitted ? 'Yes' : 'No',
        'Timestamp': formatExcelDate(checklist.submittedAt || checklist.lastEditedAt || checklist.updatedAt || checklist.createdAt)
    };

    const attendanceRows = [];
    const remarksRows = [];
    const sessionRows = [];

    Object.entries(items).forEach(([itemId, itemValue]) => {
        if (isDailyChecklist) {
            mealsForRole.forEach(meal => {
                const entry = itemValue?.[meal] || {};
                attendanceRows.push({ ...baseMeta, 'Item': itemId, 'Meal': meal, 'Status': entry.status || '' });
                remarksRows.push({ ...baseMeta, 'Item': itemId, 'Meal': meal, 'Remarks': entry.remarks || '' });
            });
        } else {
            attendanceRows.push({ ...baseMeta, 'Item': itemId, 'Meal': 'Monthly', 'Status': itemValue?.status || '' });
            remarksRows.push({ ...baseMeta, 'Item': itemId, 'Meal': 'Monthly', 'Remarks': itemValue?.remarks || '' });
        }
    });

    if (checklist.sessionRemarks) {
        mealsForRole.forEach(meal => {
            if (checklist.sessionRemarks[meal]) {
                sessionRows.push({ ...baseMeta, 'Meal': meal, 'Session Remarks': checklist.sessionRemarks[meal] });
            }
        });
    }

    const sheets = [
        { name: 'Attendance', rows: attendanceRows.length > 0 ? attendanceRows : [baseMeta] },
        { name: 'Remarks', rows: remarksRows.length > 0 ? remarksRows : [baseMeta] }
    ];
    if (sessionRows.length > 0) {
        sheets.push({ name: 'Session Remarks', rows: sessionRows });
    }
    await exportMultiSheetExcel(
        sheets,
        `Checklist_History_${checklist.committeeRole || 'committee'}_${checklist.hostel || 'hostel'}_${checklist.date || checklist.month || 'selected'}`
    );
};
