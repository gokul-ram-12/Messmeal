import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Check } from 'lucide-react';

/**
 * Portal-rendered Select component so dropdown menus never clip inside overflow-hidden cards or modals.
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
    const [menuStyle, setMenuStyle] = useState(null);
    const containerRef = useRef(null);
    const triggerRef = useRef(null);
    const menuRef = useRef(null);

    const updatePosition = useCallback(() => {
        if (!triggerRef.current) return;
        const rect = triggerRef.current.getBoundingClientRect();
        const viewportH = window.innerHeight;
        const spaceBelow = viewportH - rect.bottom;
        const spaceAbove = rect.top;
        const maxMenuHeight = 288; // max-h-72
        const openUpward = spaceBelow < Math.min(maxMenuHeight, 220) && spaceAbove > spaceBelow;

        setMenuStyle({
            position: 'fixed',
            left: Math.max(8, Math.min(rect.left, window.innerWidth - rect.width - 8)),
            width: rect.width,
            zIndex: 9999,
            ...(openUpward
                ? { bottom: viewportH - rect.top + 6, maxHeight: Math.min(maxMenuHeight, spaceAbove - 12) }
                : { top: rect.bottom + 6, maxHeight: Math.min(maxMenuHeight, spaceBelow - 12) })
        });
    }, []);

    useEffect(() => {
        if (!isOpen) return;
        updatePosition();

        const handleClickOutside = (event) => {
            if (
                containerRef.current && !containerRef.current.contains(event.target) &&
                (!menuRef.current || !menuRef.current.contains(event.target))
            ) {
                setIsOpen(false);
            }
        };

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') setIsOpen(false);
        };

        const handleScrollOrResize = (event) => {
            if (menuRef.current && event.target && menuRef.current.contains(event.target)) {
                return;
            }
            updatePosition();
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);
        window.addEventListener('scroll', handleScrollOrResize, true);
        window.addEventListener('resize', updatePosition);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('scroll', handleScrollOrResize, true);
            window.removeEventListener('resize', updatePosition);
        };
    }, [isOpen, updatePosition]);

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

    const menuContent = (
        <AnimatePresence>
            {isOpen && menuStyle && (
                <motion.div
                    ref={menuRef}
                    role="listbox"
                    style={menuStyle}
                    initial={{ opacity: 0, y: -4, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.98 }}
                    transition={{ duration: 0.14 }}
                    className="bg-surface border border-outline rounded-xl shadow-xl overflow-y-auto"
                >
                    {options.map((group, idx) => {
                        if (group.label && group.options) {
                            return (
                                <div key={idx} className="border-b last:border-b-0 border-outline/40">
                                    <div className="px-3.5 py-2 text-[11px] font-bold text-on-surface-variant uppercase tracking-wider bg-surface-container sticky top-0 z-10">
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
                                                    ? 'bg-primary/10 text-primary font-semibold'
                                                    : 'text-on-surface hover:bg-surface-container'}
                                            `}
                                        >
                                            <span className="truncate">{opt.label}</span>
                                            {value === opt.value && <Check size={16} className="text-primary shrink-0 ml-2" />}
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
                                        ? 'bg-primary/10 text-primary font-semibold'
                                        : 'text-on-surface hover:bg-surface-container'}
                                `}
                            >
                                <span className="truncate">{group.label}</span>
                                {value === group.value && <Check size={16} className="text-primary shrink-0 ml-2" />}
                            </button>
                        );
                    })}
                </motion.div>
            )}
        </AnimatePresence>
    );

    return (
        <div className={`relative ${className}`} ref={containerRef}>
            {label && (
                <label className="block text-xs font-semibold text-on-surface-variant mb-1.5 ml-0.5">
                    {label}
                </label>
            )}

            <button
                ref={triggerRef}
                type="button"
                disabled={disabled}
                onClick={() => setIsOpen(prev => !prev)}
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                className={`
                    w-full flex items-center justify-between px-3.5 py-2.5 min-h-[44px]
                    bg-surface text-on-surface
                    border border-outline hover:border-outline-strong
                    rounded-xl outline-none transition-all duration-150
                    text-sm font-medium
                    focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2
                    ${isOpen ? 'ring-2 ring-primary/20 border-primary' : ''}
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

            {typeof document !== 'undefined' ? createPortal(menuContent, document.body) : menuContent}
        </div>
    );
};
