import React from 'react';
import { Check, Sun, Moon, Sparkles, Gauge } from 'lucide-react';

const THEMES = [
    {
        id: 'light',
        name: 'Light',
        description: 'Sapphire & Slate',
        icon: Sun,
        surfaceBg: '#FFFFFF',
        pageBg: '#F8FAFC',
        primary: '#2563EB',
        secondary: '#4F46E5',
        textColor: '#0F172A',
        borderColor: '#E2E8F0',
    },
    {
        id: 'dark',
        name: 'Lime Dark',
        description: 'Deep black & #7fcb44 lime',
        icon: Moon,
        surfaceBg: '#0F141E',
        pageBg: '#080B10',
        primary: '#7fcb44',
        secondary: '#a3e635',
        textColor: '#F8FAFC',
        borderColor: '#1A2433',
    },
    {
        id: 'emerald',
        name: 'Emerald',
        description: 'Fresh mint & botanical',
        icon: Sparkles,
        surfaceBg: '#FFFFFF',
        pageBg: '#F0FDF4',
        primary: '#059669',
        secondary: '#16A34A',
        textColor: '#064E3B',
        borderColor: '#A7F3D0',
    },
    {
        id: 'apex',
        name: 'Apex',
        description: 'Telemetry & racing red',
        icon: Gauge,
        surfaceBg: '#12141D',
        pageBg: '#090A0E',
        primary: '#EF4444',
        secondary: '#A3E635',
        textColor: '#F8FAFC',
        borderColor: '#222635',
    },
];

export const ThemeSelector = ({ currentTheme, onSelectTheme }) => {
    // Normalize active theme
    let normalized = currentTheme;
    if (normalized === 'green') normalized = 'emerald';
    if (!['light', 'dark', 'emerald', 'apex'].includes(normalized)) {
        normalized = 'light';
    }

    return (
        <div className="space-y-3">
            <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider">
                Visual Theme
            </label>
            <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {THEMES.map((t) => {
                    const isSelected = normalized === t.id;
                    const Icon = t.icon;

                    return (
                        <button
                            key={t.id}
                            type="button"
                            onClick={() => onSelectTheme(t.id)}
                            className={`group relative p-3.5 rounded-2xl border-2 text-left transition-all duration-200 outline-none flex flex-col justify-between min-h-[96px] ${
                                isSelected
                                    ? 'border-primary ring-2 ring-primary/20 shadow-md bg-surface'
                                    : 'border-outline/40 hover:border-outline bg-surface-container hover:bg-surface'
                            }`}
                        >
                            {/* Header row: Icon, Name, and Check indicator */}
                            <div className="flex items-center justify-between w-full mb-2">
                                <div className="flex items-center gap-2">
                                    <div
                                        className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold"
                                        style={{ backgroundColor: `${t.primary}15`, color: t.primary }}
                                    >
                                        <Icon size={14} />
                                    </div>
                                    <span className="font-heading font-bold text-sm text-on-surface">
                                        {t.name}
                                    </span>
                                </div>
                                {isSelected ? (
                                    <div className="w-5 h-5 rounded-full bg-primary text-on-primary flex items-center justify-center">
                                        <Check size={12} strokeWidth={3} />
                                    </div>
                                ) : (
                                    <div className="w-5 h-5 rounded-full border border-outline/50 group-hover:border-primary/40" />
                                )}
                            </div>

                            {/* Mini visual theme preview card */}
                            <div
                                className="w-full h-8 rounded-lg p-1.5 flex items-center justify-between border"
                                style={{
                                    backgroundColor: t.pageBg,
                                    borderColor: t.borderColor,
                                }}
                            >
                                <div
                                    className="h-full px-2 rounded flex items-center gap-1.5 border"
                                    style={{
                                        backgroundColor: t.surfaceBg,
                                        borderColor: t.borderColor,
                                    }}
                                >
                                    <div
                                        className="w-2 h-2 rounded-full"
                                        style={{ backgroundColor: t.primary }}
                                    />
                                    <div
                                        className="w-8 h-1 rounded"
                                        style={{ backgroundColor: t.textColor, opacity: 0.7 }}
                                    />
                                </div>
                                <div
                                    className="w-2.5 h-2.5 rounded-full"
                                    style={{ backgroundColor: t.secondary }}
                                />
                            </div>

                            <p className="text-[11px] text-on-surface-variant font-medium mt-2">
                                {t.description}
                            </p>
                        </button>
                    );
                })}
            </div>
        </div>
    );
};
