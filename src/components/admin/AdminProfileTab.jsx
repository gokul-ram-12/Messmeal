
import React from 'react';
export const AdminProfileTab = (props) => {
    const { user, userData, settings, showProfileEdit, setShowProfileEdit, onLogout } = props;
    return (
        <div className="w-full max-w-4xl mx-auto space-y-6 animate-fade-in mt-4 pb-24">
                        <Card className="bg-surface dark:bg-surface border border-outline/20 shadow-sm p-8">
                            <div className="flex items-center justify-center flex-col text-center mb-8">
                                <div className="w-24 h-24 rounded-full p-1 border-2 border-primary dark:border-primary relative mb-4 shadow-sm">
                                    <div className="absolute inset-0 border-2 border-primary dark:border-primary rounded-full animate-[spin_4s_linear_infinite] border-t-transparent border-l-transparent"></div>
                                    <img src={`https://api.dicebear.com/7.x/adventurer/svg?seed=${settings?.avatar || userData?.avatar || 'boy'}`} alt="Avatar" className="w-full h-full object-cover rounded-full bg-zinc-100 dark:bg-black/40" />
                                </div>
                                <div>
                                    <h3 className="text-3xl font-heading font-bold text-on-surface dark:text-on-surface tracking-tight">{userData?.name}</h3>
                                    <p className="text-on-surface-variant dark:text-on-surface-variant font-medium my-1">{user?.email}</p>
                                    <Badge variant={userData?.role} className="mt-2">{userData?.role?.toUpperCase()}</Badge>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div className="flex justify-between p-4 bg-surface-container dark:bg-black/20 border border-outline/20 rounded-2xl">
                                    <span className="text-sm font-bold text-on-surface-variant dark:text-on-surface-variant uppercase tracking-widest">Hostel</span>
                                    <span className="text-sm font-semibold text-on-surface dark:text-on-surface">{userData?.hostel || 'N/A'}</span>
                                </div>
                                <div className="flex justify-between p-4 bg-surface-container dark:bg-black/20 border border-outline/20 rounded-2xl">
                                    <span className="text-sm font-bold text-on-surface-variant dark:text-on-surface-variant uppercase tracking-widest">Mess Type</span>
                                    <span className="text-sm font-semibold text-on-surface dark:text-on-surface">{userData?.messType || 'N/A'}</span>
                                </div>
                            </div>

                            <div className="space-y-4 mt-8 pt-6 border-t border-outline/20">
                                <h4 className="font-heading font-semibold text-on-surface dark:text-on-surface mb-2 text-lg tracking-tight text-left">App Settings</h4>

                                <button
                                    onClick={() => setIsFeedbackOpen(true)}
                                    className="w-full flex items-center justify-between p-4 bg-surface-container dark:bg-black/20 border border-outline/20 rounded-2xl hover:border-primary dark:hover:border-primary transition-colors shadow-sm"
                                >
                                    <span className="text-sm font-bold text-on-surface flex items-center gap-2"><MessageSquare size={18} className="text-primary dark:text-primary" /> Report Bug / Feedback</span>
                                </button>

                                {/* Profile Tagline */}
                                <div className="text-center py-2 opacity-100">
                                    <p className="text-[10px] font-bold text-on-surface tracking-widest uppercase">
                                        {config?.tagline || DEFAULT_TAGLINE}
                                    </p>
                                </div>

                                <div className="flex items-center justify-between p-4 bg-surface-container dark:bg-black/20 border border-outline/20 rounded-2xl">
                                    <span className="text-sm font-bold text-on-surface-variant dark:text-on-surface-variant uppercase tracking-widest flex items-center gap-2">
                                        Appearance
                                    </span>
                                    <div className="flex items-center gap-2 bg-zinc-200 dark:bg-black/40 p-1 rounded-full">
                                        <button
                                            onClick={() => updateSettings?.({ darkMode: false })}
                                            className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${!settings?.darkMode ? 'bg-surface text-on-surface shadow-sm' : 'text-zinc-500'}`}
                                        >
                                            Light
                                        </button>
                                        <button
                                            onClick={() => updateSettings?.({ darkMode: true })}
                                            className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${settings?.darkMode ? 'bg-primary text-on-surface shadow-sm' : 'text-zinc-500'}`}
                                        >
                                            Dark
                                        </button>
                                    </div>
                                </div>

                                {/* Avatar Selection */}
                                <div className="space-y-2 p-4 bg-surface-container dark:bg-black/20 border border-outline/20 rounded-2xl flex flex-col items-center">
                                    <label className="text-xs font-bold text-on-surface-variant dark:text-on-surface-variant uppercase tracking-widest block mb-1">Avatar Selection</label>
                                    <div className="flex gap-6 mt-2">
                                        <button
                                            onClick={() => updateSettings?.({ avatar: 'boy' })}
                                            className={`w-16 h-16 rounded-full transition-all duration-300 ${settings?.avatar === 'boy' ? 'ring-4 ring-primary dark:ring-primary ring-offset-2 dark:ring-offset-black scale-110 shadow-lg' : 'opacity-50 hover:opacity-100 grayscale hover:grayscale-0'}`}
                                        >
                                            <img src={`https://api.dicebear.com/7.x/adventurer/svg?seed=boy`} alt="Boy Avatar" className="w-full h-full object-cover rounded-full bg-zinc-200 dark:bg-zinc-800" />
                                        </button>
                                        <button
                                            onClick={() => updateSettings?.({ avatar: 'girl' })}
                                            className={`w-16 h-16 rounded-full transition-all duration-300 ${settings?.avatar === 'girl' ? 'ring-4 ring-primary dark:ring-primary ring-offset-2 dark:ring-offset-black scale-110 shadow-lg' : 'opacity-50 hover:opacity-100 grayscale hover:grayscale-0'}`}
                                        >
                                            <img src={`https://api.dicebear.com/7.x/adventurer/svg?seed=girl`} alt="Girl Avatar" className="w-full h-full object-cover rounded-full bg-zinc-200 dark:bg-zinc-800" />
                                        </button>
                                    </div>
                                </div>

                                {/* Font Scale Slider Redesign */}
                                <div className="space-y-4 p-5 bg-surface-container border border-outline/20 rounded-2xl shadow-sm">
                                    <div className="flex justify-between items-center mb-1">
                                        <div className="flex items-center gap-2">
                                            <div className="p-1.5 bg-primary/10 rounded-lg">
                                                <FileText size={16} className="text-primary" />
                                            </div>
                                            <span className="text-sm font-bold text-on-surface uppercase tracking-wider">Adjust Text Size</span>
                                        </div>
                                        <span className="text-sm font-black text-primary bg-primary/10 px-2.5 py-1 rounded-xl border border-primary/30 shadow-sm">{Math.round(settings?.fontScale * 100)}%</span>
                                    </div>
                                    <div className="relative pt-3 pb-1">
                                        <div className="w-full h-3 bg-surface-container-highest border border-outline/40 rounded-full overflow-hidden shadow-inner relative">
                                            <div
                                                className="h-full bg-primary rounded-full shadow-[0_0_12px_rgba(127,203,68,0.5)] transition-all duration-150"
                                                style={{ width: `${Math.max(4, Math.min(100, ((settings?.fontScale - 0.8) / (1.3 - 0.8)) * 100))}%` }}
                                            />
                                        </div>
                                        <input
                                            type="range"
                                            min="0.8" max="1.3" step="0.05"
                                            value={settings?.fontScale || 1.0}
                                            onChange={(e) => updateSettings?.({ fontScale: parseFloat(e.target.value) })}
                                            className="absolute top-1 left-0 z-20 w-full h-8 bg-transparent appearance-none cursor-pointer outline-none slider-admin-premium"
                                            aria-label="Adjust Text Size Slider"
                                        />
                                        <style>{`
                                            .slider-admin-premium {
                                                -webkit-appearance: none;
                                            }
                                            .slider-admin-premium::-webkit-slider-thumb {
                                                -webkit-appearance: none;
                                                appearance: none;
                                                width: 26px;
                                                height: 26px;
                                                background: #ffffff;
                                                border: 4px solid var(--color-primary);
                                                border-radius: 50%;
                                                cursor: grab;
                                                box-shadow: 0 2px 10px rgba(0, 0, 0, 0.35), 0 0 10px var(--color-primary);
                                                transition: transform 0.15s ease, box-shadow 0.15s ease;
                                            }
                                            .slider-admin-premium::-webkit-slider-thumb:hover, .slider-admin-premium::-webkit-slider-thumb:active {
                                                transform: scale(1.15);
                                                box-shadow: 0 4px 14px rgba(0, 0, 0, 0.45), 0 0 16px var(--color-primary);
                                            }
                                            .dark .slider-admin-premium::-webkit-slider-thumb {
                                                background: #0F141E;
                                            }
                                        `}</style>
                                        <div className="flex justify-between items-center mt-4 pt-1">
                                            {[
                                                { label: 'Compact', scale: 0.85 },
                                                { label: 'Default', scale: 1.0 },
                                                { label: 'Large', scale: 1.25 }
                                            ].map(btn => {
                                                const isActive = Math.abs((settings?.fontScale || 1.0) - btn.scale) < 0.08;
                                                return (
                                                    <button
                                                        key={btn.label}
                                                        type="button"
                                                        onClick={() => updateSettings?.({ fontScale: btn.scale })}
                                                        className={`text-xs font-bold px-3 py-1.5 rounded-xl transition-all ${
                                                            isActive
                                                                ? 'bg-primary text-on-primary shadow-sm ring-1 ring-primary/40 scale-105'
                                                                : 'text-on-surface-variant hover:text-on-surface bg-surface-container-high border border-outline/20 hover:border-outline'
                                                        }`}
                                                    >
                                                        {btn.label} ({Math.round(btn.scale * 100)}%)
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <Button
                                onClick={() => setShowProfileEdit(true)}
                                className="w-full mt-6 py-4 text-base font-bold bg-primary dark:bg-surface text-white dark:text-on-surface border border-primary dark:border-white hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-all shadow-md active:scale-[0.98]"
                            >
                                Edit Profile details
                            </Button>

                            <button
                                onClick={onLogout}
                                className="w-full mt-4 flex items-center justify-center gap-2 py-4 bg-error/10 text-error hover:bg-error/20 active:scale-[0.98] transition-all rounded-2xl font-bold font-heading text-lg border border-error/20"
                            >
                                <LogOut size={22} className="stroke-[2.5]" /> Logout
                            </button>
                        </Card>
                    </div>
    );
};
