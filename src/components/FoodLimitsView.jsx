import React from 'react';
import { Utensils, Info, AlertTriangle } from 'lucide-react';
import { MEAL_ORDER, MEAL_ACCENTS } from '../lib/constants';

export const FoodLimitsView = ({ foodLimits, theme = 'orange' }) => {
    if (!foodLimits || typeof foodLimits !== 'string') {
        const hasLimitsObj = foodLimits && typeof foodLimits === 'object';
        const displayContent = hasLimitsObj ? "Traditional per-meal limits are no longer supported. Please update to Unified Service Instructions." : "No service instructions have been published yet.";

        return (
            <div className="flex flex-col items-center justify-center p-14 bg-surface-container rounded-2xl border-2 border-dashed border-outline/30 shadow-card">
                <Info className="text-on-surface-variant mb-4" size={40} />
                <p className="text-on-surface font-bold text-lg text-center uppercase tracking-tight">{displayContent}</p>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fade-in pb-24">
            <div className="px-1 mb-2">
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-heading font-extrabold tracking-tight mb-1 text-on-surface">
                    Service Instructions
                </h1>
                <p className="text-xs sm:text-sm text-on-surface-variant font-medium tracking-wide">
                    Mess Service Quality &amp; Guidelines
                </p>
            </div>

            <div className="bg-surface rounded-2xl border border-outline/20 overflow-hidden shadow-card transition-all duration-300">
                <div className="p-4 sm:p-6 bg-primary flex justify-between items-center gap-3">
                    <h3 className="text-base sm:text-lg font-bold text-on-primary uppercase tracking-wide flex items-center gap-2 flex-shrink-0">
                        <Utensils size={20} /> <span className="inline">Official Guidelines</span>
                    </h3>
                    <div className="text-[10px] font-bold px-2.5 py-1 rounded-lg tracking-wider uppercase bg-black/15 text-on-primary flex-shrink-0">
                        Standard
                    </div>
                </div>
                <div className="p-4 sm:p-6 md:p-8">
                    <div className="space-y-4 p-4 sm:p-6 rounded-xl bg-amber-500/10 border border-amber-500/20">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="bg-amber-500/20 p-2 rounded-lg flex-shrink-0">
                                <AlertTriangle size={18} className="text-amber-500" />
                            </div>
                            <p className="text-xs font-bold text-amber-500 uppercase tracking-wider">
                                Official Service Instructions
                            </p>
                        </div>
                        <p className="text-on-surface text-sm sm:text-base md:text-lg font-medium leading-relaxed whitespace-pre-wrap tracking-normal w-full">
                            {foodLimits}
                        </p>
                        <div className="pt-4 border-t border-amber-500/20">
                            <p className="text-[10px] sm:text-[11px] font-black text-zinc-400
                                dark:text-zinc-500 uppercase tracking-widest
                                leading-relaxed">
                                These instructions must be followed strictly
                                by the caterer. Any deviations should be
                                reported via the feedback section.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
