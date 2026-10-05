import React from 'react';

export const Badge = ({ children, variant = 'default', className = '' }) => {
    const variants = {
        default: "bg-surface-container-high text-on-surface-variant border-outline/30",
        success: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
        warning: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
        danger: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
        error: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
        
        student: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20",
        faculty: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
        admin: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
        super_admin: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
        mini_admin: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
        revoked: "bg-zinc-500/10 text-zinc-500 dark:text-zinc-400 border-zinc-500/20",
    };

    return (
        <span
            className={`
                inline-flex items-center gap-1 px-2.5 py-1 
                rounded-full text-[10px] font-bold uppercase tracking-wider 
                border transition-colors select-none
                ${variants[variant] || variants.default} 
                ${className}
            `}
        >
            {children}
        </span>
    );
};
