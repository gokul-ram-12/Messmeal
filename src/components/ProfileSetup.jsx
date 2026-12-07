import React, { useState, useMemo } from 'react';
import { toast } from 'react-hot-toast';
import { Lock } from 'lucide-react';
import { Button } from './ui/Button';
import { DEFAULT_HOSTELS, DEFAULT_MESS_TYPES } from '../lib/constants';
import { extractStudentRegNo, isFacultyAccount, getAvatarUrl } from '../lib/utils';

export const ProfileSetupScreen = ({ user, userData, onComplete, config, isReadOnly = false, onClose = null }) => {
    const defaultHostels = config?.hostels?.length > 0 ? config.hostels : DEFAULT_HOSTELS;
    const defaultMessTypes = config?.messTypes?.length > 0 ? config.messTypes : DEFAULT_MESS_TYPES;

    const resolvedEmail = String(user?.email || userData?.email || '').trim().toLowerCase();
    const isFaculty = isFacultyAccount(userData, resolvedEmail);

    const isCommitteeUser = Boolean(userData?.committeeRole);
    const hasAssignedCommitteeHostel = Boolean(userData?.assignedCommitteeHostel);
    const isHostelLocked = Boolean(userData?.hostelLockedAt && userData?.role !== 'super_admin');

    const autoStudentRegNo = useMemo(
        () => (!isFaculty ? (extractStudentRegNo(resolvedEmail) || userData?.registrationId || '') : ''),
        [isFaculty, resolvedEmail, userData?.registrationId]
    );

    const [name] = useState(userData?.name || user?.displayName || resolvedEmail.split('@')[0] || '');
    const [avatar, setAvatar] = useState(userData?.avatar === 'girl' ? 'girl' : 'boy');
    const [hostel, setHostel] = useState(userData?.hostel || defaultHostels[0]);
    const [messType, setMessType] = useState(userData?.messType || defaultMessTypes[0]);
    const [loading, setLoading] = useState(false);
    const [step, setStep] = useState(1);
    const [studyingYear, setStudyingYear] = useState(userData?.studyingYear || '1');

    const handleSubmit = async () => {
        if (!name.trim() || name.trim().length < 2) {
            toast.error('Please ensure a valid name is available on your account.');
            return;
        }
        if (!hostel || !messType) {
            toast.error('Please select both your hostel and mess type.');
            return;
        }

        setLoading(true);
        try {
            const payload = {
                name: name.trim().substring(0, 100),
                hostel: String(hostel).trim().toUpperCase().substring(0, 50),
                messType: String(messType).trim().toUpperCase().substring(0, 50),
                avatar: avatar === 'girl' ? 'girl' : 'boy',
                email: resolvedEmail,
                updatedAt: new Date().toISOString()
            };

            if (!isFaculty) {
                if (autoStudentRegNo) {
                    payload.registrationId = String(autoStudentRegNo).trim().toUpperCase().substring(0, 20);
                }
                payload.studyingYear = studyingYear || '1';
            }

            await Promise.resolve(onComplete(payload));
            if (onClose) onClose();
        } catch (error) {
            console.error('Profile submission error:', error);
            // Error toast handled by parent handler
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-page flex flex-col items-center justify-center p-4 py-8">
            <div className="bg-surface border border-outline rounded-2xl w-full max-w-md shadow-sm p-6 sm:p-8 box-border relative">
                {onClose && (
                    <button
                        type="button"
                        onClick={onClose}
                        className="absolute top-4 right-4 p-2 text-on-surface-variant hover:text-on-surface hover:bg-surface-container rounded-lg transition-colors"
                        aria-label="Close"
                    >
                        ✕
                    </button>
                )}

                <div className="mb-6">
                    <div className="flex items-center gap-2 mb-3">
                        <span className={`h-1.5 flex-1 rounded-full transition-colors ${step >= 1 ? 'bg-primary' : 'bg-surface-container-high'}`} />
                        <span className={`h-1.5 flex-1 rounded-full transition-colors ${step >= 2 ? 'bg-primary' : 'bg-surface-container-high'}`} />
                    </div>
                    <h1 className="font-heading text-2xl sm:text-3xl font-bold text-on-surface tracking-tight">
                        {onClose ? 'Update Profile' : 'Complete Your Profile'}
                    </h1>
                    <p className="text-on-surface-variant text-sm mt-1">
                        Step {step} of 2 · {step === 1 ? 'Account details' : 'Dining assignment'}
                    </p>
                </div>

                {step === 1 ? (
                    <div className="space-y-6">
                        <div className="bg-surface-container-low rounded-xl p-4 border border-outline flex flex-col items-center gap-3">
                            <span className="text-xs font-semibold text-on-surface-variant">Profile Avatar</span>
                            <div className="flex gap-6">
                                {[
                                    { id: 'boy', label: 'Male' },
                                    { id: 'girl', label: 'Female' }
                                ].map((opt) => {
                                    const selected = avatar === opt.id;
                                    return (
                                        <button
                                            key={opt.id}
                                            type="button"
                                            onClick={() => !isReadOnly && setAvatar(opt.id)}
                                            className={`flex flex-col items-center gap-1.5 transition-opacity ${isReadOnly ? 'cursor-default' : 'cursor-pointer'} ${selected ? 'opacity-100' : 'opacity-60 hover:opacity-90'}`}
                                        >
                                            <span className={`w-16 h-16 rounded-full overflow-hidden border-2 transition-all ${selected ? 'border-primary ring-2 ring-primary/30 scale-105' : 'border-outline'}`}>
                                                <img
                                                    src={getAvatarUrl(opt.id)}
                                                    alt={`${opt.label} Avatar`}
                                                    className="w-full h-full object-cover bg-surface-container"
                                                />
                                            </span>
                                            <span className={`text-xs font-semibold ${selected ? 'text-primary' : 'text-on-surface-variant'}`}>
                                                {opt.label}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">Full Name</label>
                                <div className="w-full bg-surface-container-low border border-outline rounded-xl text-on-surface text-sm sm:text-base py-2.5 px-3.5 font-semibold flex items-center justify-between gap-2">
                                    <span className="truncate">{name}</span>
                                    <Lock size={14} className="text-on-surface-variant shrink-0" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">Institutional Email</label>
                                <div className="w-full bg-surface-container-low border border-outline rounded-xl text-on-surface text-sm py-2.5 px-3.5 font-medium flex items-center justify-between gap-2">
                                    <span className="truncate">{resolvedEmail}</span>
                                    <Lock size={14} className="text-on-surface-variant shrink-0" />
                                </div>
                            </div>

                            {!isFaculty && autoStudentRegNo && (
                                <div>
                                    <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                                        Registration Number
                                    </label>
                                    <div className="w-full bg-surface-container-low border border-outline rounded-xl text-on-surface text-sm sm:text-base py-2.5 px-3.5 font-semibold tracking-wide flex items-center justify-between gap-2">
                                        <span>{autoStudentRegNo}</span>
                                        <span className="text-[11px] font-medium text-on-surface-variant">Auto-verified</span>
                                    </div>
                                </div>
                            )}
                        </div>

                        <Button
                            onClick={() => {
                                if (!name.trim()) {
                                    toast.error('Please enter your name');
                                    return;
                                }
                                setStep(2);
                            }}
                            className="w-full py-3"
                            disabled={!name.trim()}
                        >
                            Continue
                        </Button>
                    </div>
                ) : (
                    <div className="space-y-6">
                        <div>
                            <div className="flex items-center justify-between mb-2.5">
                                <label className="block text-xs font-semibold text-on-surface-variant">Hostel Block</label>
                                {isCommitteeUser && hasAssignedCommitteeHostel && (
                                    <span className="text-[11px] font-semibold bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400 px-2 py-0.5 rounded-md">
                                        Checklist locked: {userData?.assignedCommitteeHostel}
                                    </span>
                                )}
                            </div>
                            {isHostelLocked && (
                                <p className="text-xs text-amber-700 dark:text-amber-400 mb-2.5 bg-amber-50 dark:bg-amber-500/10 p-2.5 rounded-lg border border-amber-200 dark:border-amber-500/20">
                                    Your hostel is locked by an administrator.
                                </p>
                            )}
                            <div className="grid grid-cols-3 gap-2">
                                {defaultHostels.map(h => (
                                    <button
                                        key={h}
                                        type="button"
                                        onClick={() => !isReadOnly && !isHostelLocked && setHostel(h)}
                                        disabled={isReadOnly || isHostelLocked}
                                        className={`p-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors border min-h-[42px] flex items-center justify-center ${isReadOnly || isHostelLocked ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'} ${hostel === h ? 'bg-primary text-on-primary border-primary' : 'bg-surface-container-low text-on-surface border-outline hover:bg-surface-container'}`}
                                    >
                                        {h}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-on-surface-variant mb-2.5">Mess Type</label>
                            <div className="grid grid-cols-3 gap-2">
                                {defaultMessTypes.map(t => (
                                    <button
                                        key={t}
                                        type="button"
                                        onClick={() => !isReadOnly && setMessType(t)}
                                        className={`p-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors border min-h-[42px] flex items-center justify-center ${isReadOnly ? 'cursor-default' : 'cursor-pointer'} ${messType === t ? 'bg-primary text-on-primary border-primary' : 'bg-surface-container-low text-on-surface border-outline hover:bg-surface-container'}`}
                                    >
                                        {t}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {!isFaculty && (
                            <div>
                                <label className="block text-xs font-semibold text-on-surface-variant mb-2.5">Year of Study</label>
                                <div className="flex gap-2">
                                    {['1', '2', '3', '4', '5'].map(year => (
                                        <button
                                            key={year}
                                            type="button"
                                            onClick={() => !isReadOnly && setStudyingYear(year)}
                                            className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors border min-h-[42px] flex items-center justify-center ${isReadOnly ? 'cursor-default' : 'cursor-pointer'} ${studyingYear === year ? 'bg-primary text-on-primary border-primary' : 'bg-surface-container-low border-outline text-on-surface hover:bg-surface-container'}`}
                                        >
                                            Year {year}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="flex gap-3 pt-2">
                            <Button onClick={() => setStep(1)} variant="secondary" className="flex-1 min-h-[44px]">
                                Back
                            </Button>
                            {!isReadOnly && (
                                <Button
                                    onClick={handleSubmit}
                                    className="flex-1 min-h-[44px]"
                                    loading={loading}
                                >
                                    Save & Continue
                                </Button>
                            )}
                        </div>
                    </div>
                )}
            </div>

            <footer className="mt-6 pb-4 text-center">
                <p className="text-xs text-on-surface-variant">
                    © {new Date().getFullYear()} MessMeal
                </p>
            </footer>
        </div>
    );
};
