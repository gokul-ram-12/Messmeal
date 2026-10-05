import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Check } from 'lucide-react';

/**
 * Premium custom Select component to replace standard HTML selectors.
 * Supports groups, labels, accessibility, and theme tokens.
 */
export const Select = ({
    value,
    onChange,
    options = [],
    placeholder = 'Select an option',
    label,
    className = '',
    disabled = false
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef(null);

    // Close on outside click
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const findOption = (opts, val) => {
        for (const opt of opts) {
            if (opt.options) {
                const found = findOption(opt.options, val);
                if (found) return found;
            } else if (opt.value === val) {
                return opt;
            }
        }
        return null;
    };

    const selectedOption = findOption(options, value);

    const handleSelect = (optionValue) => {
        onChange(optionValue);
        setIsOpen(false);
    };

    return (
        <div className={`relative ${className}`} ref={containerRef}>
            {label && (
                <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5 ml-0.5">
                    {label}
                </label>
            )}

            <button
                type="button"
                disabled={disabled}
                onClick={() => setIsOpen(!isOpen)}
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                className={`
                    w-full flex items-center justify-between px-3.5 py-2.5 min-h-[44px]
                    bg-surface text-on-surface
                    border border-outline/40 hover:border-outline
                    rounded-xl outline-none transition-all duration-150
                    text-sm font-medium
                    focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2
                    ${isOpen ? 'ring-2 ring-primary/20 border-primary shadow-sm' : ''}
                    ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                `}
            >
                <span className="truncate">
                    {selectedOption ? selectedOption.label : placeholder}
                </span>
                <ChevronDown
                    size={18}
                    className={`text-on-surface-variant transition-transform duration-200 shrink-0 ml-2 ${isOpen ? 'rotate-180' : ''}`}
                />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        role="listbox"
                        initial={{ opacity: 0, y: 6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 4, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.98 }}
                        transition={{ duration: 0.15 }}
                        className="absolute z-[100] w-full mt-1 bg-surface border border-outline/40 rounded-xl shadow-xl overflow-hidden max-h-72 overflow-y-auto"
                    >
                        {options.map((group, idx) => {
                            if (group.label && group.options) {
                                return (
                                    <div key={idx} className="border-b last:border-b-0 border-outline/20">
                                        <div className="px-3.5 py-2 text-[10px] font-bold text-on-surface-variant uppercase tracking-wider bg-surface-container">
                                            {group.label}
                                        </div>
                                        {group.options.map((opt) => (
                                            <button
                                                key={opt.value}
                                                type="button"
                                                role="option"
                                                aria-selected={value === opt.value}
                                                onClick={() => handleSelect(opt.value)}
                                                className={`
                                                    w-full flex items-center justify-between px-3.5 py-2.5 text-sm transition-colors text-left
                                                    ${value === opt.value
                                                        ? 'bg-primary/10 text-primary font-bold'
                                                        : 'text-on-surface hover:bg-surface-container'}
                                                `}
                                            >
                                                <span>{opt.label}</span>
                                                {value === opt.value && <Check size={16} className="text-primary shrink-0" />}
                                            </button>
                                        ))}
                                    </div>
                                );
                            }
                            return (
                                <button
                                    key={group.value}
                                    type="button"
                                    role="option"
                                    aria-selected={value === group.value}
                                    onClick={() => handleSelect(group.value)}
                                    className={`
                                        w-full flex items-center justify-between px-3.5 py-2.5 text-sm transition-colors text-left
                                        ${value === group.value
                                            ? 'bg-primary/10 text-primary font-bold'
                                            : 'text-on-surface hover:bg-surface-container'}
                                    `}
                                >
                                    <span>{group.label}</span>
                                    {value === group.value && <Check size={16} className="text-primary shrink-0" />}
                                </button>
                            );
                        })}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
