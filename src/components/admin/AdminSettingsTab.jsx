
import React from 'react';
export const AdminSettingsTab = (props) => {
    return (
        
                    <div className="space-y-6 max-w-4xl pb-24">
                        {isSuperAdmin && (
                            <Card className="bg-surface dark:bg-surface border border-outline/20 shadow-sm">
                                <h3 className="font-heading font-bold text-primary dark:text-primary mb-6 flex items-center gap-3 tracking-tight text-lg">
                                    <Crown size={24} /> Super Admin Zone
                                </h3>
                                <div className="space-y-4">
                                    <label className="block text-[10px] font-bold text-primary uppercase tracking-widest">
                                        Transfer Ownership
                                    </label>
                                    <div className="flex flex-col sm:flex-row gap-4">
                                        <input
                                            type="email"
                                            value={newOwnerEmail}
                                            onChange={(e) => setNewOwnerEmail(e.target.value)}
                                            placeholder="Enter new owner's email..."
                                            className="flex-1 p-4 bg-zinc-100 dark:bg-black/40 border border-zinc-200 dark:border-primary/30 rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 text-zinc-900 text-on-surface placeholder-zinc-500 transition-colors shadow-inner"
                                        />
                                        <Button
                                            onClick={() => transferOwnership(newOwnerEmail)}
                                            className="py-4 px-8 font-bold bg-primary dark:bg-primary text-white hover:opacity-90 shadow-md"
                                        >
                                            Transfer Role
                                        </Button>
                                    </div>
                                    <p className="text-xs text-zinc-400 font-medium mt-2">
                                        WARNING: Transferring ownership will revoke your super admin privileges immediately.
                                    </p>
                                </div>
                            </Card>
                        )}

                        <div className="grid md:grid-cols-2 gap-6">
                            {/* Hostels Management */}
                            <Card className="flex flex-col h-[500px] bg-surface dark:bg-surface border-t-4 border-t-primary dark:border-t-primary border border-primary/20 dark:border-primary/20 shadow-sm">
                                <h3 className="font-heading font-bold text-on-surface text-lg tracking-tight mb-6 flex items-center gap-2">
                                    <span className="w-2 h-5 rounded-full bg-primary dark:bg-primary inline-block" />
                                    Manage Hostels
                                </h3>
                                <div className="flex gap-2 mb-4">
                                    <input
                                        type="text"
                                        value={newHostel}
                                        onChange={(e) => setNewHostel(e.target.value)}
                                        placeholder="Add hostel..."
                                        className="flex-1 p-3 bg-zinc-100 dark:bg-black/40 border border-outline/20 rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 text-zinc-900 text-on-surface placeholder-zinc-500 transition-colors shadow-inner"
                                    />
                                    <Button onClick={() => addConfigItem('hostel')} disabled={!newHostel.trim()} variant="secondary" className="bg-zinc-100 dark:bg-surface/10 text-zinc-900 text-on-surface border-zinc-200 dark:border-white/20 hover:bg-zinc-200 dark:hover:bg-surface/20">
                                        Add
                                    </Button>
                                </div>
                                <div className="flex-1 overflow-y-auto space-y-2 pr-2 scrollbar-hide">
                                    {(config?.hostels || DEFAULT_HOSTELS).map(h => (
                                        <div key={h} className="flex justify-between items-center bg-zinc-50 dark:bg-black/20 border-l-4 border-l-primary dark:border-l-primary border border-outline/10 p-3 rounded-xl hover:bg-primary/5 dark:hover:bg-primary/10 transition-colors">
                                            <span className="font-semibold text-zinc-700 dark:text-zinc-200 text-sm">{h}</span>
                                            <button onClick={() => deleteConfigItem('hostel', h)} className="text-error hover:bg-error/20 p-2 rounded-lg transition-colors">
                                                <X size={16} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </Card>

                            {/* Mess Types Management */}
                            <Card className="flex flex-col h-[500px] bg-surface dark:bg-surface border-t-4 border-t-orange-500 dark:border-t-pink-500 border border-orange-500/20 dark:border-pink-500/20 shadow-sm">
                                <h3 className="font-heading font-bold text-on-surface text-lg tracking-tight mb-6 flex items-center gap-2">
                                    <span className="w-2 h-5 rounded-full bg-orange-500 dark:bg-pink-500 inline-block" />
                                    Manage Mess Types
                                </h3>
                                <div className="flex gap-2 mb-4">
                                    <input
                                        type="text"
                                        value={newMessType}
                                        onChange={(e) => setNewMessType(e.target.value)}
                                        placeholder="Add mess type..."
                                        className="flex-1 p-3 bg-zinc-100 dark:bg-black/40 border border-outline/20 rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 text-zinc-900 text-on-surface placeholder-zinc-500 transition-colors shadow-inner"
                                    />
                                    <Button onClick={() => addConfigItem('messType')} disabled={!newMessType.trim()} variant="secondary" className="bg-zinc-100 dark:bg-surface/10 text-zinc-900 text-on-surface border-zinc-200 dark:border-white/20 hover:bg-zinc-200 dark:hover:bg-surface/20">
                                        Add
                                    </Button>
                                </div>
                                <div className="flex-1 overflow-y-auto space-y-2 pr-2 scrollbar-hide">
                                    {(config?.messTypes || DEFAULT_MESS_TYPES).map(t => (
                                        <div key={t} className="flex justify-between items-center bg-zinc-50 dark:bg-black/20 border-l-4 border-l-orange-500 dark:border-l-pink-500 border border-outline/10 p-3 rounded-xl hover:bg-orange-500/5 dark:hover:bg-pink-500/10 transition-colors">
                                            <span className="font-semibold text-zinc-700 dark:text-zinc-200 text-sm">{t}</span>
                                            <button onClick={() => deleteConfigItem('messType', t)} className="text-error hover:bg-error/20 p-2 rounded-lg transition-colors">
                                                <X size={16} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </Card>

                            {/* Hostel Groups Management */}
                            <Card className="flex flex-col md:col-span-2 bg-surface dark:bg-surface border-t-4 border-t-blue-500 dark:border-t-cyan-400 border border-blue-500/20 dark:border-cyan-400/20 shadow-sm">
                                <h3 className="font-heading font-bold text-on-surface text-lg tracking-tight mb-6 flex items-center gap-2">
                                    <span className="w-2 h-5 rounded-full bg-blue-500 dark:bg-cyan-400 inline-block" />
                                    Manage Hostel Groups
                                </h3>
                                <div className="space-y-4 mb-6">
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={newGroupName}
                                            onChange={(e) => setNewGroupName(e.target.value)}
                                            placeholder="Group Name (e.g. ALL MH)"
                                            className="flex-1 p-3 bg-zinc-100 dark:bg-black/40 border border-outline/20 rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 text-zinc-900 text-on-surface placeholder-zinc-500 transition-colors shadow-inner"
                                        />
                                        <Button onClick={addHostelGroup} disabled={!newGroupName.trim() || newGroupHostels.length === 0} variant="secondary" className="bg-zinc-100 dark:bg-surface/10 text-zinc-900 text-on-surface border-zinc-200 dark:border-white/20 hover:bg-zinc-200 dark:hover:bg-surface/20">
                                            Create Group
                                        </Button>
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest block mb-2">Select Hostels for this Group</label>
                                        <div className="flex flex-wrap gap-2">
                                            {(config?.hostels || DEFAULT_HOSTELS).map(h => (
                                                <button
                                                    key={h}
                                                    onClick={() => handleToggleGroupHostel(h)}
                                                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${newGroupHostels.includes(h) ? 'bg-primary dark:bg-primary text-white border-primary dark:border-primary shadow-sm' : 'bg-zinc-100 dark:bg-black/40 text-zinc-600 dark:text-zinc-300 border-outline/20 hover:border-primary/50 dark:hover:border-primary/50 hover:text-primary dark:hover:text-white'}`}
                                                >
                                                    {newGroupHostels.includes(h) && <Check size={12} className="inline mr-1" strokeWidth={3} />} {h}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {config?.hostelGroups?.map(group => (
                                        <div key={group.name} className="flex justify-between items-center bg-zinc-50 dark:bg-surface/5 border-l-4 border-l-blue-500 dark:border-l-cyan-400 border border-outline/10 p-4 rounded-2xl hover:bg-blue-500/5 dark:hover:bg-cyan-400/10 transition-all">
                                            <div>
                                                <p className="font-heading font-bold text-on-surface text-base">{group.name}</p>
                                                <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mt-1">{group.hostels.join(', ')}</p>
                                            </div>
                                            <button onClick={() => deleteHostelGroup(group.name)} className="text-error hover:bg-error/10 p-2 rounded-lg mt-2 sm:mt-0 transition-colors self-end sm:self-auto">
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    ))}
                                    {(!config?.hostelGroups || config.hostelGroups.length === 0) && (
                                        <div className="text-center py-6 border-2 border-dashed border-zinc-200 rounded-xl">
                                            <p className="text-sm font-semibold text-zinc-400">No hostel groups created yet.</p>
                                        </div>
                                    )}
                                </div>
                            </Card>

                            {/* Mess Type Groups Management */}
                            <Card className="flex flex-col md:col-span-2 bg-surface dark:bg-surface border-t-4 border-t-emerald-500 dark:border-t-teal-400 border border-emerald-500/20 dark:border-teal-400/20 shadow-sm">
                                <h3 className="font-heading font-bold text-on-surface text-lg tracking-tight mb-6 flex items-center gap-2">
                                    <span className="w-2 h-5 rounded-full bg-emerald-500 dark:bg-teal-400 inline-block" />
                                    Manage Mess Type Groups
                                </h3>
                                <div className="space-y-4 mb-6">
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={newMessGroupName}
                                            onChange={(e) => setNewMessGroupName(e.target.value)}
                                            placeholder="Group Name (e.g. ALL MH VEG)"
                                            className="flex-1 p-3 bg-zinc-100 dark:bg-black/40 border border-outline/20 rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 text-zinc-900 text-on-surface placeholder-zinc-500 transition-colors shadow-inner"
                                        />
                                        <Button onClick={addMessTypeGroup} disabled={!newMessGroupName.trim() || newMessGroupTypes.length === 0} variant="secondary" className="bg-zinc-100 dark:bg-surface/10 text-zinc-900 text-on-surface border-zinc-200 dark:border-white/20 hover:bg-zinc-200 dark:hover:bg-surface/20">
                                            Create Group
                                        </Button>
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest block mb-2">Select Mess Types for this Group</label>
                                        <div className="flex flex-wrap gap-2">
                                            {(config?.messTypes || DEFAULT_MESS_TYPES).map(t => (
                                                <button
                                                    key={t}
                                                    onClick={() => handleToggleGroupMessType(t)}
                                                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${newMessGroupTypes.includes(t) ? 'bg-primary dark:bg-primary text-white border-primary dark:border-primary shadow-sm' : 'bg-zinc-100 dark:bg-black/40 text-zinc-600 dark:text-zinc-300 border-outline/20 hover:border-primary/50 dark:hover:border-primary/50 hover:text-primary dark:hover:text-white'}`}
                                                >
                                                    {newMessGroupTypes.includes(t) && <Check size={12} className="inline mr-1" strokeWidth={3} />} {t}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {config?.messTypeGroups?.map(group => (
                                        <div key={group.name} className="flex justify-between items-center bg-zinc-50 dark:bg-surface/5 border-l-4 border-l-emerald-500 dark:border-l-teal-400 border border-outline/10 p-4 rounded-2xl hover:bg-emerald-500/5 dark:hover:bg-teal-400/10 transition-all">
                                            <div>
                                                <p className="font-heading font-bold text-on-surface text-base">{group.name}</p>
                                                <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mt-1">{group.types.join(', ')}</p>
                                            </div>
                                            <button onClick={() => deleteMessTypeGroup(group.name)} className="text-error hover:bg-error/10 p-2 rounded-lg mt-2 sm:mt-0 transition-colors self-end sm:self-auto">
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    ))}
                                    {(!config?.messTypeGroups || config.messTypeGroups.length === 0) && (
                                        <div className="text-center py-6 border-2 border-dashed border-zinc-200 rounded-xl">
                                            <p className="text-sm font-semibold text-zinc-400">No mess type groups created yet.</p>
                                        </div>
                                    )}
                                </div>
                            </Card>

                            {/* App Settings */}
                            <Card className="flex flex-col md:col-span-2">
                                <h3 className="font-heading font-semibold text-dark text-lg tracking-tight mb-6 flex items-center gap-2">
                                    <Globe size={20} className="text-primary" /> Application Branding & Integrations
                                </h3>

                                {/* Tagline Config */}
                                <div className="space-y-4 mb-8">
                                    <label className="text-xs font-bold text-mid uppercase tracking-widest block">Homepage Tagline</label>
                                    <div className="flex flex-col sm:flex-row gap-3">
                                        <input
                                            type="text"
                                            value={newTagline}
                                            onChange={(e) => setNewTagline(e.target.value)}
                                            placeholder="Enter witty tagline..."
                                            className="flex-1 p-3 bg-zinc-100 dark:bg-black/40 border border-outline/20 rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 text-zinc-900 text-on-surface placeholder-zinc-500 transition-colors shadow-inner"
                                        />
                                        <Button onClick={updateTagline} disabled={!newTagline.trim()} className="bg-primary dark:bg-primary text-white hover:opacity-90 shadow-md">
                                            Update Tagline
                                        </Button>
                                    </div>
                                    <p className="text-xs text-zinc-500 font-medium mt-1">
                                        This text replaces the default subtitle displayed on the main landing and user dashboard pages.
                                    </p>
                                </div>

                                {/* Gemini Config */}
                                <div className="space-y-4 pt-6 border-t border-outline/20">
                                    <label className="text-xs font-bold text-on-surface-variant dark:text-on-surface-variant uppercase tracking-widest block">Gemini AI API Key(s)</label>
                                    <div className="flex flex-col sm:flex-row gap-3">
                                        <input
                                            type="password"
                                            value={newApiKey}
                                            onChange={(e) => setNewApiKey(e.target.value)}
                                            placeholder="AIzaSy... or key1, key2, key3 for multiple keys"
                                            className="flex-1 p-3 bg-zinc-100 dark:bg-black/40 border border-outline/20 rounded-xl outline-none focus:border-primary dark:focus:border-primary focus:ring-2 focus:ring-primary/20 text-zinc-900 text-on-surface placeholder-zinc-500 transition-colors shadow-inner"
                                        />
                                        <Button onClick={() => updateApiKey()} className="bg-primary dark:bg-primary text-white hover:opacity-90 shadow-md">
                                            Save Gemini Key
                                        </Button>
                                    </div>
                                    <p className="text-[11px] text-zinc-400 mt-2">
                                        💡 Paste multiple keys separated by commas to distribute
                                        load and avoid rate limits. A random key is picked each request.
                                    </p>
                                </div>

                                {/* QR Code for Feedback */}
                                <Card className="bg-surface dark:bg-surface
                                    border border-zinc-200
                                    dark:border-white/10 shadow-sm">
                                    <h3 className="font-heading font-bold
                                        text-on-surface mb-2
                                        flex items-center gap-2 text-base
                                        tracking-tight">
                                        <QrCode size={20}
                                            className="text-primary" />
                                        Feedback QR Code
                                    </h3>
                                    <p className="text-xs text-zinc-500
                                        font-medium mb-4">
                                        Generate a QR code students can scan
                                        to open MessMeal directly. Print and
                                        display in the mess hall.
                                    </p>
                                    <Button
                                        onClick={generateQRCode}
                                        loading={qrLoading}
                                        className="w-full py-3 font-black
                                            uppercase tracking-widest"
                                    >
                                        Generate QR Code
                                    </Button>
                                </Card>

                                {/* Mess Timings Config */}
                                <div className="space-y-6 pt-10 border-t border-outline/20 mt-10">
                                    <h4 className="font-heading font-bold text-on-surface text-lg flex items-center gap-2">
                                        <Clock4 size={20} className="text-primary dark:text-primary" /> Permanent Mess Timings
                                    </h4>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                        {MEAL_ORDER.map(meal => (
                                            <div key={meal} className="bg-zinc-50 dark:bg-black/20 p-4 rounded-2xl border border-outline/10">
                                                <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest block mb-3">{meal}</label>
                                                <div className="space-y-3">
                                                    <div>
                                                        <span className="text-[9px] font-bold text-zinc-500 block mb-1">START</span>
                                                        <input
                                                            type="time"
                                                            value={editTimings[meal]?.start || ''}
                                                            onChange={(e) => setEditTimings(prev => ({ ...prev, [meal]: { ...prev[meal], start: e.target.value } }))}
                                                            className="w-full p-2 bg-surface dark:bg-zinc-800 border border-outline/20 rounded-lg text-sm text-zinc-900 text-on-surface outline-none focus:border-primary"
                                                        />
                                                    </div>
                                                    <div>
                                                        <span className="text-[9px] font-bold text-zinc-500 block mb-1">END</span>
                                                        <input
                                                            type="time"
                                                            value={editTimings[meal]?.end || ''}
                                                            onChange={(e) => setEditTimings(prev => ({ ...prev, [meal]: { ...prev[meal], end: e.target.value } }))}
                                                            className="w-full p-2 bg-surface dark:bg-zinc-800 border border-outline/20 rounded-lg text-sm text-zinc-900 text-on-surface outline-none focus:border-primary"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <Button onClick={updateTimings} className="bg-primary dark:bg-primary text-white w-full sm:w-auto px-10">
                                        Save Permanent Timings
                                    </Button>


                                    {/* Temporary Overrides */}
                                    <div className="pt-10 border-t border-outline/20">
                                        <h4 className="font-heading font-bold text-on-surface text-lg flex items-center gap-2 mb-6">
                                            <AlertTriangle size={20} className="text-warning" /> Temporary Timing Overrides
                                        </h4>
                                        <div className="bg-zinc-50 dark:bg-black/20 p-6 rounded-3xl border border-outline/10 space-y-6">
                                            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                                                <Select
                                                    label="Meal"
                                                    value={newOverride.mealType}
                                                    onChange={(val) => setNewOverride(prev => ({ ...prev, mealType: val }))}
                                                    options={MEAL_ORDER.map(m => ({ value: m, label: m }))}
                                                />
                                                <div className="space-y-1">
                                                    <label className="text-[10px] font-bold text-zinc-500 uppercase">Start Date</label>
                                                    <input
                                                        type="date"
                                                        value={newOverride.startDate}
                                                        onChange={(e) => setNewOverride(prev => ({ ...prev, startDate: e.target.value }))}
                                                        className="w-full p-3 bg-surface dark:bg-zinc-800 border border-outline/20 rounded-xl text-sm outline-none focus:border-primary"
                                                    />
                                                </div>
                                                <div className="space-y-1">
                                                    <label className="text-[10px] font-bold text-zinc-500 uppercase">End Date</label>
                                                    <input
                                                        type="date"
                                                        value={newOverride.endDate}
                                                        onChange={(e) => setNewOverride(prev => ({ ...prev, endDate: e.target.value }))}
                                                        className="w-full p-3 bg-surface dark:bg-zinc-800 border border-outline/20 rounded-xl text-sm outline-none focus:border-primary"
                                                    />
                                                </div>
                                                <div className="space-y-1">
                                                    <label className="text-[10px] font-bold text-zinc-500 uppercase">New Start</label>
                                                    <input
                                                        type="time"
                                                        value={newOverride.start}
                                                        onChange={(e) => setNewOverride(prev => ({ ...prev, start: e.target.value }))}
                                                        className="w-full p-3 bg-surface dark:bg-zinc-800 border border-outline/20 rounded-xl text-sm outline-none focus:border-primary"
                                                    />
                                                </div>
                                                <div className="space-y-1">
                                                    <label className="text-[10px] font-bold text-zinc-500 uppercase">New End</label>
                                                    <input
                                                        type="time"
                                                        value={newOverride.end}
                                                        onChange={(e) => setNewOverride(prev => ({ ...prev, end: e.target.value }))}
                                                        className="w-full p-3 bg-surface dark:bg-zinc-800 border border-outline/20 rounded-xl text-sm outline-none focus:border-primary"
                                                    />
                                                </div>
                                                <div className="flex items-end">
                                                    <Button onClick={addTimingOverride} className="w-full bg-primary dark:bg-primary text-white py-3">Add</Button>
                                                </div>
                                            </div>

                                            {/* Existing Overrides List */}
                                            <div className="space-y-2 mt-6">
                                                {config?.timingOverrides?.map(o => (
                                                    <div key={o.id} className="flex justify-between items-center bg-surface dark:bg-surface/5 p-4 rounded-2xl border border-outline/20">
                                                        <div>
                                                            <span className="text-xs font-black text-primary dark:text-primary uppercase tracking-widest">{o.mealType}</span>
                                                            <p className="text-sm font-bold text-zinc-900 text-on-surface mt-1">
                                                                {o.start} - {o.end}
                                                            </p>
                                                            <p className="text-[10px] text-zinc-500 font-medium">
                                                                {o.startDate} to {o.endDate}
                                                            </p>
                                                        </div>
                                                        <button onClick={() => deleteTimingOverride(o.id)} className="text-error hover:bg-error/10 p-2 rounded-xl transition-colors">
                                                            <Trash2 size={18} />
                                                        </button>
                                                    </div>
                                                ))}
                                                {(!config?.timingOverrides || config.timingOverrides.length === 0) && (
                                                    <p className="text-center text-xs text-zinc-400 font-medium py-4 italic">No active overrides</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </Card>

                            {/* System Maintenance */}
                            <Card className="flex flex-col md:col-span-2 mt-6 bg-surface dark:bg-surface border border-amber-500/20 dark:border-amber-300/20">
                                <h3 className="font-heading font-bold text-on-surface text-lg tracking-tight mb-4 flex items-center gap-2">
                                    <ShieldAlert className="text-amber-500" size={20} />
                                    System Maintenance
                                </h3>
                                <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-4">
                                    Use these tools to archive and clean up data. Download happens BEFORE delete — data is never lost.
                                </p>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                    <div className="bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/40 rounded-2xl p-4 flex flex-col gap-2">
                                        <h4 className="text-xs font-black uppercase tracking-widest text-amber-600 dark:text-amber-300">All Maintenance</h4>
                                        <p className="text-[11px] text-zinc-700 dark:text-zinc-300">
                                            Downloads ALL ratings and proofs as ZIP files then clears them.
                                        </p>
                                        <Button
                                            onClick={() => {
                                                setConfirmModal({
                                                    isOpen: true,
                                                    title: 'Run Full Maintenance?',
                                                    message: 'This downloads ALL ratings and proofs as ZIP files then clears them. Cannot be undone.',
                                                    isDestructive: true,
                                                    onConfirm: async () => {
                                                        setConfirmModal(prev => ({ ...prev, isOpen: false }));
                                                        await handleMaintenanceCleanup('ratings');
                                                        await handleMaintenanceCleanup('proofs');
                                                    }
                                                });
                                            }}
                                            className="mt-2 w-full bg-amber-500 hover:bg-amber-600 text-white font-black py-2.5"
                                        >
                                            Run All Maintenance
                                        </Button>
                                    </div>

                                    <div className="bg-zinc-50 dark:bg-black/20 border border-outline/20 rounded-2xl p-4 flex flex-col gap-2">
                                        <h4 className="text-xs font-black uppercase tracking-widest text-zinc-700 dark:text-zinc-300">Ratings Only</h4>
                                        <p className="text-[11px] text-zinc-600 dark:text-zinc-400">
                                            Downloads all ratings as ZIP backup then permanently deletes them.
                                        </p>
                                        <Button
                                            onClick={() => {
                                                setConfirmModal({
                                                    isOpen: true,
                                                    title: 'Clear All Ratings?',
                                                    message: 'Downloads all ratings as ZIP backup then permanently deletes them.',
                                                    isDestructive: true,
                                                    onConfirm: async () => {
                                                        setConfirmModal(prev => ({ ...prev, isOpen: false }));
                                                        await handleMaintenanceCleanup('ratings');
                                                    }
                                                });
                                            }}
                                            className="mt-2 w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-2.5"
                                        >
                                            Ratings Maintenance
                                        </Button>
                                    </div>

                                    <div className="bg-zinc-50 dark:bg-black/20 border border-outline/20 rounded-2xl p-4 flex flex-col gap-2">
                                        <h4 className="text-xs font-black uppercase tracking-widest text-zinc-700 dark:text-zinc-300">Proofs Only</h4>
                                        <p className="text-[11px] text-zinc-600 dark:text-zinc-400">
                                            Downloads all proofs as ZIP backup then permanently deletes them.
                                        </p>
                                        <Button
                                            onClick={() => {
                                                setConfirmModal({
                                                    isOpen: true,
                                                    title: 'Clear All Proofs?',
                                                    message: 'Downloads all proofs as ZIP backup then permanently deletes them.',
                                                    isDestructive: true,
                                                    onConfirm: async () => {
                                                        setConfirmModal(prev => ({ ...prev, isOpen: false }));
                                                        await handleMaintenanceCleanup('proofs');
                                                    }
                                                });
                                            }}
                                            className="mt-2 w-full bg-primary hover:bg-primary-dark text-white font-black py-2.5"
                                        >
                                            Proofs Maintenance
                                        </Button>
                                    </div>

                                    <div className="bg-zinc-50 dark:bg-black/20 border border-outline/20 rounded-2xl p-4 flex flex-col gap-2">
                                        <h4 className="text-xs font-black uppercase tracking-widest text-zinc-700 dark:text-zinc-300">User Backfill</h4>
                                        <p className="text-[11px] text-zinc-600 dark:text-zinc-400">
                                            Scans and fixes missing email/role fields for all registered users.
                                        </p>
                                        <Button
                                            onClick={handleBackfillUsers}
                                            className="mt-2 w-full bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 text-white font-black py-2.5"
                                        >
                                            Run User Backfill
                                        </Button>
                                    </div>
                                </div>
                            </Card>
                        </div>
                    </div>
                
    );
};
