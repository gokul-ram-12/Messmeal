
import React from 'react';
export const AdminChecklistsTab = (props) => {
    const { checklistData, checklistDateFilter, checklistCommitteeFilter, checklistHostelFilter, selectedChecklistHistory, setChecklistDateFilter, setChecklistCommitteeFilter, setChecklistHostelFilter, missingChecklists, setShowCommitteeModal, setCommitteeModalUser, setCommitteeModalRole, setCommitteeModalHostel, downloadAllChecklistReports, exportChecklistReportsToExcel, handleChecklistMaintenance, isLoadingChecklists, setConfirmModal } = props;

    const todayStr = new Date().toLocaleDateString('en-CA');
                const filteredChecklists = checklistData.filter(c => {
                    const matchDate =
                        c.date === checklistDateFilter ||
                        c.month === checklistDateFilter.slice(0, 7);
                    const matchCommittee =
                        checklistCommitteeFilter === 'all' ||
                        c.committeeRole === checklistCommitteeFilter;
                    const matchHostel =
                        checklistHostelFilter === 'ALL' ||
                        c.hostel === checklistHostelFilter;
                    return matchDate && matchCommittee && matchHostel;
                });
                const activeHistoryChecklist = selectedChecklistHistory && filteredChecklists.some(c => c.id === selectedChecklistHistory.id)
                    ? selectedChecklistHistory
                    : filteredChecklists[0] || null;
                const activeHistoryMeals = getChecklistMealsByRole(activeHistoryChecklist?.committeeRole);
                const activeHistoryItems = Object.entries(activeHistoryChecklist?.items || {});
                const activeHistoryIsDaily = activeHistoryChecklist
                    ? activeHistoryItems.some(([, item]) => item && typeof item === 'object' && activeHistoryMeals.some(meal => item[meal] !== undefined))
                    : false;

                return (
                    <div className="space-y-6 max-w-7xl animate-fade-in">

                        {/* Missing Checklists Alert */}
                        {missingChecklists.length > 0 &&
                            checklistDateFilter === todayStr && (
                                <div className="bg-red-50 dark:bg-red-900/20
                      border border-red-200 dark:border-red-500/30
                      rounded-2xl p-5">
                                    <div className="flex items-center gap-3
                          mb-3">
                                        <AlertTriangle size={20}
                                            className="text-red-500
                              flex-shrink-0" />
                                        <h3 className="font-black text-red-600
                              dark:text-red-400 text-sm uppercase
                              tracking-widest">
                                            {missingChecklists.length} Checklist
                                            {missingChecklists.length > 1
                                                ? 's' : ''} Not Submitted Today
                                        </h3>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {missingChecklists.map((m, i) => (
                                            <span key={i}
                                                className="text-[11px] font-bold
                                  text-red-600 dark:text-red-400
                                  bg-red-100 dark:bg-red-900/30
                                  px-3 py-1.5 rounded-xl border
                                  border-red-200
                                  dark:border-red-500/30">
                                                {m.label} · {m.hostel}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                        {/* Filter Bar */}
                        <div className="grid grid-cols-1 sm:grid-cols-2
                  lg:grid-cols-4 gap-4 bg-surface dark:bg-surface
                  p-5 rounded-3xl border border-zinc-200
                  dark:border-white/10 shadow-sm">
                            <div>
                                <label className="block text-[10px]
                          font-black text-zinc-500 uppercase
                          tracking-widest mb-2">
                                    Date
                                </label>
                                <input
                                    type="date"
                                    value={checklistDateFilter}
                                    onChange={(e) =>
                                        setChecklistDateFilter(
                                            e.target.value
                                        )
                                    }
                                    className="w-full p-3 bg-zinc-50
                              dark:bg-black/40 border
                              border-outline/20
                              rounded-xl text-sm outline-none
                              focus:border-primary
                              text-zinc-900 text-on-surface"
                                />
                            </div>

                            <div>
                                <label className="block text-[10px]
                          font-black text-zinc-500 uppercase
                          tracking-widest mb-2">
                                    Committee
                                </label>
                                <select
                                    value={checklistCommitteeFilter}
                                    onChange={(e) =>
                                        setChecklistCommitteeFilter(
                                            e.target.value
                                        )
                                    }
                                    className="w-full p-3 bg-zinc-50
                              dark:bg-black/40 border
                              border-outline/20
                              rounded-xl text-sm outline-none
                              focus:border-primary
                              text-zinc-900 text-on-surface"
                                >
                                    <option value="all">
                                        All Committees
                                    </option>
                                    {Object.entries(COMMITTEE_ROLES)
                                        .map(([key, label]) => (
                                            <option key={key} value={key}>
                                                {label}
                                            </option>
                                        ))}
                                </select>
                            </div>

                            <Select
                                label="Hostel"
                                value={checklistHostelFilter}
                                onChange={setChecklistHostelFilter}
                                options={getHostelOptions(true)}
                            />

                            <div className="flex items-end gap-2">
                                <Button
                                    onClick={exportChecklistExcel}
                                    variant="secondary"
                                    className="flex-1 py-3 text-xs
                              font-black uppercase tracking-widest
                              bg-zinc-100 dark:bg-surface/10
                              text-zinc-900 text-on-surface
                              border-zinc-200 dark:border-white/20"
                                >
                                    <FileSpreadsheet size={14}
                                        className="mr-2" />
                                    Export Excel
                                </Button>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3
                            bg-surface dark:bg-surface border border-zinc-200
                            dark:border-white/10 rounded-3xl p-4 shadow-sm">
                            <div className="flex flex-wrap items-center gap-2 text-[10px] font-black uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                                <span className="px-3 py-1.5 rounded-full bg-zinc-100 dark:bg-surface/5">
                                    Date: {checklistDateFilter || 'All'}
                                </span>
                                <span className="px-3 py-1.5 rounded-full bg-zinc-100 dark:bg-surface/5">
                                    Committee: {checklistCommitteeFilter === 'all' ? 'All Committees' : (COMMITTEE_ROLES[checklistCommitteeFilter] || checklistCommitteeFilter)}
                                </span>
                                <span className="px-3 py-1.5 rounded-full bg-zinc-100 dark:bg-surface/5">
                                    Hostel: {checklistHostelFilter === 'ALL' ? 'All Hostels' : checklistHostelFilter}
                                </span>
                                <span className="px-3 py-1.5 rounded-full bg-zinc-100 dark:bg-surface/5">
                                    Matches: {filteredChecklists.length}
                                </span>
                            </div>
                            <div className="flex items-center gap-2 ml-auto">
                                <Button
                                    variant="secondary"
                                    onClick={() => openChecklistHistory(filteredChecklists[0])}
                                    disabled={filteredChecklists.length === 0}
                                    className="py-3 text-xs font-black uppercase tracking-widest bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20"
                                >
                                    <Clock4 size={14} className="mr-2" />
                                    Open History
                                </Button>
                            </div>
                        </div>

                        {/* Checklist Cards */}
                        {isLoadingChecklists ? (
                            <div className="grid gap-4 sm:grid-cols-2
                      lg:grid-cols-3">
                                {[1, 2, 3].map(i => (
                                    <div key={i} className="h-48 w-full
                              bg-zinc-100 dark:bg-surface/5
                              animate-pulse rounded-3xl" />
                                ))}
                            </div>
                        ) : filteredChecklists.length === 0 ? (
                            <div className="text-center py-20 border-2
                      border-dashed border-zinc-200
                      dark:border-white/5 rounded-[40px]">
                                <ClipboardList size={40}
                                    className="mx-auto text-zinc-300
                          mb-4 opacity-50" />
                                <p className="text-sm font-black
                          text-zinc-400 uppercase
                          tracking-[0.2em]">
                                    No checklists found
                                </p>
                            </div>
                        ) : (
                            <div className="grid gap-6 sm:grid-cols-2
                      lg:grid-cols-3">
                                {filteredChecklists.map(checklist => {
                                    const items =
                                        checklist.items || {};
                                    const allItems = Object.values(
                                        items
                                    );
                                    const mealsForRole =
                                        getChecklistMealsByRole(
                                            checklist.committeeRole
                                        );
                                    const isDailyChecklist =
                                        allItems.some(item =>
                                            item && typeof item === 'object'
                                            && mealsForRole.some(meal =>
                                                item[meal] !== undefined)
                                        );
                                    const totalFields = isDailyChecklist
                                        ? allItems.length * mealsForRole.length
                                        : allItems.length;
                                    const filledFields = isDailyChecklist
                                        ? allItems.reduce((acc, item) =>
                                            acc + mealsForRole.filter(meal =>
                                                item?.[meal]?.status).length, 0)
                                        : allItems.filter(item => item?.status)
                                            .length;
                                    const failedItems = isDailyChecklist
                                        ? allItems.reduce((acc, item) =>
                                            acc + mealsForRole.filter(meal =>
                                                item?.[meal]?.status === '✗').length, 0)
                                        : allItems.filter(item => item?.status === '✗')
                                            .length;

                                    return (
                                        <Card key={checklist.id}
                                            className="flex flex-col
                                  bg-surface dark:bg-surface
                                  border border-zinc-200
                                  dark:border-white/10 shadow-sm">
                                            <div className="flex
                                      justify-between
                                      items-start mb-4">
                                                <div>
                                                    <p className="font-black
                                              text-dark
                                              text-on-surface
                                              text-sm">
                                                        {COMMITTEE_ROLES[
                                                            checklist
                                                                .committeeRole
                                                        ] ||
                                                            checklist
                                                                .committeeRole}
                                                    </p>
                                                    <p className="text-xs
                                              font-bold
                                              text-zinc-400 mt-1">
                                                        {checklist.hostel}
                                                        {' · '}
                                                        {checklist.date ||
                                                            checklist.month}
                                                    </p>
                                                </div>
                                                <span className={`text-[10px]
                                          font-black px-3 py-1.5
                                          rounded-full uppercase
                                          tracking-wider
                                          ${checklist.submitted
                                                        ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400'
                                                        : 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400'
                                                    }`}>
                                                    {checklist.submitted
                                                        ? '✓ Submitted'
                                                        : '⏳ Pending'}
                                                </span>
                                            </div>

                                            <Button
                                                variant="secondary"
                                                onClick={() => openChecklistHistory(checklist)}
                                                className="mb-4 py-2 text-xs font-black uppercase tracking-widest bg-zinc-100 dark:bg-surface/10 text-zinc-900 text-on-surface border-zinc-200 dark:border-white/20"
                                            >
                                                <Eye size={14} className="mr-2" />
                                                View History
                                            </Button>

                                            {/* Progress bar */}
                                            <div className="mb-4">
                                                <div className="flex
                                          justify-between
                                          items-center mb-1">
                                                    <span className="text-[10px]
                                              font-black text-zinc-400
                                              uppercase
                                              tracking-widest">
                                                        Completion
                                                    </span>
                                                    <span className="text-[10px]
                                              font-black text-zinc-500">
                                                        {filledFields}/
                                                        {totalFields}
                                                    </span>
                                                </div>
                                                <div className="w-full h-2
                                          bg-zinc-100
                                          dark:bg-surface/10
                                          rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full
                                              rounded-full
                                              bg-primary
                                              transition-all"
                                                        style={{
                                                            width: totalFields
                                                                ? `${(filledFields / totalFields) * 100}%`
                                                                : '0%'
                                                        }}
                                                    />
                                                </div>
                                            </div>

                                            {failedItems > 0 && (
                                                <div className="flex
                                          items-center gap-2
                                          mb-4 p-3 bg-red-50
                                          dark:bg-red-900/10
                                          rounded-xl border
                                          border-red-100
                                          dark:border-red-500/20">
                                                    <XCircle size={14}
                                                        className="text-red-500
                                              flex-shrink-0" />
                                                    <p className="text-xs
                                              font-bold text-red-600
                                              dark:text-red-400">
                                                        {failedItems} item
                                                        {failedItems > 1
                                                            ? 's' : ''} marked
                                                        as ✗
                                                    </p>
                                                </div>
                                            )}

                                            {checklist.submittedBy && (
                                                <p className="text-[11px]
                                          font-bold text-zinc-400
                                          mt-auto">
                                                    Submitted by{' '}
                                                    {checklist.submittedBy}
                                                </p>
                                            )}

                                            {checklist.lastEditedBy &&
                                                !checklist.submitted && (
                                                    <p className="text-[11px]
                                          font-bold text-zinc-400
                                          mt-auto">
                                                        Last edited by{' '}
                                                        {checklist.lastEditedBy}
                                                        {checklist.lastEditedAt
                                                            && (
                                                                <span className="opacity-60">
                                                                    {' · '}
                                                                    {new Date(
                                                                        checklist
                                                                            .lastEditedAt
                                                                    ).toLocaleTimeString(
                                                                        [],
                                                                        {
                                                                            hour: '2-digit',
                                                                            minute: '2-digit'
                                                                        }
                                                                    )}
                                                                </span>
                                                            )}
                                                    </p>
                                                )}
                                        </Card>
                                    );
                                })}
                            </div>
                        )}

                        {showChecklistHistory && activeHistoryChecklist && (
                            <div className="fixed inset-0 z-[120] bg-black/50 backdrop-blur-sm overflow-y-auto">
                                <div className="min-h-screen flex items-center justify-center p-4">
                                    <Card className="w-full max-w-6xl bg-surface dark:bg-surface border border-outline/20 shadow-2xl">
                                        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 mb-6 pb-4 border-b border-zinc-100 dark:border-white/10">
                                            <div>
                                                <h3 className="text-xl font-black text-on-surface uppercase tracking-widest flex items-center gap-3">
                                                    <ClipboardList size={22} className="text-primary" />
                                                    Checklist History
                                                </h3>
                                                <div className="flex flex-wrap items-center gap-2 mt-3 text-[10px] font-black uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                                                    <span className="px-3 py-1.5 rounded-full bg-zinc-100 dark:bg-surface/5">
                                                        Hostel: {activeHistoryChecklist.hostel || 'N/A'}
                                                    </span>
                                                    <span className="px-3 py-1.5 rounded-full bg-zinc-100 dark:bg-surface/5">
                                                        Committee: {COMMITTEE_ROLES[activeHistoryChecklist.committeeRole] || activeHistoryChecklist.committeeRole || 'N/A'}
                                                    </span>
                                                    <span className="px-3 py-1.5 rounded-full bg-zinc-100 dark:bg-surface/5">
                                                        Date: {activeHistoryChecklist.date || activeHistoryChecklist.month || 'N/A'}
                                                    </span>
                                                    <span className={`px-3 py-1.5 rounded-full ${activeHistoryChecklist.submitted ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'}`}>
                                                        {activeHistoryChecklist.submitted ? 'Submitted' : 'Pending'}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="flex flex-wrap gap-2">
                                                <Button
                                                    variant="secondary"
                                                    onClick={() => exportChecklistHistoryExcel(activeHistoryChecklist)}
                                                    className="py-2 px-4 text-xs font-black uppercase tracking-widest bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20"
                                                >
                                                    <Download size={14} className="mr-2" />
                                                    Download
                                                </Button>
                                                <Button
                                                    variant="secondary"
                                                    onClick={() => setShowChecklistHistory(false)}
                                                    className="py-2 px-4 text-xs font-black uppercase tracking-widest bg-zinc-100 dark:bg-surface/10 text-zinc-900 text-on-surface border-zinc-200 dark:border-white/20"
                                                >
                                                    <ArrowLeft size={14} className="mr-2" />
                                                    Close
                                                </Button>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap gap-2 mb-5">
                                            {['attendance', 'remarks', 'session'].map(tab => (
                                                <button
                                                    key={tab}
                                                    onClick={() => setChecklistHistoryTab(tab)}
                                                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${checklistHistoryTab === tab ? 'bg-primary text-white' : 'bg-zinc-100 dark:bg-surface/10 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-surface/20'}`}
                                                >
                                                    {tab === 'attendance' ? 'Attendance' : tab === 'remarks' ? 'Remarks' : 'Session Remarks'}
                                                </button>
                                            ))}
                                        </div>

                                        <div className="overflow-x-auto max-h-[70vh] rounded-2xl border border-outline/20">
                                            {checklistHistoryTab === 'session' ? (
                                                <table className="w-full text-sm border-collapse">
                                                    <thead className="sticky top-0 z-20">
                                                        <tr className="bg-zinc-50 dark:bg-surface/5 border-b border-outline/20">
                                                            <th className="px-5 py-4 text-left text-xs font-black uppercase tracking-wider text-zinc-700 dark:text-zinc-200 border-r border-outline/20">Session</th>
                                                            <th className="px-5 py-4 text-left text-xs font-black uppercase tracking-wider text-zinc-700 dark:text-zinc-200">Remarks</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {activeHistoryMeals.map(meal => {
                                                            const remarks = activeHistoryChecklist?.sessionRemarks?.[meal];
                                                            return (
                                                                <tr key={meal} className="border-b border-outline/10">
                                                                    <td className="px-5 py-4 font-black uppercase text-xs tracking-widest text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-surface/5 border-r border-outline/20">{meal}</td>
                                                                    <td className="px-5 py-4 text-sm text-zinc-700 dark:text-zinc-300">{remarks || '—'}</td>
                                                                </tr>
                                                            );
                                                        })}
                                                    </tbody>
                                                </table>
                                            ) : (
                                                <table className="w-full text-sm border-collapse">
                                                    <thead className="sticky top-0 z-20">
                                                        <tr className="bg-zinc-50 dark:bg-surface/5 border-b border-outline/20">
                                                            <th className="px-5 py-4 text-left text-xs font-black uppercase tracking-wider text-zinc-700 dark:text-zinc-200 border-r border-outline/20 sticky left-0 bg-zinc-50 dark:bg-surface/5 z-30 min-w-[120px]">Item</th>
                                                            {activeHistoryIsDaily ? activeHistoryMeals.map(meal => (
                                                                <th key={meal} className="px-4 py-4 text-center text-xs font-black uppercase tracking-wider text-zinc-700 dark:text-zinc-200 border-r border-outline/20">{meal}</th>
                                                            )) : (
                                                                <th className="px-4 py-4 text-center text-xs font-black uppercase tracking-wider text-zinc-700 dark:text-zinc-200">Status</th>
                                                            )}
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {activeHistoryItems.length === 0 ? (
                                                            <tr>
                                                                <td colSpan={activeHistoryIsDaily ? activeHistoryMeals.length + 1 : 2} className="px-5 py-10 text-center text-zinc-400">No checklist data available.</td>
                                                            </tr>
                                                        ) : activeHistoryItems.map(([itemId, itemValue], index) => {
                                                            const itemLabel = itemValue?.text || itemId;
                                                            return (
                                                                <tr key={itemId} className={`${index % 2 === 0 ? 'bg-surface dark:bg-surface' : 'bg-zinc-50/60 dark:bg-surface/[0.02]'} border-b border-outline/10`}>
                                                                    <td className="px-5 py-4 font-bold text-zinc-700 dark:text-zinc-200 sticky left-0 bg-inherit border-r border-outline/20 min-w-[120px]">{itemLabel}</td>
                                                                    {activeHistoryIsDaily ? activeHistoryMeals.map(meal => {
                                                                        const mealData = itemValue?.[meal] || {};
                                                                        return (
                                                                            <td key={`${itemId}-${meal}`} className={`px-4 py-4 text-center border-r border-outline/10 ${meal === 'Breakfast' ? 'bg-blue-50 dark:bg-blue-500/5' : meal === 'Lunch' ? 'bg-green-50 dark:bg-green-500/5' : meal === 'Snacks' ? 'bg-amber-50 dark:bg-amber-500/5' : 'bg-indigo-50 dark:bg-indigo-500/5'}`}>
                                                                                {checklistHistoryTab === 'attendance' ? (
                                                                                    <span className={`text-xl font-black ${mealData.status === '✓' ? 'text-emerald-500' : mealData.status === '✗' ? 'text-red-500' : 'text-zinc-300 dark:text-zinc-600'}`}>
                                                                                        {mealData.status === '✓' ? '✓' : mealData.status === '✗' ? '✗' : '–'}
                                                                                    </span>
                                                                                ) : (
                                                                                    <span className="text-[10px] text-zinc-600 dark:text-zinc-400 block max-w-[120px] mx-auto break-words">{mealData.remarks || '—'}</span>
                                                                                )}
                                                                            </td>
                                                                        );
                                                                    }) : (
                                                                        <td className="px-4 py-4 text-center text-sm text-zinc-600 dark:text-zinc-300">{itemValue?.status || '—'}</td>
                                                                    )}
                                                                </tr>
                                                            );
                                                        })}
                                                    </tbody>
                                                </table>
                                            )}
                                        </div>
                                    </Card>
                                </div>
                            </div>
                        )}

                        <Card className="mt-8 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-500/20">
                            <h3 className="font-heading font-bold text-lg text-amber-700 dark:text-amber-400 mb-2 flex items-center gap-2">
                                <ShieldAlert size={20} />
                                Checklist Maintenance
                            </h3>
                            <p className="text-xs text-zinc-600 dark:text-zinc-400 font-medium mb-4">
                                Download all checklist data as Excel files inside a ZIP backup, then clear the database. Run this monthly after reviewing the data.
                            </p>
                            {config?.maintenance?.lastChecklistReset && (
                                <p className="text-[11px] font-bold text-zinc-400 mb-4">
                                    Last cleared:{' '}
                                    {new Date(config.maintenance.lastChecklistReset).toLocaleDateString([], {
                                        day: 'numeric',
                                        month: 'long',
                                        year: 'numeric'
                                    })}
                                </p>
                            )}
                            <Button
                                onClick={() => {
                                    setConfirmModal({
                                        isOpen: true,
                                        title: 'Run Checklist Maintenance?',
                                        message: 'This will download ALL checklist and report data as Excel files in a ZIP backup, then permanently clear them from the database. This cannot be undone.',
                                        isDestructive: true,
                                        onConfirm: async () => {
                                            setConfirmModal(prev => ({ ...prev, isOpen: false }));
                                            await handleChecklistMaintenance();
                                        }
                                    });
                                }}
                                className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-white font-black uppercase tracking-widest"
                            >
                                Run Checklist Maintenance
                            </Button>
                        </Card>
                    </div>
    );
};
