import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from './Button';

export const ErrorState = ({
    title = 'Something went wrong',
    description = "We couldn't display this information right now.",
    retryLabel = 'Try Again',
    onRetry,
    className = ''
}) => {
    return (
        <div className={`flex flex-col items-center justify-center p-8 sm:p-12 text-center rounded-2xl bg-surface border border-error/20 ${className}`}>
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-error/10 text-error flex items-center justify-center mb-4">
                <AlertCircle size={28} />
            </div>
            <h3 className="font-heading font-bold text-lg sm:text-xl text-on-surface mb-1 tracking-tight">
                {title}
            </h3>
            <p className="text-sm text-on-surface-variant max-w-sm mb-6 leading-relaxed">
                {description}
            </p>
            {onRetry && (
                <Button onClick={onRetry} variant="secondary" icon={RefreshCw}>
                    {retryLabel}
                </Button>
            )}
        </div>
    );
};
