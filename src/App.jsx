import React, { useState, useEffect } from 'react';
import { signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, onSnapshot } from 'firebase/firestore';
import { auth, db, appId, getMissingFirebaseEnvVars, hasValidFirebaseConfig } from './lib/firebase';
import { registerFCMToken } from './lib/notificationService';
import { INITIAL_SUPER_ADMIN_EMAIL, SUPER_ADMIN_EMAILS, WHITELISTED_EMAILS } from './lib/constants';
import { extractStudentRegNo, isFacultyAccount } from './lib/utils';
import { Toaster, toast } from 'react-hot-toast';
import { Shield } from 'lucide-react';

// Components
import { LandingPage } from './components/LandingPage';
import { ProfileSetupScreen } from './components/ProfileSetup';
import { UserDashboard } from './components/UserDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { InstallAppModal } from './components/ui/InstallAppModal';
import { LoadingScreen } from './components/ui/LoadingScreen';
import { SplashScreen } from './components/ui/SplashScreen';
import { motion, AnimatePresence } from 'framer-motion';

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
        <div className="p-10 text-red-500 bg-white min-h-screen flex items-center justify-center">
          <div className="max-w-xl w-full rounded-2xl border border-red-100 bg-red-50 p-6 shadow-sm">
            <h1 className="text-3xl font-bold">Application Error</h1>
            <p className="mt-3 text-sm text-red-700">
              Something went wrong while loading the app. Please refresh the page and try again.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="mt-6 rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-700"
            >
              Reload App
            </button>
            <p className="mt-4 text-xs text-red-500">
              Error reference: {this.state.error?.message || 'unknown'}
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
      localStorage.setItem('messmeal_settings', JSON.stringify(next));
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
        localStorage.setItem('isLoggedIn', 'true');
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
              if (data.role === 'super_admin') {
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
        localStorage.removeItem('isLoggedIn');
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

  // Track user activity for real-time online status
  useEffect(() => {
    if (!user?.uid || !hasUserData) return;

    const updateActivity = async () => {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'users', user.uid), {
          lastActive: new Date().toISOString(),
          isOnline: true // Optional explicit flag
        }, { merge: true });
      } catch (e) {
        console.error("Failed to update activity:", e);
      }
    };

    const interval = setInterval(updateActivity, 3 * 60 * 1000); // Every 3 minutes

    return () => clearInterval(interval);
  }, [user?.uid, hasUserData]);

  const loginWithEmail = async (email, password) => {
    setAuthError(null);
    setActionLoading(true);
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      setIsBlocked(false);

      const userRef = doc(db, 'artifacts', appId, 'users', result.user.uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        await setDoc(userRef, {
          email,
          name: 'Admin',
          role: 'super_admin',
          approved: true,
          adminApproved: true,
          createdAt: new Date().toISOString()
        });
        toast.success('Admin account initialized.');
      } else {
        const existingData = userSnap.data();
        if (existingData.role !== 'super_admin') {
            await updateDoc(userRef, { role: 'super_admin', approved: true });
        }
      }
      changeViewMode('admin');
    } catch (error) {
      console.error("Email login error:", error);
      setAuthError("Invalid Admin credentials");
      toast.error("Login failed. Check credentials.");
      setActionLoading(false);
    }
  };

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
      if (intendedRole === 'admin') {
        // Only super_admin emails can access admin portal
        if (!isSuperAdminEmail) {
          await signOut(auth);
          setAuthError('Admin access requires authorization. Contact your administrator.');
          toast.error('You do not have admin privileges.');
          setActionLoading(false);
          return;
        }
      } else if (intendedRole === 'faculty') {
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
            const fixedRole = isStudentDomain ? 'student' :
                              isFacultyDomain ? 'faculty' : 'student';
            await updateDoc(userRef, {
                role: fixedRole,
                approved: true
            });
        }

        // Force refresh super_admin role if email matches
        if (isSuperAdminEmail && (existingData.role !== 'super_admin' || !existingData.approved)) {
          await updateDoc(userRef, { role: 'super_admin', approved: true });
          changeViewMode('admin');
          toast.success('Super Admin access refreshed!');
        } else if (existingData.role === 'revoked') {
          // Handled in the render section
          toast.error('Your access has been revoked. Contact the administrator.');
          changeViewMode('user');
        } else if (existingData.role === 'super_admin') {
          changeViewMode('admin');
          toast.success(`Welcome back, ${existingData.name || email.split('@')[0]}!`);
        } else if (intendedRole === 'admin') {
          // User tried to access admin but they're not super_admin and not approved mini_admin
          setAuthError('You do not have admin privileges. Defaulting to user view.');
          toast.error('Admin access denied. You have been logged in as a regular user.');
          changeViewMode('user');
        } else {
          // All other users (students, faculty, mini_admin without approval) → user view
          // They can switch to admin via button if they have proper admin role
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
    localStorage.removeItem('isLoggedIn');
    try {
      sessionStorage.removeItem('messmeal_view_mode');
    } catch {
      // ignore
    }
    setIsBlocked(false);
    await signOut(auth);
    changeViewMode('user');
  };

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
        avatar: profileData.avatar === 'girl' ? 'girl' : 'boy',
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
      updateSettings({ avatar: updatePayload.avatar });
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
  const superAdminEmail = config?.superAdminEmail || INITIAL_SUPER_ADMIN_EMAIL;
  const isSuperAdminUser = userData?.role === 'super_admin' || (user?.email && user?.email.toLowerCase() === superAdminEmail.toLowerCase());
  const canSwitchToAdmin =
      userData?.role === 'super_admin' ||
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
          <motion.div
            key="main-content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="h-full flex flex-col"
          >
            <Toaster position="top-center" reverseOrder={false} />

            {/* 1. No user → LandingPage */}
            {!user ? (
              <LandingPage
                onLogin={login}
                onEmailLogin={loginWithEmail}
                loading={actionLoading}
                error={authError}
                config={config}
              />
            ) : /* 2. Non-VIT email hard block */
            isBlocked ? (
              <div className="min-h-screen bg-page flex items-center justify-center p-4">
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="bg-surface-container p-8 rounded-[2rem] shadow-xl max-w-md w-full text-center border border-error/20">
                  <div className="w-20 h-20 bg-error/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Shield className="text-error" size={40} />
                  </div>
                  <h2 className="text-2xl font-black text-on-surface mb-2 uppercase tracking-tight">Access Restricted</h2>
                  <p className="text-on-surface-variant font-medium mb-8 leading-relaxed">
                    Only VIT-AP institutional emails are allowed.<br />
                    Please use your @vitapstudent.ac.in or @vitap.ac.in email to sign in.
                  </p>
                  <button
                    onClick={async () => { await signOut(auth); setIsBlocked(false); }}
                    className="w-full py-4 bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-black rounded-2xl transition-all uppercase tracking-widest text-sm"
                  >
                    Try Again
                  </button>
                </motion.div>
              </div>
            ) : /* 3. Revoked user */
            userData?.role === 'revoked' ? (
              <div className="min-h-screen bg-page flex items-center justify-center p-4">
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="bg-surface-container p-8 rounded-[2rem] shadow-xl max-w-md w-full text-center border border-error/20">
                  <div className="w-20 h-20 bg-error/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Shield className="text-error" size={40} />
                  </div>
                  <h2 className="text-2xl font-black text-on-surface mb-2 uppercase tracking-tight">Access Denied</h2>
                  <p className="text-on-surface-variant font-medium mb-8 leading-relaxed">
                    Contact the mess admin. Your access has been restricted.
                  </p>
                  <button onClick={logout} className="w-full py-4 bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-black rounded-2xl transition-all uppercase tracking-widest text-sm flex items-center justify-center gap-2">
                    Logout from {user.email}
                  </button>
                </motion.div>
              </div>
            ) : /* 4. Profile setup needed */
            (!userData?.hostel || !userData?.messType) && userData?.role !== 'super_admin' ? (
              <ProfileSetupScreen
                user={user}
                userData={userData}
                onComplete={handleProfileComplete}
                config={config}
              />
            ) : /* 5. Admin dashboard */
            viewMode === 'admin' && (isSuperAdminUser || (userData?.role === 'mini_admin' && userData?.approved === true && userData?.adminApproved === true)) ? (
              <ErrorBoundary>
                <AdminDashboard
                  user={user}
                  userData={userData}
                  onLogout={logout}
                  onSwitchToUser={() => changeViewMode('user')}
                  config={config}
                  onUpdateConfig={onUpdateConfig}
                  settings={settings}
                  updateSettings={updateSettings}
                />
              </ErrorBoundary>
            ) : /* 6. User dashboard (all approved users) */
            (
              <UserDashboard
                user={user}
                userData={userData}
                onLogout={logout}
                onSwitchToAdmin={() => changeViewMode('admin')}
                canSwitchToAdmin={canSwitchToAdmin}
                config={config}
                settings={settings}
                updateSettings={updateSettings}
                isPending={false}
              />
            )}
            <InstallAppModal />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;