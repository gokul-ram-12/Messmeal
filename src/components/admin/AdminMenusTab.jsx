
import React from 'react';
export const AdminMenusTab = (props) => {
    return (
        
                    <div className="space-y-8 max-w-4xl">
                        <Card className="border border-success/30 bg-success/10  shadow-[0_0_15px_rgba(34,197,94,0.05)]">
                            <h3 className="font-heading font-semibold text-success mb-2 flex items-center gap-3 text-lg tracking-tight">
                                <FileSpreadsheet size={24} /> Bulk Upload CSV/Excel
                            </h3>
                            <p className="text-sm text-success/80 mb-6 font-medium">
                                Expected Columns: Date, Breakfast, Lunch, Snacks, Dinner.
                            </p>
                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                                <Select
                                    label="Month"
                                    value={csvMonth}
                                    onChange={(val) => setCsvMonth(Number(val))}
                                    options={monthOptions}
                                />
                                <Select
                                    label="Year"
                                    value={csvYear}
                                    onChange={(val) => setCsvYear(Number(val))}
                                    options={yearOptions}
                                />
                                <Select
                                    label="Target"
                                    value={uploadHostel}
                                    onChange={setUploadHostel}
                                    options={getHostelOptions()}
                                />
                                <Select
                                    label="Mess Type"
                                    value={uploadMessType}
                                    onChange={setUploadMessType}
                                    options={getMessTypeOptions()}
                                />
                            </div>
                            <div className="flex flex-col sm:flex-row gap-4 items-center">
                                <label className="flex-1 w-full flex items-center justify-center p-4 border border-dashed border-success/40 rounded-xl cursor-pointer hover:bg-success/10 dark:hover:bg-success/20 transition-colors bg-zinc-50 dark:bg-black/20 backdrop-blur-sm">
                                    <input
                                        type="file"
                                        accept=".csv, .xlsx"
                                        onChange={(e) => setCsvFile(e.target.files[0])}
                                        className="hidden"
                                    />
                                    <span className="text-sm font-semibold text-success">
                                        {csvFile ? csvFile.name : 'Choose File to Upload'}
                                    </span>
                                </label>
                                {csvFile && (
                                    <Button onClick={processCSV} loading={uploadingMenu} className="w-full sm:w-auto py-4 px-8 bg-success text-white hover:bg-green-600">
                                        Confirm
                                    </Button>
                                )}
                            </div>
                        </Card>

                        {/* Global Food Limits Card - Unified Entry Point */}
                        <Card className="bg-surface dark:bg-surface border-t-4 border-t-amber-500 border border-amber-500/20 shadow-sm overflow-hidden">
                            <div className="p-6">
                                <h3 className="font-heading font-black text-on-surface mb-2 flex items-center gap-3 text-lg tracking-tight">
                                    <Utensils size={24} className="text-amber-500" /> Publish Mess Service Instructions
                                </h3>
                                <p className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest mb-6">
                                    General guidelines and food quantity limits for students.
                                </p>
                                <div className="space-y-4">
                                    <textarea
                                        value={editFoodLimits}
                                        onChange={(e) => setEditFoodLimits(e.target.value)}
                                        placeholder="Enter all service instructions and food limits here..."
                                        className="w-full p-5 bg-zinc-100 dark:bg-black/40 border border-outline/20 rounded-2xl text-sm outline-none focus:border-amber-500 h-[400px] resize-none transition-all leading-relaxed"
                                    />
                                    <div className="flex justify-end">
                                        <Button
                                            onClick={() => {
                                                setConfirmModal({
                                                    isOpen: true,
                                                    title: 'Publish Instructions?',
                                                    message: 'These instructions will be visible to all students immediately.',
                                                    isDestructive: false,
                                                    onConfirm: async () => {
                                                        setConfirmModal(prev => ({ ...prev, isOpen: false }));
                                                        await onUpdateConfig({ foodLimits: editFoodLimits });
                                                    }
                                                });
                                            }}
                                            className="bg-amber-500 text-white px-10 py-3 rounded-xl shadow-lg shadow-amber-500/20 hover:scale-105 active:scale-95 transition-all text-sm font-black uppercase tracking-widest"
                                            icon={Save}
                                        >
                                            Publish Instructions
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </Card>

                        <Card className="bg-surface dark:bg-surface border border-outline/20 shadow-sm">
                            <h3 className="font-heading font-bold text-on-surface mb-6 flex items-center gap-3 text-lg tracking-tight">
                                <Calendar size={24} className="text-primary dark:text-primary" /> Manual Entry
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                                <div>
                                    <label className="block text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest mb-2">Date</label>
                                    <input
                                        type="date"
                                        value={menuDate}
                                        onChange={(e) => setMenuDate(e.target.value)}
                                        className="w-full p-3 bg-zinc-100 dark:bg-black/40 border border-outline/20 rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 text-zinc-900 text-on-surface transition-colors"
                                    />
                                </div>
                                <Select
                                    label="Target"
                                    value={menuHostel}
                                    onChange={setMenuHostel}
                                    options={getHostelOptions()}
                                />
                                <div>
                                    <Select
                                        label="Mess Type"
                                        value={menuType}
                                        onChange={setMenuType}
                                        options={getMessTypeOptions()}
                                    />
                                    {menuType &&
                                        config?.messTypes &&
                                        !config.messTypes.includes(menuType) && (
                                        <p className="text-[11px] text-amber-500 font-bold mt-1 flex items-center gap-1">
                                            <AlertTriangle size={12} />
                                            This mess type is not in system config. Students may not see this menu.
                                        </p>
                                    )}
                                </div>
                            </div>
                            <div className="space-y-6">
                                {MEAL_ORDER.map(meal => {
                                    const mealColors = {
                                        Breakfast: 'bg-primary/10 border-primary/20 text-primary-light',
                                        Lunch: 'bg-green-500/10 border-green-500/20 text-green-400',
                                        Snacks: 'bg-orange-500/10 border-orange-500/20 text-orange-400',
                                        Dinner: 'bg-purple-500/10 border-purple-500/20 text-purple-400'
                                    };
                                    const mealBtnColors = {
                                        Breakfast: 'bg-primary text-white hover:brightness-110 shadow-lg shadow-primary/20 border-primary/20',
                                        Lunch: 'bg-green-600 text-white hover:bg-green-700 shadow-lg shadow-green-600/20 border-green-600/20',
                                        Snacks: 'bg-orange-600 text-white hover:bg-orange-700 shadow-lg shadow-orange-600/20 border-orange-600/20',
                                        Dinner: 'bg-purple-600 text-white hover:bg-purple-700 shadow-lg shadow-purple-600/20 border-purple-600/20'
                                    };
                                    return (
                                        <div key={meal} className={`p-4 border rounded-2xl backdrop-blur-lg shadow-inner ${mealColors[meal]}`}>
                                            <div className="flex justify-between items-center mb-4">
                                                <span className="font-heading font-semibold tracking-wide drop-shadow-sm">{meal}</span>
                                                <Button
                                                    onClick={() => updateMenuSession(meal)}
                                                    className={`text-xs py-2 px-5 font-black uppercase tracking-widest transition-all hover:scale-105 active:scale-95 ${mealBtnColors[meal]}`}
                                                    icon={Save}
                                                >
                                                    Save {meal}
                                                </Button>
                                            </div>
                                            <div className="space-y-4">
                                                <textarea
                                                    value={menuInputs[meal.toLowerCase()]}
                                                    onChange={(e) => setMenuInputs({ ...menuInputs, [meal.toLowerCase()]: e.target.value })}
                                                    placeholder={`Enter ${meal} menu items...`}
                                                    className="w-full p-4 bg-surface/50 dark:bg-black/40 border border-outline/20 rounded-xl h-32 resize-none outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 text-zinc-900 text-on-surface placeholder-zinc-500 transition-colors shadow-inner"
                                                />
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>


                        </Card >

                        {/* Advance Mess Closure Scheduling */}
                        <Card className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-500/20 mt-4">
                            <h3 className="font-heading font-bold text-lg text-amber-700 dark:text-amber-400 mb-4 flex items-center gap-2">
                                <Calendar size={20} />
                                Schedule Advance Closure
                            </h3>
                            <p className="text-xs text-amber-600 dark:text-amber-400/80 font-medium mb-4">
                                Schedule mess closure for any future dates. Students will see a red Mess Closed banner.
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                                <div>
                                    <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">
                                        Start Date
                                    </label>
                                    <input
                                        type="date"
                                        value={closureStartDate}
                                        onChange={(e) => setClosureStartDate(e.target.value)}
                                        min={new Date().toLocaleDateString('en-CA')}
                                        className="w-full p-3 bg-surface dark:bg-black/40 border border-outline/20 rounded-xl outline-none focus:border-amber-500 text-on-surface"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">
                                        End Date (optional)
                                    </label>
                                    <input
                                        type="date"
                                        value={closureEndDate}
                                        onChange={(e) => setClosureEndDate(e.target.value)}
                                        min={closureStartDate}
                                        className="w-full p-3 bg-surface dark:bg-black/40 border border-outline/20 rounded-xl outline-none focus:border-amber-500 text-on-surface"
                                    />
                                </div>
                            </div>
                            <div className="mb-4">
                                <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">
                                    Reason
                                </label>
                                <input
                                    type="text"
                                    value={closureReason}
                                    onChange={(e) => setClosureReason(e.target.value)}
                                    placeholder="Holiday / Special Event"
                                    className="w-full p-3 bg-surface dark:bg-black/40 border border-outline/20 rounded-xl outline-none focus:border-amber-500 text-on-surface"
                                />
                            </div>
                            <Button
                                onClick={scheduleAdvanceClosure}
                                loading={schedulingClosure}
                                className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-white font-black uppercase tracking-widest"
                            >
                                Schedule Closure
                            </Button>
                        </Card>

                        {/* Closure History */}
                        <Card className="bg-surface dark:bg-surface border border-outline/20 mt-4">
                            <h3 className="font-heading font-bold text-lg text-on-surface mb-2 flex items-center gap-2">
                                <Calendar size={20} className="text-primary" />
                                Scheduled Closures History
                            </h3>
                            <p className="text-xs text-zinc-400 font-medium mb-4">
                                Showing past 30 days and all future scheduled closures.
                            </p>

                            {/* Filter Bar */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                                <Select
                                    label="Hostel"
                                    value={closureHostelFilter}
                                    onChange={setClosureHostelFilter}
                                    options={getHostelOptions(true)}
                                />
                                <Select
                                    label="Mess Type"
                                    value={closureMessTypeFilter}
                                    onChange={setClosureMessTypeFilter}
                                    options={getMessTypeOptions(true)}
                                />
                                <div>
                                    <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">
                                        From Date
                                    </label>
                                    <input
                                        type="date"
                                        value={closureDateFrom}
                                        onChange={(e) => setClosureDateFrom(e.target.value)}
                                        className="w-full p-2.5 bg-zinc-50 dark:bg-black/40 border border-outline/20 rounded-xl outline-none focus:border-primary text-sm text-on-surface"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">
                                        To Date
                                    </label>
                                    <input
                                        type="date"
                                        value={closureDateTo}
                                        onChange={(e) => setClosureDateTo(e.target.value)}
                                        className="w-full p-2.5 bg-zinc-50 dark:bg-black/40 border border-outline/20 rounded-xl outline-none focus:border-primary text-sm text-on-surface"
                                    />
                                </div>
                            </div>

                            {/* Reset Filters */}
                            <button
                                onClick={() => {
                                    setClosureHostelFilter('ALL');
                                    setClosureMessTypeFilter('ALL');
                                    setClosureDateFrom('');
                                    setClosureDateTo('');
                                }}
                                className="text-[10px] font-black text-zinc-400 hover:text-primary uppercase tracking-widest mb-4 flex items-center gap-1"
                            >
                                <RefreshCw size={10} /> Reset Filters
                            </button>

                            {/* Table */}
                            {isLoadingClosures ? (
                                <div className="space-y-2">
                                    {[1, 2, 3].map(i => (
                                        <div key={i} className="h-12 w-full bg-zinc-100 dark:bg-surface/5 animate-pulse rounded-xl" />
                                    ))}
                                </div>
                            ) : (() => {
                                const filtered = closureList.filter(c => {
                                    const matchHostel = closureHostelFilter === 'ALL' || c.hostel === closureHostelFilter;
                                    const matchMessType = closureMessTypeFilter === 'ALL' || c.messType === closureMessTypeFilter;
                                    const matchFrom = !closureDateFrom || c.date >= closureDateFrom;
                                    const matchTo = !closureDateTo || c.date <= closureDateTo;
                                    return matchHostel && matchMessType && matchFrom && matchTo;
                                });

                                if (filtered.length === 0) {
                                    return (
                                        <div className="text-center py-8 border-2 border-dashed border-outline/20 rounded-2xl">
                                            <p className="text-xs font-black text-zinc-400 uppercase tracking-widest">
                                                No closures found
                                            </p>
                                        </div>
                                    );
                                }

                                const today = new Date().toLocaleDateString('en-CA');

                                return (
                                    <div className="overflow-x-auto rounded-2xl border border-outline/20">
                                        <table className="w-full text-left border-collapse">
                                            <thead>
                                                <tr className="border-b border-outline/20 bg-zinc-50 dark:bg-black/20">
                                                    <th className="p-4 text-xs font-black text-zinc-400 uppercase tracking-widest">
                                                        Date
                                                    </th>
                                                    <th className="p-4 text-xs font-black text-zinc-400 uppercase tracking-widest">
                                                        Hostel
                                                    </th>
                                                    <th className="p-4 text-xs font-black text-zinc-400 uppercase tracking-widest">
                                                        Mess Type
                                                    </th>
                                                    <th className="p-4 text-xs font-black text-zinc-400 uppercase tracking-widest">
                                                        Reason
                                                    </th>
                                                    <th className="p-4 text-xs font-black text-zinc-400 uppercase tracking-widest">
                                                        Status
                                                    </th>
                                                    <th className="p-4 text-xs font-black text-zinc-400 uppercase tracking-widest text-right">
                                                        Action
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-zinc-100 dark:divide-white/5">
                                                {filtered.map(c => {
                                                    const isPast = c.date < today;
                                                    const isToday = c.date === today;
                                                    return (
                                                        <tr key={c.id} className="hover:bg-zinc-50 dark:hover:bg-surface/5 transition-colors">
                                                            <td className="p-4 text-sm font-bold text-on-surface">
                                                                {c.date}
                                                                {isToday && (
                                                                    <span className="ml-2 text-[9px] font-black text-primary uppercase bg-primary/10 px-1.5 py-0.5 rounded-full">
                                                                        Today
                                                                    </span>
                                                                )}
                                                            </td>
                                                            <td className="p-4 text-sm font-medium text-zinc-600 dark:text-zinc-300">
                                                                {c.hostel}
                                                            </td>
                                                            <td className="p-4 text-sm font-medium text-zinc-600 dark:text-zinc-300">
                                                                {c.messType}
                                                            </td>
                                                            <td className="p-4 text-sm font-medium text-zinc-600 dark:text-zinc-300 max-w-[180px] truncate">
                                                                {c.reason || 'Holiday / Special Event'}
                                                            </td>
                                                            <td className="p-4">
                                                                <span className={`text-[10px] font-black px-2 py-1 rounded-full uppercase tracking-wider ${isPast ? 'bg-zinc-100 dark:bg-surface/5 text-zinc-400' : isToday ? 'bg-primary/10 text-primary' : 'bg-red-50 dark:bg-red-900/20 text-red-500'}`}>
                                                                    {isPast ? 'Past' : isToday ? 'Today' : 'Scheduled'}
                                                                </span>
                                                            </td>
                                                            <td className="p-4 text-right">
                                                                {!isPast && (
                                                                    <button
                                                                        onClick={() => deleteScheduledClosure(c.id, c.date, c.hostel)}
                                                                        className="text-xs py-1.5 px-3 rounded-xl bg-error/10 text-error border border-error/30 hover:bg-error hover:text-white transition-all font-bold"
                                                                    >
                                                                        Delete
                                                                    </button>
                                                                )}
                                                                {isPast && (
                                                                    <span className="text-[10px] text-zinc-300 font-bold">—</span>
                                                                )}
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                );
                            })()}
                        </Card>
                    </div >
                
    );
};
