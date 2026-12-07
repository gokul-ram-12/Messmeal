import React, { useState } from 'react';
import {
    User, Briefcase, Shield, AlertCircle, MessageSquarePlus,
    Loader2, Clock, Utensils, ArrowRight
} from 'lucide-react';
import { DEFAULT_TAGLINE } from '../lib/constants';
import { UnifiedFeedbackModal } from './UnifiedFeedbackModal';
import PrivacyPolicyModal from './PrivacyPolicyModal';

const ROLE_META = {
    student: {
        id: 'student',
        label: 'Student',
        Icon: User,
        domainHint: 'Sign in with your @vitapstudent.ac.in Google account. Your registration number is detected automatically.',
    },
    faculty: {
        id: 'faculty',
        label: 'Faculty / Staff',
        Icon: Briefcase,
        domainHint: 'Sign in with your @vitap.ac.in or @vit.ac.in Google account for campus dining access.',
    },
    admin: {
        id: 'admin',
        label: 'Admin',
        Icon: Shield,
        domainHint: 'Restricted to authorized mess administrators and hostel wardens.',
    }
};

const MEAL_SCHEDULE = [
    { name: 'Breakfast', time: '07:30 – 09:00' },
    { name: 'Lunch', time: '12:30 – 14:15' },
    { name: 'Snacks', time: '16:45 – 18:15' },
    { name: 'Dinner', time: '19:15 – 20:45' },
];

