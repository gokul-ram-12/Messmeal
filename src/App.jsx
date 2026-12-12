import React, { useState, useEffect, Suspense, lazy } from 'react';
import { signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, onSnapshot } from 'firebase/firestore';
import { auth, db, appId, getMissingFirebaseEnvVars, hasValidFirebaseConfig } from './lib/firebase';
import { registerFCMToken } from './lib/notificationService';
import { INITIAL_SUPER_ADMIN_EMAIL, SUPER_ADMIN_EMAILS, WHITELISTED_EMAILS } from './lib/constants';
import { extractStudentRegNo, isFacultyAccount } from './lib/utils';
import { Toaster, toast } from 'react-hot-toast';
import { Shield } from 'lucide-react';

// Components
import { LandingPage } from './components/LandingPage';
import { InstallAppModal } from './components/ui/InstallAppModal';
import { LoadingScreen } from './components/ui/LoadingScreen';
import { SplashScreen } from './components/ui/SplashScreen';
import { ConfirmModal } from './components/ui/ConfirmModal';
import { AnimatePresence } from 'framer-motion';

const ProfileSetupScreen = lazy(() =>
  import('./components/ProfileSetup').then((m) => ({ default: m.ProfileSetupScreen }))
);
const UserDashboard = lazy(() =>
  import('./components/UserDashboard').then((m) => ({ default: m.UserDashboard }))
);
const AdminDashboard = lazy(() =>
  import('./components/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);

const getFriendlyAuthErrorMessage = (error) => {
  switch (error?.code) {
    case 'auth/unauthorized-domain':
      return `Login is blocked for this domain. Add ${window.location.hostname} to Firebase Auth > Authorized domains.`;
    case 'auth/invalid-api-key':
      return 'Firebase API key is invalid or missing. Check your Vercel/Firebase environment variables.';
    case 'auth/configuration-not-found':
      return 'Google Sign-In is not enabled in Firebase Authentication settings.';
    case 'auth/operation-not-allowed':
      return 'Google Sign-In provider is disabled in Firebase Authentication.';
    case 'auth/network-request-failed':
      return 'Network error while signing in. Check internet/CSP/firewall settings and try again.';
    case 'auth/popup-blocked':
      return 'Popup was blocked by the browser. Enable popups for this site and try again.';
    case 'auth/popup-closed-by-user':
      return null;
    default:
      return error?.message || 'Failed to sign in.';
  }
};

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error('Application error boundary caught:', error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 bg-page text-on-surface min-h-screen flex items-center justify-center">
          <div className="max-w-md w-full rounded-2xl border border-error/30 bg-surface p-6 shadow-sm">
            <h1 className="text-xl font-heading font-bold text-on-surface">Something went wrong</h1>
            <p className="mt-2 text-sm text-on-surface-variant leading-relaxed">
              The page failed to load cleanly. Check your connection and retry or reload the app.
            </p>
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => this.setState({ hasError: false, error: null })}
                className="flex-1 rounded-xl border border-outline bg-surface-container px-4 py-2.5 text-sm font-semibold text-on-surface hover:bg-surface-container-high"
              >
                Retry
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="flex-1 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary hover:brightness-95"
              >
                Reload App
              </button>
            </div>
            <p className="mt-4 text-xs text-error break-words">
              {this.state.error?.message || 'Unknown error'}
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const App = () => {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [authError, setAuthError] = useState(null);
  const [config, setConfig] = useState(null);
  const [isBlocked, setIsBlocked] = useState(false); // true when non-VIT email signed in
  const [showLogoutConfirmation, setShowLogoutConfirmation] = useState(false);
  const [showSplash, setShowSplash] = useState(() => {
    try {
      return !sessionStorage.getItem('messmeal_skip_splash');
    } catch {
      return true;
    }
  });

  const [viewMode, setViewMode] = useState(() => {
    try {
      return sessionStorage.getItem('messmeal_view_mode') || 'user';
    } catch {
      return 'user';
    }
  });

  const changeViewMode = (mode) => {
    try {
      sessionStorage.setItem('messmeal_view_mode', mode);
    } catch {
      // ignore
    }
    setViewMode(mode);
  };

  // Settings & Theme
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('messmeal_settings');
      const systemDark = window.matchMedia(
        '(prefers-color-scheme: dark)'
      ).matches;
      return saved ? JSON.parse(saved) : {
        theme: 'light',
        darkMode: systemDark,
        fontScale: 1.0,
        avatar: 'boy'
      };
    } catch {
      const systemDark = window.matchMedia(
        '(prefers-color-scheme: dark)'
      ).matches;
      return {
        theme: 'light',
        darkMode: systemDark,
        fontScale: 1.0,
        avatar: 'boy'
      };
    }
  });

  const updateSettings = (updates) => {
    setSettings(prev => {
      const next = { ...prev, ...updates };
      try {
        localStorage.setItem('messmeal_settings', JSON.stringify(next));
      } catch (error) {
        console.warn('Could not persist settings:', error);
      }
      return next;
    });
  };

  useEffect(() => {
    const root = document.documentElement;
    // Remove all possible legacy and current theme classes
    const themeClasses = [
      'theme-orange', 'theme-blue', 'theme-green', 'theme-purple', 'theme-indigo',
      'theme-light', 'theme-dark', 'theme-emerald', 'theme-apex',
      'color-emerald', 'color-blue', 'color-purple', 'color-orange',
      'dark'
    ];
    themeClasses.forEach(cls => root.classList.remove(cls));

    // Normalize active theme
    let activeTheme = settings.theme || (settings.darkMode ? 'dark' : 'light');
    if (activeTheme === 'green') activeTheme = 'emerald';
    if (!['light', 'dark', 'emerald', 'apex'].includes(activeTheme)) {
      activeTheme = settings.darkMode ? 'dark' : 'light';
    }

    // Apply active theme
    if (activeTheme === 'dark') {
      root.classList.add('dark', 'theme-dark');
    } else if (activeTheme === 'apex') {
      root.classList.add('dark', 'theme-apex');
    } else if (activeTheme === 'emerald') {
      root.classList.add('theme-emerald');
    } else {
      root.classList.add('theme-light');
    }

    root.style.fontSize = `${(settings.fontScale || 1.0) * 16}px`;
  }, [settings.theme, settings.darkMode, settings.fontScale]);

  // Fetch Config
  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, 'artifacts', appId, 'config', 'settings'),
      (snap) => {
        if (snap.exists()) setConfig(snap.data());
      },
      () => {}
    );
    return () => unsub();
  }, []);

  const onUpdateConfig = async (updates) => {
    try {
      await setDoc(doc(db, 'artifacts', appId, 'config', 'settings'), updates, { merge: true });
      // toast.success("Settings updated"); // Dashboard already shows toast
    } catch (e) {
      console.error("Config update error:", e);
      toast.error("Failed to update global settings");
    }
  };

  // Auth & User Data Lifecycle
  useEffect(() => {
    let unsubscribeUser = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);

        // Instead of a single getDoc, let's listen to user document so changes reflect immediately
        if (unsubscribeUser) unsubscribeUser(); // cleanup old listener if it exists

        unsubscribeUser = onSnapshot(doc(db, 'artifacts', appId, 'users', currentUser.uid), (docSnap) => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            setUserData(data);
            // If super_admin or mini_admin, initialize admin view only if no session preference exists yet
            const savedSessionMode = sessionStorage.getItem('messmeal_view_mode');
            if (!savedSessionMode) {
              if (data.role === 'super_admin' || data.role === 'admin') {
                changeViewMode('admin');
              } else if (data.role === 'mini_admin' &&
                  data.approved === true &&
                  data.adminApproved === true) {
                changeViewMode('admin');
              }
            }
          } else {
            setUserData(null);
          }
          setAuthLoading(false);
        }, (err) => {
          setAuthLoading(false);
        });
      } else {
        setUser(null);
        setUserData(null);
        setIsBlocked(false);
        setAuthLoading(false);
        if (unsubscribeUser) {
          unsubscribeUser();
          unsubscribeUser = null;
        }
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeUser) unsubscribeUser();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Session timeout: refresh Firebase token on tab visibility change
  useEffect(() => {
    if (!user) return;

    user.getIdToken(true).catch((error) => {
      console.error('Initial token refresh failed:', error);
    });

    const handleVisibilityChange = async () => {
      if (document.visibilityState === 'visible') {
        try {
          await user.getIdToken(true);
        } catch (error) {
          console.error('Token refresh failed:', error);
          if (
            error.code === 'auth/user-token-expired' ||
            error.code === 'auth/user-not-found'
          ) {
            toast.error('Session expired. Please sign in again.');
            await signOut(auth);
          }
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () =>
      document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [user]);

  // Sync FCM Token once per login when notification permission is already granted
  const hasUserData = Boolean(userData);
  useEffect(() => {
    if (user?.uid && hasUserData && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      registerFCMToken(user.uid);
    }
  }, [user?.uid, hasUserData]);

  // Track user activity immediately & periodically for real-time online status
  useEffect(() => {
    if (!user?.uid || !hasUserData) return;

    const updateActivity = async () => {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'users', user.uid), {
          lastActive: new Date().toISOString(),
          isOnline: true
        }, { merge: true });
      } catch (e) {
        console.error("Failed to update activity:", e);
      }
    };

    updateActivity();
    const interval = setInterval(updateActivity, 2 * 60 * 1000); // Every 2 minutes
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') updateActivity();
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [user?.uid, hasUserData]);

  const login = async (intendedRole) => {
    setAuthError(null);
    setActionLoading(true);

    if (!hasValidFirebaseConfig()) {
      const missingVars = getMissingFirebaseEnvVars();
      const message = `Firebase configuration is missing: ${missingVars.join(', ')}`;
      setAuthError(message);
      toast.error('Login is unavailable: Firebase config is missing.');
      console.error('Login blocked due to missing Firebase env vars:', missingVars);
      setActionLoading(false);
      return;
    }

    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    try {
      const result = await signInWithPopup(auth, provider);
      const email = result.user.email.toLowerCase();

      const superAdminEmail = (config?.superAdminEmail || INITIAL_SUPER_ADMIN_EMAIL).toLowerCase();
      const superAdminEmails = SUPER_ADMIN_EMAILS.map(e => e.toLowerCase());

      const isStudentDomain = email.endsWith('@vitapstudent.ac.in');
      const isFacultyDomain = email.endsWith('@vitap.ac.in') || email.endsWith('@vit.ac.in');
      const isSuperAdminEmail = superAdminEmails.includes(email) || email === superAdminEmail;

      // RULE 1: Block non-institutional emails
      if (!isStudentDomain && !isFacultyDomain && !isSuperAdminEmail) {
        await signOut(auth);
        setIsBlocked(true);
        setActionLoading(false);
        return;
      }

      setIsBlocked(false);

      // RULE 2: Validate intendedRole against email domain & permissions
      if (intendedRole === 'faculty') {
        // Only faculty domain emails can access faculty portal
        if (!isFacultyDomain && !isSuperAdminEmail) {
          await signOut(auth);
          setAuthError('Faculty/Staff access requires @vitap.ac.in or @vit.ac.in email.');
          toast.error('Faculty access denied.');
          setActionLoading(false);
          return;
        }
      } else if (intendedRole === 'student') {
        // Only student domain emails can access student portal
        if (!isStudentDomain && !isSuperAdminEmail) {
          await signOut(auth);
          setAuthError('Student access requires @vitapstudent.ac.in email.');
          toast.error('Student access denied.');
          setActionLoading(false);
          return;
        }
      }

      const userRef = doc(db, 'artifacts', appId, 'users', result.user.uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        // First login — create doc
        let role = 'student';
        if (isSuperAdminEmail) role = 'super_admin';
        else if (isFacultyDomain) role = 'faculty';

        const initialDoc = {
          email,
          name: result.user.displayName || email.split('@')[0],
          role,
          approved: true,
          adminApproved: false,
          createdAt: new Date().toISOString()
        };

        if (role === 'student') {
          const autoRegNo = extractStudentRegNo(email);
          if (autoRegNo) initialDoc.registrationId = autoRegNo;
        }

        await setDoc(userRef, initialDoc);
        toast.success('Account created! Welcome.');

        // Set view mode based on role and intendedRole validation
        if (intendedRole === 'admin' && role !== 'super_admin') {
          // User tried to access admin but doesn't have privileges
          setAuthError('You do not have admin privileges. Logging in as regular user.');
          toast.error('Admin access denied.');
          changeViewMode('user');
        } else if (role === 'super_admin') {
          changeViewMode('admin');
        } else {
          changeViewMode('user');
        }
      } else {
        const existingData = userSnap.data();

        if (!existingData.email) {
            await updateDoc(userRef, { email });
        }

        if (isStudentDomain && !existingData.registrationId) {
            const autoRegNo = extractStudentRegNo(email);
            if (autoRegNo) {
                await updateDoc(userRef, { registrationId: autoRegNo });
            }
        }

        // Fix wrong role for existing users
        // based on their email domain
        const correctRole = isStudentDomain
            ? 'student'
            : isFacultyDomain
                ? 'faculty'
                : null;

        if (correctRole &&
            existingData.role !== 'revoked' &&
            existingData.role !== 'admin' &&
            existingData.role !== 'super_admin' &&
            existingData.role !== 'mini_admin' &&
            existingData.role !== correctRole) {
            await updateDoc(userRef, {
                role: correctRole,
                approved: true
            });
        }

        if (!existingData.role) {
            const fixedRole = isSuperAdminEmail ? 'super_admin' :
                              isStudentDomain ? 'student' :
                              isFacultyDomain ? 'faculty' : 'student';
            await updateDoc(userRef, {
                role: fixedRole,
                approved: true,
                ...(isSuperAdminEmail ? { adminApproved: true } : {})
            });
        }

        // Handle role-based redirect without overriding intentional demotions/transfers
        if (existingData.role === 'revoked') {
          toast.error('Your access has been revoked. Contact the administrator.');
          changeViewMode('user');
        } else if (existingData.role === 'super_admin') {
          changeViewMode('admin');
          toast.success(`Welcome back, ${existingData.name || email.split('@')[0]}!`);
        } else if (intendedRole === 'admin' && (existingData.role === 'admin' || (existingData.role === 'mini_admin' && existingData.adminApproved === true))) {
          changeViewMode('admin');
          toast.success(`Welcome back, ${existingData.name || email.split('@')[0]}!`);
        } else if (intendedRole === 'admin') {
          setAuthError('You do not have admin privileges. Defaulting to user view.');
          toast.error('Admin access denied. You have been logged in as a regular user.');
          changeViewMode('user');
        } else {
          changeViewMode('user');
          toast.success(`Welcome back, ${existingData.name || email.split('@')[0]}!`);
        }
      }
    } catch (error) {
      const friendlyMessage = getFriendlyAuthErrorMessage(error);
      if (friendlyMessage) {
        setAuthError(friendlyMessage);
        toast.error(friendlyMessage);
      }
      console.error('Google sign-in failed:', {
        code: error?.code,
        message: error?.message,
        origin: window.location.origin,
        authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
        projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID
      });
    }
    setActionLoading(false);
  };

  const logout = async () => {
    if (user?.uid) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'users', user.uid), {
          isOnline: false
        }, { merge: true });
      } catch {
        // ignore
      }
    }
    try {
      localStorage.removeItem('isLoggedIn');
    } catch (error) {
      console.warn('Could not clear local login marker:', error);
    }
    try {
      sessionStorage.removeItem('messmeal_view_mode');
    } catch {
      // ignore
    }
    setIsBlocked(false);
    await signOut(auth);
    changeViewMode('user');
  };

  const requestLogout = () => setShowLogoutConfirmation(true);

  const handleProfileComplete = async (profileData) => {
    let updatePayload = null;
    try {
      const userRef = doc(db, 'artifacts', appId, 'users', user.uid);
      const existingSnap = await getDoc(userRef);
      const existingDoc = existingSnap.exists() ? existingSnap.data() : null;
      const resolvedEmail = String(user?.email || existingDoc?.email || userData?.email || '').trim().toLowerCase();
      const facultyUser = isFacultyAccount(existingDoc || userData, resolvedEmail);

      const rawPayload = {
        name: String(profileData.name || user?.displayName || resolvedEmail.split('@')[0] || '').trim(),
        email: resolvedEmail,
        hostel: String(profileData.hostel || '').trim().toUpperCase(),
        messType: String(profileData.messType || '').trim().toUpperCase(),
        updatedAt: new Date().toISOString()
      };

      if (!facultyUser) {
        const autoRegNo = extractStudentRegNo(resolvedEmail);
        const resolvedRegId = String(autoRegNo || profileData.registrationId || existingDoc?.registrationId || '').trim().toUpperCase();
        if (resolvedRegId) {
          rawPayload.registrationId = resolvedRegId;
        }
        rawPayload.studyingYear = String(profileData.studyingYear || existingDoc?.studyingYear || '1');
      }

      // Only include role/approval fields when creating a brand-new document;
      // Firestore rules block modifying protected keys on existing docs.
      if (!existingSnap.exists()) {
        const derivedRole = facultyUser ? 'faculty' : 'student';
        rawPayload.role = derivedRole;
        rawPayload.approved = true;
        rawPayload.adminApproved = false;
        rawPayload.createdAt = new Date().toISOString();
      }

      // Strip any undefined or null values to prevent Firestore assertion errors
      updatePayload = {};
      for (const [key, value] of Object.entries(rawPayload)) {
        if (value !== undefined && value !== null) {
          updatePayload[key] = value;
        }
      }

      // Validate required fields
      if (!updatePayload.name || !updatePayload.hostel || !updatePayload.messType) {
        toast.error("Please fill in all required fields");
        return;
      }

      await setDoc(userRef, updatePayload, { merge: true });
      setUserData(prev => ({ ...(prev || {}), ...updatePayload }));
      toast.success("Profile saved!");
    } catch (error) {
      console.error('Failed to save profile. Payload:', updatePayload);
      console.error('Error details:', error);
      if (error.code === 'permission-denied') {
        toast.error(`Permission denied: ${error.message || 'Check Firestore rules'}`);
      } else if (error.code === 'unauthenticated') {
        toast.error("You need to be logged in to update profile.");
      } else {
        toast.error(`Failed to update profile: ${error.message || 'Network or Firestore error'}`);
      }
      throw error;
    }
  };

  if (authLoading) {
    return <LoadingScreen />;
  }

  // Pre-calculate session variables
  const isSuperAdminUser = userData?.role === 'super_admin';
  const canSwitchToAdmin =
      userData?.role === 'super_admin' ||
      userData?.role === 'admin' ||
      (userData?.role === 'mini_admin' && userData?.approved === true && userData?.adminApproved === true);

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <AnimatePresence mode="wait">
        {showSplash ? (
          <SplashScreen
            key="splash"
            onComplete={() => {
              setShowSplash(false);
              try {
                sessionStorage.setItem('messmeal_skip_splash', '1');
              } catch {
                // ignore
              }
            }}
          />
        ) : (
          <div
            key="main-content"
            className="h-full flex flex-col"
          >
            <Toaster position="top-center" reverseOrder={false} />

            {/* 1. No user → LandingPage */}
            {!user ? (
              <LandingPage
                onLogin={login}
                loading={actionLoading}
                error={authError}
                config={config}
              />
            ) : /* 2. Non-VIT email hard block */
            isBlocked ? (
              <div className="min-h-screen bg-page flex items-center justify-center p-4">
                <div className="bg-surface p-8 rounded-2xl shadow-sm max-w-md w-full text-center border border-error/30">
                  <div className="w-16 h-16 bg-error/10 rounded-full flex items-center justify-center mx-auto mb-5">
                    <Shield className="text-error" size={32} />
                  </div>
                  <h2 className="text-xl font-heading font-bold text-on-surface mb-2">Access Restricted</h2>
                  <p className="text-sm text-on-surface-variant mb-6 leading-relaxed">
                    Only VIT-AP institutional emails are allowed.<br />
                    Please use your @vitapstudent.ac.in or @vitap.ac.in email to sign in.
                  </p>
                  <button
                    onClick={async () => { await signOut(auth); setIsBlocked(false); }}
                    className="w-full py-3 bg-surface-container hover:bg-surface-container-high border border-outline text-on-surface font-semibold rounded-xl transition-colors text-sm"
                  >
                    Try Again
                  </button>
                </div>
              </div>
            ) : /* 3. Revoked user */
            userData?.role === 'revoked' ? (
              <div className="min-h-screen bg-page flex items-center justify-center p-4">
                <div className="bg-surface p-8 rounded-2xl shadow-sm max-w-md w-full text-center border border-error/30">
                  <div className="w-16 h-16 bg-error/10 rounded-full flex items-center justify-center mx-auto mb-5">
                    <Shield className="text-error" size={32} />
                  </div>
                  <h2 className="text-xl font-heading font-bold text-on-surface mb-2">Access Denied</h2>
                  <p className="text-sm text-on-surface-variant mb-6 leading-relaxed">
                    Contact the mess admin. Your access has been restricted.
                  </p>
                  <button onClick={requestLogout} className="w-full py-3 bg-surface-container hover:bg-surface-container-high border border-outline text-on-surface font-semibold rounded-xl transition-colors text-sm flex items-center justify-center gap-2">
                    Logout from {user.email}
                  </button>
                </div>
              </div>
            ) : /* 4. Profile setup needed */
            (!userData?.hostel || !userData?.messType) && userData?.role !== 'super_admin' ? (
              <ErrorBoundary>
                <Suspense fallback={<LoadingScreen />}>
                  <ProfileSetupScreen
                    user={user}
                    userData={userData}
                    onComplete={handleProfileComplete}
                    config={config}
                  />
                </Suspense>
              </ErrorBoundary>
            ) : /* 5. Admin dashboard */
            viewMode === 'admin' && (isSuperAdminUser || userData?.role === 'admin' || (userData?.role === 'mini_admin' && userData?.approved === true && userData?.adminApproved === true)) ? (
              <ErrorBoundary>
                <Suspense fallback={<LoadingScreen />}>
                  <AdminDashboard
                    user={user}
                    userData={userData}
                    onLogout={requestLogout}
                    onSwitchToUser={() => changeViewMode('user')}
                    config={config}
                    onUpdateConfig={onUpdateConfig}
                    settings={settings}
                    updateSettings={updateSettings}
                  />
                </Suspense>
              </ErrorBoundary>
            ) : /* 6. User dashboard (all approved users) */
            (
              <ErrorBoundary>
                <Suspense fallback={<LoadingScreen />}>
                  <UserDashboard
                    user={user}
                    userData={userData}
                    onLogout={requestLogout}
                    onSwitchToAdmin={() => changeViewMode('admin')}
                    canSwitchToAdmin={canSwitchToAdmin}
                    config={config}
                    settings={settings}
                    updateSettings={updateSettings}
                    isPending={false}
                  />
                </Suspense>
              </ErrorBoundary>
            )}
            <ConfirmModal
              isOpen={showLogoutConfirmation}
              title="Sign out?"
              message="Are you sure you want to sign out of MessMeal?"
              confirmText="Sign out"
              cancelText="Back"
              isDestructive
              onConfirm={async () => {
                setShowLogoutConfirmation(false);
                await logout();
              }}
              onCancel={() => setShowLogoutConfirmation(false)}
            />
            <InstallAppModal />
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;