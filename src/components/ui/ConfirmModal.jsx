import React from 'react';
import { Card } from './Card';
import { Button } from './Button';
import { AlertCircle, X } from 'lucide-react';

export const ConfirmModal = ({ isOpen, title, message, onConfirm, onCancel, confirmText = "Confirm", cancelText = "Cancel", isDestructive = true }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[10500] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <Card className="w-full max-w-sm relative shadow-2xl max-h-[90vh] overflow-y-auto p-6 animate-scale-in">
                <button
                    onClick={onCancel}
                    className="absolute top-4 right-4 text-zinc-400 hover:text-on-surface transition-colors"
                >
                    <X size={20} />
                </button>

                <div className="flex flex-col items-center text-center mt-2">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-4 ${isDestructive ? 'bg-error/10 text-error' : 'bg-primary/10 text-primary'}`}>
                        <AlertCircle size={28} />
                    </div>
                    <h3 className="text-xl font-heading font-bold text-on-surface mb-2 tracking-tight">{title}</h3>
                    <p className="text-on-surface-variant text-sm mb-6 leading-relaxed">{message}</p>

                    <div className="flex flex-col-reverse sm:flex-row gap-2.5 w-full">
                        <Button
                            variant="secondary"
                            className="flex-1 w-full"
                            onClick={onCancel}
                        >
                            {cancelText}
                        </Button>
                        <Button
                            className={`flex-1 w-full ${isDestructive ? 'bg-error hover:brightness-90 focus:ring-error shadow-error/30' : ''}`}
                            onClick={onConfirm}
                        >
                            {confirmText}
                        </Button>
                    </div>
                </div>
            </Card>
        </div>
    );
};
