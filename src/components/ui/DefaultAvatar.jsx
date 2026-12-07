import React from 'react';

/**
 * Neutral unisex silhouette avatar (WhatsApp-style default user icon).
 */
export const DefaultAvatar = ({ className = 'w-full h-full' }) => (
    <div
        className={`${className} rounded-full bg-surface-container-high text-on-surface-variant flex items-end justify-center overflow-hidden select-none`}
        aria-label="User avatar"
    >
        <svg
            viewBox="0 0 128 128"
            className="w-full h-full"
            fill="currentColor"
            aria-hidden="true"
        >
            <circle cx="64" cy="46" r="22" />
            <path d="M22 122c0-23.2 18.8-40 42-40s42 16.8 42 40v6H22v-6z" />
        </svg>
    </div>
);
