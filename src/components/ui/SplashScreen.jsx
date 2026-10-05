import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * MessMeal Launch — Single Unified Premium Splash Screen
 * Adapts seamlessly to the active theme (Light, Dark, Emerald, Apex).
 * Fast, responsive, and respects prefers-reduced-motion.
 */
export const SplashScreen = ({ onComplete }) => {
    const shouldReduceMotion = useReducedMotion();
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        // Quick, non-blocking splash (approx 800ms) with fast progress line
        if (shouldReduceMotion) {
            const timer = setTimeout(onComplete, 300);
            return () => clearTimeout(timer);
        }

        const interval = setInterval(() => {
            setProgress((prev) => {
                if (prev >= 100) {
                    clearInterval(interval);
                    setTimeout(onComplete, 120);
                    return 100;
                }
                return prev + 15;
            });
        }, 50);

        return () => clearInterval(interval);
    }, [onComplete, shouldReduceMotion]);

    return (
        <motion.div
            key="messmeal-launch"
            role="status"
            aria-live="polite"
            aria-label="Loading MessMeal"
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-page text-on-surface p-4 overflow-hidden select-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.35, ease: 'easeOut' } }}
        >
            {/* Subtle background ambient glow */}
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                <div className="w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-primary/10 blur-[90px] opacity-70" />
            </div>

            <div className="relative z-10 flex flex-col items-center max-w-sm w-full text-center">
                {/* Logo Mark */}
                <motion.div
                    className="relative mb-5"
                    initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.85, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                >
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-surface border border-outline/30 shadow-card flex items-center justify-center p-3 relative overflow-hidden">
                        <img
                            src="/logo.png"
                            alt="MessMeal Logo"
                            className="w-full h-full object-contain"
                            onError={(e) => { e.currentTarget.src = '/pwa-512x512.png'; }}
                        />
                    </div>
                </motion.div>

                {/* Wordmark */}
                <motion.div
                    initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15, duration: 0.4 }}
                    className="space-y-1.5"
                >
                    <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-none text-on-surface">
                        <span className="font-brand-mess text-primary">Mess</span>
                        <span className="font-brand-meal text-on-surface">Meal</span>
                    </h1>

                    <p className="text-[10px] sm:text-[11px] font-bold tracking-[0.25em] uppercase text-on-surface-variant">
                        Your Campus • Your Meals
                    </p>
                </motion.div>

                {/* Progress / Scan line */}
                {!shouldReduceMotion && (
                    <motion.div
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: '140px' }}
                        transition={{ delay: 0.2, duration: 0.3 }}
                        className="h-1 bg-surface-container-high rounded-full overflow-hidden mt-6 mb-3"
                    >
                        <motion.div
                            className="h-full bg-primary rounded-full transition-all duration-100 ease-out"
                            style={{ width: `${progress}%` }}
                        />
                    </motion.div>
                )}

                {/* Subtitle pill */}
                <motion.div
                    initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.25, duration: 0.35 }}
                    className="mt-2"
                >
                    <span className="inline-flex items-center text-[9px] sm:text-[10px] font-semibold tracking-wider uppercase px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20">
                        Eat on time • Be on time
                    </span>
                </motion.div>
            </div>
        </motion.div>
    );
};
