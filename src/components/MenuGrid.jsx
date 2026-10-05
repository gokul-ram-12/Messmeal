import React from 'react';
import { Utensils, Clock4, Sparkles, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { getMealStatus, format12H } from '../lib/utils';
import { MEAL_ORDER, DEFAULT_MEAL_TIMINGS } from '../lib/constants';

export const MenuGrid = ({
    menu,
    isLoading,
    activeTimings,
    selectedDateStr,
    nutritionTips,
    onAnalyze,
    aiLoading,
    specialMealSchedule,
    hostelGroups,
    userHostel,
    userMessType
}) => {
    // ── LOADING SKELETON ──────────────────────────────
    if (isLoading) {
        return (
            <div className="space-y-6 animate-fade-in" aria-busy="true" aria-label="Loading meal menus">
                <div className="space-y-2 mb-4">
                    <div className="h-8 w-56 bg-surface-container rounded-xl animate-pulse" />
                    <div className="h-4 w-40 bg-surface-container rounded-lg animate-pulse" />
                </div>
                <div className="grid gap-4 sm:gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 items-stretch">
                    {[1, 2, 3, 4].map(i => (
                        <div
                            key={i}
                            className="bg-surface rounded-2xl border border-outline/30 p-5 shadow-card flex flex-col h-64 animate-pulse space-y-4 w-full max-w-full overflow-hidden box-border"
                        >
                            <div className="flex justify-between items-center">
                                <div className="h-6 w-24 bg-surface-container-high rounded-lg" />
                                <div className="h-5 w-16 bg-surface-container-high rounded-full" />
                            </div>
                            <div className="space-y-2.5 flex-grow pt-2">
                                <div className="h-4 bg-surface-container rounded w-5/6" />
                                <div className="h-4 bg-surface-container rounded w-4/6" />
                                <div className="h-4 bg-surface-container rounded w-3/4" />
                            </div>
                            <div className="h-9 bg-surface-container-high rounded-xl w-full mt-auto" />
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    // ── CLOSED / EMPTY STATE ──────────────────────────
    if (menu === 'CLOSED') {
        return (
            <div className="flex flex-col items-center justify-center p-8 sm:p-14 bg-surface rounded-2xl border border-error/20 shadow-card text-center my-6">
                <div className="w-14 h-14 rounded-2xl bg-error/10 text-error flex items-center justify-center mb-4">
                    <Utensils size={28} />
                </div>
                <h2 className="font-heading font-bold text-2xl text-on-surface mb-2">
                    Mess Closed
                </h2>
                <p className="text-sm text-on-surface-variant max-w-sm">
                    The mess is closed for this selected date. Please check back later or view alternative dates.
                </p>
            </div>
        );
    }

    // Fallback menu when empty
    const displayMenu = (!menu || Object.keys(menu).length === 0) ? {
        breakfast: "Steamed Idli & Chutneys\nBoiled Farm Eggs (2 pcs)\nFilter Coffee & Fresh Milk",
        lunch: "Paneer Butter Masala\nButter Naan\nJeera Rice\nDal Tadka\nSeasonal Gulab Jamun",
        snacks: "Crispy Samosas with Mint Chutney\nMasala Chai",
        dinner: "Hyderabadi Veg Biryani\nMirchi Ka Salan\nRaita\nRasmalai"
    } : menu;

    let formattedDate = 'Selected Date';
    try {
        if (selectedDateStr) {
            formattedDate = format(new Date(selectedDateStr), 'EEEE, MMMM do, yyyy');
        }
    } catch {
        formattedDate = selectedDateStr;
    }

    // Helper to resolve special meal tags for this meal and date
    const getMealHighlights = (mealName) => {
        if (!specialMealSchedule || !selectedDateStr) return [];
        
        let dayName = '';
        try {
            const d = new Date(selectedDateStr);
            const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
            dayName = days[d.getDay()];
        } catch {
            dayName = '';
        }

        const targetKeys = [];
        if (userHostel) {
            targetKeys.push(userHostel);
            if (hostelGroups && Array.isArray(hostelGroups)) {
                hostelGroups.forEach(g => {
                    if (g.hostels?.includes(userHostel)) {
                        targetKeys.push(`GROUP:${g.name}`);
                    }
                });
            }
        }
        targetKeys.push('ALL');

        for (const key of targetKeys) {
            const schedule = specialMealSchedule[key];
            if (!schedule) continue;

            const dateTags = schedule.dates?.[selectedDateStr]?.[mealName];
            if (Array.isArray(dateTags) && dateTags.length > 0) {
                return dateTags;
            }

            const recurringKey = `${dayName}_${mealName}`;
            const recurringTags = schedule.recurring?.[recurringKey];
            if (Array.isArray(recurringTags) && recurringTags.length > 0) {
                return recurringTags;
            }
        }

        return [];
    };

    return (
        <div className="space-y-6">
            {/* ── HEADING ─────────────────────────────────── */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-1">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-on-surface flex items-center gap-2">
                        Today's Menu
                    </h1>
                    <p className="text-xs sm:text-sm text-on-surface-variant font-medium mt-1">
                        {formattedDate}
                    </p>
                </div>
            </div>

            {/* ── MEAL CARDS GRID ─────────────────────────── */}
            <div className="grid gap-4 sm:gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 items-stretch">
                {MEAL_ORDER.map(meal => {
                    const status = getMealStatus(meal, activeTimings, selectedDateStr);
                    const timing = activeTimings?.[meal] || DEFAULT_MEAL_TIMINGS[meal];
                    const IconComponent = timing?.icon || Utensils;
                    const menuItem = displayMenu[meal.toLowerCase()] || "Menu not updated yet.";

                    const highlights = getMealHighlights(meal);
                    const uType = (userMessType || '').toUpperCase();
                    const isVegUser = uType === 'VEG';
                    const isNonVegUser = uType.includes('NON-VEG') || uType.includes('SPL') || !userMessType;
                    const isSpecialUser = uType.includes('SPL');

                    let bannerData = null;
                    if (highlights.includes('non_veg') && (isNonVegUser || !isVegUser)) {
                        bannerData = {
                            emoji: '🍗',
                            title: isSpecialUser ? 'Special Category Non-Veg Feast' : 'Non-Veg Meal Day',
                            subtitle: 'Special Chicken / Fish / Egg menu served today',
                            bg: 'bg-gradient-to-r from-rose-500/15 via-red-500/10 to-amber-500/10 border-rose-500/30',
                            border: 'border-rose-500/70 shadow-[0_4px_24px_rgba(244,63,94,0.18)] ring-1 ring-rose-500/30',
                            text: 'text-rose-600 dark:text-rose-400',
                            badge: 'bg-rose-500 text-white'
                        };
                    } else if (highlights.includes('paneer') && (isVegUser || !userMessType)) {
                        bannerData = {
                            emoji: '🧀',
                            title: 'Veg (Paneer) Special Feast',
                            subtitle: 'Special Paneer / Mushroom delicacies served today',
                            bg: 'bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-green-500/10 border-emerald-500/30',
                            border: 'border-emerald-500/70 shadow-[0_4px_24px_rgba(16,185,129,0.18)] ring-1 ring-emerald-500/30',
                            text: 'text-emerald-600 dark:text-emerald-400',
                            badge: 'bg-emerald-500 text-white'
                        };
                    } else if (highlights.includes('special')) {
                        bannerData = {
                            emoji: '⭐',
                            title: 'Special Feast Meal Day',
                            subtitle: 'Chef’s signature menu items & delicacies served today',
                            bg: 'bg-gradient-to-r from-purple-500/15 via-indigo-500/10 to-amber-500/10 border-purple-500/30',
                            border: 'border-purple-500/70 shadow-[0_4px_24px_rgba(168,85,247,0.18)] ring-1 ring-purple-500/30',
                            text: 'text-purple-600 dark:text-purple-400',
                            badge: 'bg-purple-600 text-white'
                        };
                    } else if (highlights.length > 0) {
                        const first = highlights[0];
                        bannerData = {
                            emoji: first === 'non_veg' ? '🍗' : first === 'paneer' ? '🧀' : '⭐',
                            title: first === 'non_veg' ? 'Non-Veg Meal Day' : first === 'paneer' ? 'Veg (Paneer) Meal' : 'Special Meal Day',
                            subtitle: 'Special menu items available for this meal session',
                            bg: 'bg-gradient-to-r from-amber-500/15 to-rose-500/10 border-amber-500/30',
                            border: 'border-amber-500/60 shadow-[0_4px_20px_rgba(245,158,11,0.15)] ring-1 ring-amber-500/30',
                            text: 'text-amber-600 dark:text-amber-400',
                            badge: 'bg-amber-500 text-white'
                        };
                    }

                    const mealThemes = {
                        Breakfast: {
                            headerBg: 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600',
                            border: 'border-orange-500/30 dark:border-orange-500/25',
                            ongoing: 'border-2 border-orange-500 ring-4 ring-orange-500/30 shadow-[0_12px_36px_rgba(249,115,22,0.25)]'
                        },
                        Lunch: {
                            headerBg: 'bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700',
                            border: 'border-emerald-500/30 dark:border-emerald-500/25',
                            ongoing: 'border-2 border-emerald-500 ring-4 ring-emerald-500/30 shadow-[0_12px_36px_rgba(16,185,129,0.25)]'
                        },
                        Snacks: {
                            headerBg: 'bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600',
                            border: 'border-amber-500/30 dark:border-amber-500/25',
                            ongoing: 'border-2 border-amber-500 ring-4 ring-amber-500/30 shadow-[0_12px_36px_rgba(245,158,11,0.25)]'
                        },
                        Dinner: {
                            headerBg: 'bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700',
                            border: 'border-indigo-500/30 dark:border-indigo-500/25',
                            ongoing: 'border-2 border-indigo-500 ring-4 ring-indigo-500/30 shadow-[0_12px_36px_rgba(99,102,241,0.25)]'
                        }
                    };

                    const theme = mealThemes[meal] || mealThemes.Breakfast;
                    let cardClass = bannerData ? bannerData.border : theme.border;
                    let statusLabel = status;

                    if (status === 'ONGOING') {
                        statusLabel = "Ongoing";
                        cardClass = `${theme.ongoing} scale-[1.02] bg-surface relative z-10`;
                    } else if (status === 'COMPLETED') {
                        statusLabel = "Ended";
                        cardClass = `${cardClass} opacity-75`;
                    } else if (status === 'FUTURE_DAY') {
                        statusLabel = "Upcoming";
                    } else {
                        // UPCOMING TODAY
                        statusLabel = `Opens ${format12H(timing?.start)}`;
                    }

                    return (
                        <div
                            key={meal}
                            className={`
                                w-full max-w-full overflow-hidden box-border
                                rounded-2xl bg-surface border shadow-card
                                flex flex-col justify-between transition-all duration-200
                                hover:shadow-card-md
                                ${cardClass}
                            `}
                        >
                            {/* Solid Themed Header Bar (Matching Official Service Instructions style) */}
                            <div className={`p-4 sm:p-4.5 ${theme.headerBg} flex justify-between items-center gap-2.5 text-white shadow-sm`}>
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <IconComponent size={20} className="text-white shrink-0 drop-shadow-sm" />
                                    <h3 className="font-heading font-extrabold text-base sm:text-lg text-white tracking-wide uppercase truncate drop-shadow-sm">
                                        {meal}
                                    </h3>
                                </div>
                                <div className="text-[10px] font-bold px-2.5 py-1 rounded-lg tracking-wider uppercase bg-white/20 text-white flex-shrink-0 flex items-center gap-1.5 backdrop-blur-sm shadow-sm">
                                    {status === 'ONGOING' && (
                                        <span className="relative flex h-2 w-2">
                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-90"></span>
                                            <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
                                        </span>
                                    )}
                                    {status === 'ONGOING' ? 'LIVE • ONGOING' : statusLabel}
                                </div>
                            </div>

                            {/* Special Highlight Banner */}
                            {bannerData && (
                                <div className="m-3 mb-0 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2 min-w-0">
                                        <span className="text-base shrink-0 animate-bounce">{bannerData.emoji}</span>
                                        <div className="min-w-0">
                                            <p className={`text-xs font-black uppercase tracking-wider truncate ${bannerData.text}`}>
                                                {bannerData.title}
                                            </p>
                                            <p className="text-[10px] text-zinc-600 dark:text-zinc-300 font-medium truncate">
                                                {bannerData.subtitle}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1 shrink-0">
                                        {highlights.map(t => (
                                            <span key={t} className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                                                t === 'non_veg' ? 'bg-rose-500 text-white' : t === 'paneer' ? 'bg-emerald-500 text-white' : 'bg-purple-600 text-white'
                                            }`}>
                                                {t === 'non_veg' ? 'Non-Veg' : t === 'paneer' ? 'Paneer' : 'Special'}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Menu Items List */}
                            <div className="p-4 sm:p-5 flex-grow">
                                <p className="text-on-surface text-sm leading-relaxed whitespace-pre-wrap font-medium break-words">
                                    {String(menuItem)}
                                </p>
                            </div>

                            {/* Card Footer: Timing & Nutrition */}
                            <div className="p-4 sm:p-5 pt-0 space-y-3 mt-auto">
                                <div className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold flex-wrap ${
                                    timing?.isOverride
                                        ? 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/30'
                                        : 'bg-surface-container text-on-surface-variant'
                                }`}>
                                    <Clock4 size={14} className="shrink-0" />
                                    <span className="break-words">
                                        {format12H(timing?.start)} – {format12H(timing?.end)}
                                        {timing?.isOverride && <span className="ml-1.5 text-[9px] uppercase font-bold">(Custom Timing)</span>}
                                    </span>
                                </div>

                                {nutritionTips?.[meal] ? (
                                    <div className="bg-primary/5 border border-primary/20 rounded-xl p-3 text-xs text-on-surface leading-relaxed break-words">
                                        <div className="flex items-center gap-1.5 font-bold text-primary mb-1">
                                            <Sparkles size={13} className="shrink-0" />
                                            <span>Nutrition Summary</span>
                                        </div>
                                        <p className="text-on-surface-variant font-medium break-words">
                                            {String(nutritionTips[meal])}
                                        </p>
                                    </div>
                                ) : onAnalyze && displayMenu[meal.toLowerCase()] && status !== 'COMPLETED' && (
                                    <button
                                        type="button"
                                        onClick={() => onAnalyze(meal, displayMenu[meal.toLowerCase()])}
                                        disabled={aiLoading === meal}
                                        className="w-full flex items-center justify-center gap-1.5 text-xs font-semibold py-2.5 rounded-xl transition-all min-h-[44px] text-primary hover:bg-primary/10 active:bg-primary/20 disabled:opacity-50"
                                    >
                                        <Sparkles size={14} />
                                        <span>{aiLoading === meal ? "Analyzing..." : "Analyze Nutrition"}</span>
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