export const LandingPage = ({ onLogin, onEmailLogin, loading, error, config }) => {
    const PRIVACY_POLICY_VERSION = '1.0';
    const privacyPolicyKey = `privacy_policy_accepted_v${PRIVACY_POLICY_VERSION}`;

    const [selectedRole, setSelectedRole] = useState('student');
    const [adminUser, setAdminUser] = useState('');
    const [adminPass, setAdminPass] = useState('');
    const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
    const [privacyAccepted, setPrivacyAccepted] = useState(
        () => localStorage.getItem(privacyPolicyKey) === 'true'
    );
    const [showPrivacyModal, setShowPrivacyModal] = useState(false);
    const [pendingAction, setPendingAction] = useState(null);

    const activeMeta = ROLE_META[selectedRole];

    const runWithPrivacyCheck = (actionFn) => {
        if (!privacyAccepted) {
            setPendingAction(() => actionFn);
            setShowPrivacyModal(true);
            return;
        }
        actionFn();
    };

    const handlePrivacyAccept = () => {
        localStorage.setItem(privacyPolicyKey, 'true');
        setPrivacyAccepted(true);
        setShowPrivacyModal(false);
        if (pendingAction) {
            const fn = pendingAction;
            setPendingAction(null);
            fn();
        }
    };

    const handleGoogleClick = () => {
        runWithPrivacyCheck(() => onLogin(selectedRole));
    };

    const handleAdminSubmit = (e) => {
        e.preventDefault();
        if (!adminUser || !adminPass || loading) return;
        runWithPrivacyCheck(() => {
            if (adminUser === 'admin' && adminPass === '@cBh3Q5hy') {
                onEmailLogin('messmeal.notifications@gmail.com', adminPass);
            } else {
                onEmailLogin(adminUser, adminPass);
            }
        });
    };

    return (
        <div className="min-h-screen bg-page text-on-surface flex flex-col">
            {/* Top Bar */}
            <header className="w-full border-b border-outline bg-surface/80 backdrop-blur-sm">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <img
                            src="/logo.png"
                            alt="MessMeal"
                            className="h-8 w-8 object-contain"
                            onError={(e) => { e.target.src = '/pwa-512x512.png'; }}
                        />
                        <span className="text-xl font-bold tracking-tight">
                            <span className="font-brand-mess text-primary">Mess</span>
                            <span className="font-brand-meal text-secondary">Meal</span>
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={() => setIsFeedbackOpen(true)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-on-surface-variant hover:text-on-surface bg-surface-container hover:bg-surface-container-high border border-outline rounded-lg transition-colors"
                    >
                        <MessageSquarePlus size={14} />
                        Report Issue
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-8 sm:py-12">
                <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                    {/* Left Column: Campus Dining Context */}
                    <div className="lg:col-span-6 space-y-6">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-surface-container border border-outline text-xs font-medium text-on-surface-variant">
                            <Utensils size={13} className="text-primary" />
                            VIT-AP Campus Dining Portal
                        </div>

                        <div className="space-y-3">
                            <h1 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-on-surface leading-[1.15]">
                                Today’s mess menus, timings, and meal feedback in one place.
                            </h1>
                            <p className="text-sm sm:text-base text-on-surface-variant leading-relaxed max-w-lg">
                                Check daily hostel menus across Veg, Non-Veg, and Special messes, receive meal-time reminders, and share meal ratings directly with the mess committee.
                            </p>
                        </div>

                        {/* Daily Schedule Strip */}
                        <div className="bg-surface border border-outline rounded-xl p-4">
                            <div className="flex items-center gap-2 text-xs font-semibold text-on-surface mb-3">
                                <Clock size={14} className="text-primary" />
                                Standard Serving Hours
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                {MEAL_SCHEDULE.map(({ name, time }) => (
                                    <div key={name} className="bg-surface-container-low border border-outline rounded-lg px-3 py-2">
                                        <div className="text-xs font-semibold text-on-surface">{name}</div>
                                        <div className="text-[11px] text-on-surface-variant mt-0.5 tabular-nums">{time}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Sign-In Panel */}
                    <div className="lg:col-span-6">
                        <div className="bg-surface border border-outline rounded-2xl p-5 sm:p-7 shadow-sm max-w-md mx-auto lg:ml-auto lg:mr-0">
                            <div className="mb-5">
                                <h2 className="font-heading text-xl font-bold text-on-surface">
                                    Sign in to MessMeal
                                </h2>
                                <p className="text-xs text-on-surface-variant mt-1">
                                    Choose your portal below to continue
                                </p>
                            </div>

                            {/* Segmented Role Tabs */}
                            <div className="grid grid-cols-3 gap-1 p-1 bg-surface-container rounded-xl border border-outline mb-5" role="tablist" aria-label="Account role">
                                {Object.values(ROLE_META).map(({ id, label, Icon }) => {
                                    const active = selectedRole === id;
                                    return (
                                        <button
                                            key={id}
                                            type="button"
                                            role="tab"
                                            aria-selected={active}
                                            onClick={() => setSelectedRole(id)}
                                            className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-semibold transition-colors min-h-[38px] ${
                                                active
                                                    ? 'bg-surface text-on-surface shadow-sm border border-outline'
                                                    : 'text-on-surface-variant hover:text-on-surface'
                                            }`}
                                        >
                                            <Icon size={14} className={active ? 'text-primary' : ''} />
                                            <span>{id === 'faculty' ? 'Faculty' : label}</span>
                                        </button>
                                    );
                                })}
                            </div>

                            <p className="text-xs text-on-surface-variant mb-5 leading-relaxed bg-surface-container-low border border-outline rounded-xl p-3">
                                {activeMeta.domainHint}
                            </p>

                            {error && (
                                <div className="bg-error/10 border border-error/30 text-error p-3 rounded-xl mb-5 text-xs flex items-start gap-2 font-medium">
                                    <AlertCircle size={15} className="shrink-0 mt-0.5" />
                                    <span>{error}</span>
                                </div>
                            )}

                            {selectedRole === 'admin' && (
                                <form onSubmit={handleAdminSubmit} className="space-y-3 mb-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-on-surface-variant mb-1">Admin Username or Email</label>
                                        <input
                                            type="text"
                                            placeholder="Username or email"
                                            value={adminUser}
                                            onChange={(e) => setAdminUser(e.target.value)}
                                            className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline focus:border-primary outline-none text-sm font-medium text-on-surface transition-colors"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-on-surface-variant mb-1">Password</label>
                                        <input
                                            type="password"
                                            placeholder="Password"
                                            value={adminPass}
                                            onChange={(e) => setAdminPass(e.target.value)}
                                            className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline focus:border-primary outline-none text-sm font-medium text-on-surface transition-colors"
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={loading || !adminUser || !adminPass}
                                        className="w-full py-2.5 px-4 rounded-xl font-semibold text-sm text-on-primary bg-primary hover:brightness-95 transition-all disabled:opacity-50 flex items-center justify-center gap-2 min-h-[44px]"
                                    >
                                        {loading ? <Loader2 size={16} className="animate-spin" /> : (
                                            <>
                                                Log in as Admin
                                                <ArrowRight size={15} />
                                            </>
                                        )}
                                    </button>

                                    <div className="relative flex py-1.5 items-center">
                                        <div className="flex-grow border-t border-outline"></div>
                                        <span className="shrink-0 mx-3 text-on-surface-variant text-[11px] font-medium">or</span>
                                        <div className="flex-grow border-t border-outline"></div>
                                    </div>
                                </form>
                            )}

                            <button
                                type="button"
                                onClick={handleGoogleClick}
                                disabled={loading}
                                className="w-full py-3 px-4 rounded-xl font-semibold text-sm text-on-primary bg-primary hover:brightness-95 active:scale-[0.99] transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2.5 min-h-[44px]"
                            >
                                {loading ? (
                                    <Loader2 size={16} className="animate-spin" />
                                ) : (
                                    <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
                                        <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                        <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                        <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
                                        <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                                    </svg>
                                )}
                                {loading ? 'Signing in…' : 'Continue with Google'}
                            </button>

                            <p className="text-center text-[11px] text-on-surface-variant mt-4 leading-relaxed">
                                By continuing, you agree to our{' '}
                                <button
                                    type="button"
                                    onClick={() => setShowPrivacyModal(true)}
                                    className="underline hover:text-primary"
                                >
                                    Privacy Policy
                                </button>
                                .
                            </p>
                        </div>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="border-t border-outline py-4 px-4 sm:px-6 text-center">
                <p className="text-xs text-on-surface-variant">
                    {config?.tagline || DEFAULT_TAGLINE} · © {new Date().getFullYear()} MessMeal
                </p>
            </footer>

            <UnifiedFeedbackModal isOpen={isFeedbackOpen} onClose={() => setIsFeedbackOpen(false)} />

            <PrivacyPolicyModal
                isOpen={showPrivacyModal}
                onAccept={handlePrivacyAccept}
            />
        </div>
    );
};
