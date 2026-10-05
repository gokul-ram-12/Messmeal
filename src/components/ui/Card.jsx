import React from 'react';

/**
 * Soft Modern Card Component
 * Default 16px radius, subtle border, clean surface, responsive padding.
 */
export const Card = ({ children, className = '', hover = false, onClick }) => {
    return (
        <div
            onClick={onClick}
            className={`
                bg-surface text-on-surface 
                rounded-2xl border border-outline/30 
                shadow-card p-4 sm:p-6 
                w-full max-w-full overflow-hidden box-border
                transition-all duration-200
                ${hover ? 'hover:shadow-card-md hover:border-outline cursor-pointer' : ''}
                ${className}
            `}
        >
            {children}
        </div>
    );
};
