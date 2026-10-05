import React from 'react';
import { PackageOpen } from 'lucide-react';
import { Button } from './Button';

export const EmptyState = ({
    icon: Icon = PackageOpen,
    title = 'No items found',
    description = 'There is currently no data to display.',
    actionLabel,
    onAction,
    className = ''
}) => {
    return (
        <div className={`flex flex-col items-center justify-center p-8 sm:p-12 text-center rounded-2xl bg-surface border border-outline/30 ${className}`}>
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                <Icon size={28} />
            </div>
            <h3 className="font-heading font-bold text-lg sm:text-xl text-on-surface mb-1 tracking-tight">
                {title}
            </h3>
            <p className="text-sm text-on-surface-variant max-w-sm mb-6 leading-relaxed">
                {description}
            </p>
            {actionLabel && onAction && (
                <Button onClick={onAction} variant="secondary">
                    {actionLabel}
                </Button>
            )}
        </div>
    );
};
