import React, { useState, useEffect } from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Select } from '../ui/Select';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { toast } from 'react-hot-toast';
import { 
    Calendar, Sparkles, Check, RotateCcw, 
    Zap, Save, Info, Award
} from 'lucide-react';
import { MEAL_ORDER } from '../../lib/constants';

const DAYS_OF_WEEK = [
    'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'
];

const MEAL_HIGHLIGHT_TYPES = [
    {
        id: 'non_veg',
        label: 'Non-Veg Meal',
        icon: '🍗',
        badgeClass: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30',
        activeClass: 'bg-rose-500 text-white shadow-rose-500/25 shadow-md',
        desc: 'Special Chicken / Fish / Egg Day for Non-Veg students'
    },
    {
        id: 'paneer',
        label: 'Veg (Paneer) Meal',
        icon: '🧀',
        badgeClass: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
        activeClass: 'bg-emerald-500 text-white shadow-emerald-500/25 shadow-md',
        desc: 'Special Paneer / Mushroom Feast for Veg students'
    },
    {
        id: 'special',
        label: 'Special Meal Day',
        icon: '⭐',
        badgeClass: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30',
        activeClass: 'bg-purple-600 text-white shadow-purple-500/25 shadow-md',
        desc: 'Chef’s Special Biryani / Festival Delicacies & Sweets'
    }
];

