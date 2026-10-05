import React from 'react';
import { Loader2 } from 'lucide-react';

export const Button = ({
    children,
    onClick,
    variant = 'primary',
    size = 'md',
    className = '',
    disabled = false,
    loading = false,
    icon: Icon,
    type = 'button',
    'aria-label': ariaLabel,
}) => {
    const sizeClasses = {
        sm: 'px-3 py-2 text-xs min-h-[36px] min-w-[36px]',
        md: 'px-4 sm:px-5 py-2.5 sm:py-3 text-sm min-h-[44px]',
        lg: 'px-6 py-3.5 text-base min-h-[48px]',
        icon: 'p-2.5 min-h-[44px] min-w-[44px] justify-center',
    };

    const variantClasses = {
        primary: `
            bg-primary text-on-primary
            hover:brightness-95 active:brightness-90
            shadow-sm hover:shadow
            border border-transparent
        `,
        secondary: `
            bg-surface-container text-on-surface
            hover:bg-surface-container-high
            border border-outline/40 hover:border-outline
        `,
        ghost: `
            bg-transparent text-on-surface-variant
            hover:text-on-surface hover:bg-surface-container
            border border-transparent
        `,
        danger: `
            bg-error text-white
            hover:brightness-95 active:brightness-90
            border border-transparent shadow-sm
        `,
        outline: `
            bg-transparent text-primary
            border-2 border-primary/40 hover:border-primary
            hover:bg-primary/5 active:bg-primary/10
        `,
    };

    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled || loading}
            aria-label={ariaLabel}
            className={`
                inline-flex items-center justify-center gap-2
                rounded-xl font-heading font-semibold
                max-w-full box-border
                transition-all duration-150 ease-out select-none
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2
                disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none
                active:scale-[0.98]
                ${sizeClasses[size] || sizeClasses.md}
                ${variantClasses[variant] || variantClasses.primary}
                ${className}
            `}
        >
            {loading ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            ) : Icon ? (
                <Icon className="w-4 h-4 shrink-0" />
            ) : null}
            {children}
        </button>
    );
};
