import React, { useRef, useMemo, useEffect } from 'react';
import { format, subDays, addDays } from 'date-fns';

export const DateStrip = ({ selectedDate, onSelectDate }) => {
    const scrollRef = useRef(null);

    const dates = useMemo(() => {
        const d = [];
        const today = new Date();
        for (let i = 15; i > 0; i--) d.push(subDays(today, i));
        d.push(today);
        for (let i = 1; i <= 15; i++) d.push(addDays(today, i));
        return d;
    }, []);

    const isSameDay = (d1, d2String) => d1.toLocaleDateString('en-CA') === d2String;

    // Auto-scroll to today on mount
    useEffect(() => {
        const t = setTimeout(() => {
            scrollRef.current?.querySelector('[data-today="true"]')?.scrollIntoView({
                inline: 'center',
                behavior: 'smooth'
            });
        }, 120);
        return () => clearTimeout(t);
    }, []);

    return (
        <div className="w-full mb-6 select-none">
            {/* Contained date strip container with no negative margins */}
            <div
                ref={scrollRef}
                className="w-full bg-surface-container rounded-2xl border border-outline/30 p-2 sm:p-3 overflow-hidden shadow-sm"
            >
                <div className="flex overflow-x-auto gap-2 py-1 px-1 snap-x snap-mandatory scrollbar-hide scroll-px-2">
                    {dates.map((date, idx) => {
                        const isSelected = isSameDay(date, selectedDate);
                        const isToday = isSameDay(date, new Date().toLocaleDateString('en-CA'));

                        return (
                            <button
                                key={idx}
                                type="button"
                                data-today={isToday}
                                onClick={() => onSelectDate(date.toLocaleDateString('en-CA'))}
                                className={`
                                    flex-shrink-0 w-14 sm:w-16 h-18 sm:h-20 rounded-xl
                                    flex flex-col items-center justify-center
                                    transition-all duration-150 snap-center outline-none
                                    border-2 min-h-[44px]
                                    focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2
                                    ${
                                        isSelected
                                            ? 'bg-primary text-on-primary border-primary shadow-sm scale-[1.03]'
                                            : 'bg-surface text-on-surface border-outline/30 hover:border-primary/40 hover:bg-surface-container-high'
                                    }
                                    ${isToday && !isSelected ? 'border-primary/50' : ''}
                                `}
                            >
                                <span className={`text-[9px] font-bold uppercase tracking-wider ${isSelected ? 'opacity-90' : 'text-on-surface-variant'}`}>
                                    {date.toLocaleDateString('en-US', { month: 'short' })}
                                </span>
                                <span className="text-lg sm:text-xl font-heading font-extrabold my-0.5 leading-none">
                                    {date.getDate()}
                                </span>
                                <span className={`text-[9px] font-semibold uppercase ${isSelected ? 'opacity-90' : 'text-on-surface-variant'}`}>
                                    {date.toLocaleDateString('en-US', { weekday: 'short' })}
                                </span>
                                {isToday && (
                                    <span
                                        className={`text-[7px] font-extrabold tracking-widest mt-0.5 uppercase ${
                                            isSelected ? 'opacity-95' : 'text-primary'
                                        }`}
                                    >
                                        Today
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};