export const SpecialMealScheduleManager = ({
    config,
    onUpdateConfig,
    getHostelOptions,
    db,
    appId,
    setSuccessModal
}) => {
    const [targetHostel, setTargetHostel] = useState('ALL');
    const [viewMode, setViewMode] = useState('recurring'); // 'recurring' | 'specific_date'
    const [selectedDay, setSelectedDay] = useState('Sunday');
    
    // Specific date states
    const [overrideDate, setOverrideDate] = useState(new Date().toLocaleDateString('en-CA'));
    
    // Working schedule copy
    const [scheduleState, setScheduleState] = useState(() => config?.specialMealSchedule || {});
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (config?.specialMealSchedule) {
            setScheduleState(config.specialMealSchedule);
        }
    }, [config]);

    // Active hostel target config
    const currentTargetConfig = scheduleState[targetHostel] || { recurring: {}, dates: {} };

    // Toggle highlight for recurring day
    const toggleRecurringHighlight = (day, meal, typeId) => {
        const key = `${day}_${meal}`;
        const currentList = currentTargetConfig.recurring?.[key] || [];
        const isSelected = currentList.includes(typeId);
        const updatedList = isSelected
            ? currentList.filter(t => t !== typeId)
            : [...currentList, typeId];

        setScheduleState(prev => {
            const hostConfig = prev[targetHostel] || { recurring: {}, dates: {} };
            const updatedRecurring = { ...(hostConfig.recurring || {}) };
            if (updatedList.length > 0) {
                updatedRecurring[key] = updatedList;
            } else {
                delete updatedRecurring[key];
            }
            return {
                ...prev,
                [targetHostel]: {
                    ...hostConfig,
                    recurring: updatedRecurring
                }
            };
        });
    };

    // Toggle highlight for specific date
    const toggleDateHighlight = (dateStr, meal, typeId) => {
        const currentDateMeals = currentTargetConfig.dates?.[dateStr] || {};
        const currentList = currentDateMeals[meal] || [];
        const isSelected = currentList.includes(typeId);
        const updatedList = isSelected
            ? currentList.filter(t => t !== typeId)
            : [...currentList, typeId];

        setScheduleState(prev => {
            const hostConfig = prev[targetHostel] || { recurring: {}, dates: {} };
            const updatedDates = { ...(hostConfig.dates || {}) };
            const updatedDateMeals = { ...(updatedDates[dateStr] || {}) };

            if (updatedList.length > 0) {
                updatedDateMeals[meal] = updatedList;
            } else {
                delete updatedDateMeals[meal];
            }

            if (Object.keys(updatedDateMeals).length > 0) {
                updatedDates[dateStr] = updatedDateMeals;
            } else {
                delete updatedDates[dateStr];
            }

            return {
                ...prev,
                [targetHostel]: {
                    ...hostConfig,
                    dates: updatedDates
                }
            };
        });
    };

    // Preset 1: Standard Non-Veg & Veg (Paneer) Schedule
    // Sunday Lunch, Monday Dinner, Wednesday Lunch, Friday Dinner
    const applyStandardSchedule = () => {
        const standardPairs = [
            { day: 'Sunday', meal: 'Lunch' },
            { day: 'Monday', meal: 'Dinner' },
            { day: 'Wednesday', meal: 'Lunch' },
            { day: 'Friday', meal: 'Dinner' }
        ];

        setScheduleState(prev => {
            const hostConfig = prev[targetHostel] || { recurring: {}, dates: {} };
            const updatedRecurring = { ...(hostConfig.recurring || {}) };

            standardPairs.forEach(({ day, meal }) => {
                const key = `${day}_${meal}`;
                const existing = updatedRecurring[key] || [];
                const merged = Array.from(new Set([...existing, 'non_veg', 'paneer']));
                updatedRecurring[key] = merged;
            });

            return {
                ...prev,
                [targetHostel]: {
                    ...hostConfig,
                    recurring: updatedRecurring
                }
            };
        });

        toast.success(`Standard Non-Veg & Veg (Paneer) schedule applied for ${targetHostel}! Click 'Save' to publish.`);
    };

    // Preset 2: Special Category Schedule
    // Sunday Lunch, Monday Dinner, Wednesday Lunch, Thursday Dinner, Friday Dinner
    const applySpecialCategorySchedule = () => {
        const specialPairs = [
            { day: 'Sunday', meal: 'Lunch', types: ['non_veg', 'paneer'] },
            { day: 'Monday', meal: 'Dinner', types: ['non_veg', 'paneer'] },
            { day: 'Wednesday', meal: 'Lunch', types: ['non_veg', 'paneer'] },
            { day: 'Thursday', meal: 'Dinner', types: ['non_veg', 'special'] },
            { day: 'Friday', meal: 'Dinner', types: ['non_veg', 'paneer'] }
        ];

        setScheduleState(prev => {
            const hostConfig = prev[targetHostel] || { recurring: {}, dates: {} };
            const updatedRecurring = { ...(hostConfig.recurring || {}) };

            specialPairs.forEach(({ day, meal, types }) => {
                const key = `${day}_${meal}`;
                const existing = updatedRecurring[key] || [];
                const merged = Array.from(new Set([...existing, ...types]));
                updatedRecurring[key] = merged;
            });

            return {
                ...prev,
                [targetHostel]: {
                    ...hostConfig,
                    recurring: updatedRecurring
                }
            };
        });

        toast.success(`Special Category (+ Thursday Dinner) schedule applied for ${targetHostel}! Click 'Save' to publish.`);
    };

    // Clear all for active target
    const clearSchedule = () => {
        if (!window.confirm(`Clear all meal highlights for ${targetHostel}?`)) return;
        setScheduleState(prev => {
            const updated = { ...prev };
            delete updated[targetHostel];
            return updated;
        });
        toast.success(`Cleared meal highlights for ${targetHostel}.`);
    };

    // Save to Firestore
    const handleSave = async () => {
        setSaving(true);
        try {
            await setDoc(doc(db, 'artifacts', appId, 'config', 'settings'), {
                specialMealSchedule: scheduleState,
                updatedAt: serverTimestamp()
            }, { merge: true });

            await onUpdateConfig({ specialMealSchedule: scheduleState });

            if (setSuccessModal) {
                setSuccessModal({
                    isOpen: true,
                    title: "Special Meals Published!",
                    message: `Special meal highlights for ${targetHostel === 'ALL' ? 'All Hostels' : targetHostel} are live! Student cards will now highlight matching meals automatically.`
                });
            }
            toast.success("Special meal highlights published successfully!");
        } catch (err) {
            console.error("Error saving special meal schedule:", err);
            toast.error("Failed to save meal schedule");
        } finally {
            setSaving(false);
        }
    };

    return (
        <Card className="bg-surface dark:bg-surface border-t-4 border-t-rose-500 border border-rose-500/20 shadow-sm overflow-hidden mt-6">
            <div className="p-5 sm:p-7 space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row gap-4 sm:items-center justify-between pb-4 border-b border-outline/20">
                    <div className="flex items-start sm:items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-500 to-amber-500 text-white flex items-center justify-center shrink-0 shadow-lg shadow-rose-500/20">
                            <Sparkles size={24} />
                        </div>
                        <div>
                            <h3 className="font-heading font-black text-on-surface text-lg sm:text-xl tracking-tight flex items-center gap-2">
                                Special Meal Days & Highlights
                            </h3>
                            <p className="text-xs font-semibold text-on-surface-variant">
                                Toggle Non-Veg, Veg (Paneer), and Special meals to highlight cards on student dashboards.
                            </p>
                        </div>
                    </div>

                    <div className="w-full sm:w-72 shrink-0">
                        <Select
                            label="Target Hostel / Group"
                            value={targetHostel}
                            onChange={setTargetHostel}
                            options={getHostelOptions(true)}
                        />
                    </div>
                </div>

                {/* Preset Action Buttons & Mode Toggles */}
                <div className="flex flex-col lg:flex-row gap-4 justify-between items-start lg:items-center">
                    {/* View Mode Toggle */}
                    <div className="inline-flex p-1 bg-surface-container rounded-xl border border-outline/30 w-full sm:w-auto">
                        <button
                            type="button"
                            onClick={() => setViewMode('recurring')}
                            className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                                viewMode === 'recurring'
                                    ? 'bg-primary text-white shadow-sm'
                                    : 'text-on-surface-variant hover:text-on-surface'
                            }`}
                        >
                            📅 Weekly Recurring Schedule
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode('specific_date')}
                            className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                                viewMode === 'specific_date'
                                    ? 'bg-primary text-white shadow-sm'
                                    : 'text-on-surface-variant hover:text-on-surface'
                            }`}
                        >
                            🎯 Specific Date Override
                        </button>
                    </div>

                    {/* Quick Preset Buttons */}
                    <div className="flex flex-wrap gap-2 w-full lg:w-auto">
                        <Button
                            type="button"
                            onClick={applyStandardSchedule}
                            className="text-xs py-2 px-3 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/30 font-bold"
                            icon={Zap}
                        >
                            Standard (Sun L, Mon D, Wed L, Fri D)
                        </Button>
                        <Button
                            type="button"
                            onClick={applySpecialCategorySchedule}
                            className="text-xs py-2 px-3 bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 font-bold"
                            icon={Award}
                        >
                            Special Category (+ Thu D)
                        </Button>
                        <Button
                            type="button"
                            onClick={clearSchedule}
                            className="text-xs py-2 px-3 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 font-bold"
                            icon={RotateCcw}
                        >
                            Clear
                        </Button>
                    </div>
                </div>

                {/* Info Callout */}
                <div className="bg-primary/5 border border-primary/20 rounded-2xl p-4 flex items-start gap-3 text-xs text-on-surface leading-relaxed">
                    <Info size={18} className="text-primary shrink-0 mt-0.5" />
                    <div>
                        <span className="font-bold text-primary">Live Student Highlight Preview:</span>
                        <p className="text-on-surface-variant mt-0.5">
                            When a meal is marked, students in <strong>{targetHostel === 'ALL' ? 'All Hostels' : targetHostel}</strong> will see that meal card vividly outlined with glowing badges (e.g. <em>🍗 Non-Veg Feast Day</em>, <em>🧀 Veg Paneer Special</em>, or <em>⭐ Special Menu</em>) matching their dietary profile!
                        </p>
                    </div>
                </div>

                {/* MODE 1: WEEKLY RECURRING SCHEDULE */}
                {viewMode === 'recurring' && (
                    <div className="space-y-4">
                        {/* Day Tabs */}
                        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-hide">
                            {DAYS_OF_WEEK.map(day => {
                                const dayActive = selectedDay === day;
                                // Check if this day has any active tags
                                const countForDay = MEAL_ORDER.reduce((acc, meal) => {
                                    const key = `${day}_${meal}`;
                                    const list = currentTargetConfig.recurring?.[key] || [];
                                    return acc + list.length;
                                }, 0);

                                return (
                                    <button
                                        key={day}
                                        type="button"
                                        onClick={() => setSelectedDay(day)}
                                        className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 border ${
                                            dayActive
                                                ? 'bg-rose-500 text-white border-rose-600 shadow-md shadow-rose-500/20'
                                                : countForDay > 0
                                                    ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30 hover:bg-rose-500/20'
                                                    : 'bg-surface-container text-on-surface-variant border-outline/30 hover:bg-surface-container-high'
                                        }`}
                                    >
                                        <span>{day}</span>
                                        {countForDay > 0 && (
                                            <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-black ${
                                                dayActive ? 'bg-white text-rose-600' : 'bg-rose-500 text-white'
                                            }`}>
                                                {countForDay}
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Meal Cards Matrix for Selected Day */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
                            {MEAL_ORDER.map(meal => {
                                const key = `${selectedDay}_${meal}`;
                                const activeTags = currentTargetConfig.recurring?.[key] || [];

                                return (
                                    <div
                                        key={meal}
                                        className={`p-4 rounded-2xl border transition-all duration-200 flex flex-col justify-between space-y-4 ${
                                            activeTags.length > 0
                                                ? 'bg-surface border-rose-500/40 shadow-md ring-1 ring-rose-500/20'
                                                : 'bg-surface-container/30 border-outline/20'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between pb-2 border-b border-outline/20">
                                            <span className="font-heading font-black text-on-surface text-sm uppercase tracking-wider">
                                                {meal}
                                            </span>
                                            <span className="text-[10px] font-bold text-on-surface-variant uppercase">
                                                {selectedDay}
                                            </span>
                                        </div>

                                        <div className="space-y-2">
                                            {MEAL_HIGHLIGHT_TYPES.map(type => {
                                                const isChecked = activeTags.includes(type.id);
                                                return (
                                                    <button
                                                        key={type.id}
                                                        type="button"
                                                        onClick={() => toggleRecurringHighlight(selectedDay, meal, type.id)}
                                                        className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between gap-2 text-xs font-bold transition-all ${
                                                            isChecked
                                                                ? type.activeClass
                                                                : `${type.badgeClass} border opacity-75 hover:opacity-100`
                                                        }`}
                                                    >
                                                        <span className="flex items-center gap-1.5 truncate">
                                                            <span>{type.icon}</span>
                                                            <span className="truncate">{type.label}</span>
                                                        </span>
                                                        <div className={`w-4 h-4 rounded-md flex items-center justify-center shrink-0 ${
                                                            isChecked ? 'bg-white text-black' : 'border border-current opacity-40'
                                                        }`}>
                                                            {isChecked && <Check size={12} strokeWidth={3} />}
                                                        </div>
                                                    </button>
                                                );
                                            })}
                                        </div>

                                        <p className="text-[10px] text-on-surface-variant italic">
                                            {activeTags.length === 0
                                                ? 'Normal standard meal'
                                                : `Active: ${activeTags.join(', ')}`}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* MODE 2: SPECIFIC DATE OVERRIDE */}
                {viewMode === 'specific_date' && (
                    <div className="space-y-6">
                        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                            <div className="space-y-1 w-full sm:w-64">
                                <label className="text-[10px] font-black uppercase tracking-wider text-on-surface-variant block">
                                    Select Override Date
                                </label>
                                <input
                                    type="date"
                                    value={overrideDate}
                                    onChange={(e) => setOverrideDate(e.target.value)}
                                    className="w-full p-3 bg-surface border border-outline/30 rounded-xl text-sm font-semibold text-on-surface outline-none focus:border-rose-500"
                                />
                            </div>
                            <p className="text-xs text-on-surface-variant font-medium pt-4">
                                Target a special date (e.g. Festival, Special Sunday, Holiday Feast) to highlight on that specific calendar day only.
                            </p>
                        </div>

                        {/* Meal Cards Matrix for Selected Date */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            {MEAL_ORDER.map(meal => {
                                const activeTags = currentTargetConfig.dates?.[overrideDate]?.[meal] || [];

                                return (
                                    <div
                                        key={meal}
                                        className={`p-4 rounded-2xl border transition-all duration-200 flex flex-col justify-between space-y-4 ${
                                            activeTags.length > 0
                                                ? 'bg-surface border-rose-500/40 shadow-md ring-1 ring-rose-500/20'
                                                : 'bg-surface-container/30 border-outline/20'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between pb-2 border-b border-outline/20">
                                            <span className="font-heading font-black text-on-surface text-sm uppercase tracking-wider">
                                                {meal}
                                            </span>
                                            <span className="text-[10px] font-bold text-on-surface-variant tabular-nums">
                                                {overrideDate}
                                            </span>
                                        </div>

                                        <div className="space-y-2">
                                            {MEAL_HIGHLIGHT_TYPES.map(type => {
                                                const isChecked = activeTags.includes(type.id);
                                                return (
                                                    <button
                                                        key={type.id}
                                                        type="button"
                                                        onClick={() => toggleDateHighlight(overrideDate, meal, type.id)}
                                                        className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between gap-2 text-xs font-bold transition-all ${
                                                            isChecked
                                                                ? type.activeClass
                                                                : `${type.badgeClass} border opacity-75 hover:opacity-100`
                                                        }`}
                                                    >
                                                        <span className="flex items-center gap-1.5 truncate">
                                                            <span>{type.icon}</span>
                                                            <span className="truncate">{type.label}</span>
                                                        </span>
                                                        <div className={`w-4 h-4 rounded-md flex items-center justify-center shrink-0 ${
                                                            isChecked ? 'bg-white text-black' : 'border border-current opacity-40'
                                                        }`}>
                                                            {isChecked && <Check size={12} strokeWidth={3} />}
                                                        </div>
                                                    </button>
                                                );
                                            })}
                                        </div>

                                        <p className="text-[10px] text-on-surface-variant italic">
                                            {activeTags.length === 0
                                                ? 'No custom override'
                                                : `Active: ${activeTags.join(', ')}`}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Footer Save Button */}
                <div className="flex justify-end pt-4 border-t border-outline/20">
                    <Button
                        type="button"
                        onClick={handleSave}
                        loading={saving}
                        className="w-full sm:w-auto py-3.5 px-8 bg-rose-500 hover:bg-rose-600 text-white font-black text-sm uppercase tracking-widest shadow-lg shadow-rose-500/25"
                        icon={Save}
                    >
                        Save Special Meal Highlights
                    </Button>
                </div>
            </div>
        </Card>
    );
};
