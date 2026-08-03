import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AppState, Medication, DoseStatus, NavigationTab, FontSize } from './types';
import { loadAppState, saveAppState } from './services/storageService';
import { Header } from './components/common/Header';
import { Navigation } from './components/common/Navigation';
import { SideDrawer } from './components/common/SideDrawer';
import { SplashScreen } from './components/onboarding/SplashScreen';
import { Onboarding } from './components/onboarding/Onboarding';
import { StackedCards } from './components/home/StackedCards';
import { MedicationList } from './components/medications/MedicationList';
import { AddMedicationWizard } from './components/medications/AddMedicationWizard';
import { ReportsView } from './components/reports/ReportsView';
import { InteractionsView } from './components/interactions/InteractionsView';
import { SettingsView } from './components/settings/SettingsView';
import { requestNotificationPermissions, syncMedicationNotifications, addNotificationTapListener } from './services/notificationService';
import { LogOut } from 'lucide-react';

const FONT_SIZE_CLASS: Record<FontSize, string> = {
  small: 'text-sm',
  medium: '',
  large: 'text-lg'
};

const SNOOZE_MS = 5 * 60 * 1000; // "بعداً" reminds again in 5 minutes

export default function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [showAddWizard, setShowAddWizard] = useState(false);
  const [editingMedication, setEditingMedication] = useState<Medication | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  // Set when a snooze reminder (or its notification) wants a specific medication's
  // card pulled to the front of the home stack.
  const [priorityMedId, setPriorityMedId] = useState<string | null>(null);
  const snoozeTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  // Ask for notification permission early — covers both real scheduled dose-time
  // alerts (native, via Capacitor) and the 5-minute "بعداً" reminder fallback (web).
  useEffect(() => {
    requestNotificationPermissions();
  }, []);

  // Bring the user back to the home tab with this medication's card in front —
  // used both by the in-app "later" flow and by tapping the reminder notification.
  const openReminderForMed = useCallback((medId: string) => {
    setState(prev => ({ ...prev, currentTab: 'today' }));
    setPriorityMedId(medId);
  }, []);

  // Tapping an actual scheduled dose-time notification (native) opens the app on
  // that exact medication's card, same as the in-app "نوبت بعدی" row.
  useEffect(() => {
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    (async () => {
      const remove = await addNotificationTapListener((medId) => openReminderForMed(medId));
      if (cancelled) {
        remove?.();
      } else {
        cleanup = remove;
      }
    })();
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [openReminderForMed]);

  // Keep native scheduled notifications in sync with each medication's current
  // dose times whenever the medication list changes (added/edited/deleted/toggled).
  useEffect(() => {
    syncMedicationNotifications(state.medications);
  }, [state.medications]);

  const scheduleSnoozeReminder = useCallback((med: Medication) => {
    if (snoozeTimers.current[med.id]) {
      clearTimeout(snoozeTimers.current[med.id]);
    }
    snoozeTimers.current[med.id] = setTimeout(() => {
      delete snoozeTimers.current[med.id];
      const body = `وقت مصرف ${med.name} فرا رسیده — نوبت بعدی`;
      try {
        if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
          const n = new Notification('یادآور داروتو', { body, tag: `daroto-${med.id}` });
          n.onclick = () => {
            window.focus?.();
            openReminderForMed(med.id);
            n.close();
          };
          return;
        }
      } catch (e) {
        console.warn('Unable to show reminder notification:', e);
      }
      // No notification permission/support — still bring the card back to the front
      // so the user sees it as soon as they're back in the app.
      openReminderForMed(med.id);
    }, SNOOZE_MS);
  }, [openReminderForMed]);

  // Clear any pending snooze timers on unmount
  useEffect(() => {
    return () => {
      Object.values(snoozeTimers.current).forEach(clearTimeout);
    };
  }, []);

  // Keep the latest UI/nav state in a ref so the native back-button
  // listener (registered once) always sees fresh values.
  const backStateRef = useRef({
    isMenuOpen,
    showAddWizard,
    isSettingsOpen,
    showExitConfirm,
    currentTab: state.currentTab
  });
  useEffect(() => {
    backStateRef.current = {
      isMenuOpen,
      showAddWizard,
      isSettingsOpen,
      showExitConfirm,
      currentTab: state.currentTab
    };
  }, [isMenuOpen, showAddWizard, isSettingsOpen, showExitConfirm, state.currentTab]);

  // Sync dark mode class with DOM
  useEffect(() => {
    if (state.isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    saveAppState(state);
  }, [state]);

  // Handlers for state updates
  const handleFinishSplash = () => {
    setState(prev => ({ ...prev, hasSeenSplash: true }));
  };

  const handleFinishOnboarding = () => {
    setState(prev => ({ ...prev, hasSeenOnboarding: true }));
  };

  const handleSelectTab = (tab: NavigationTab) => {
    if (tab === 'add') {
      setShowAddWizard(true);
    } else {
      setState(prev => ({ ...prev, currentTab: tab }));
    }
  };

  const handleToggleDarkMode = () => {
    setState(prev => ({ ...prev, isDarkMode: !prev.isDarkMode }));
  };

  const handleSaveSettings = (data: { userName: string; userAvatarUrl?: string; fontSize: FontSize }) => {
    setState(prev => ({
      ...prev,
      userName: data.userName,
      userAvatarUrl: data.userAvatarUrl,
      fontSize: data.fontSize
    }));
  };

  const handleUpdateDoseStatus = (medId: string, status: DoseStatus) => {
    const med = state.medications.find(m => m.id === medId);
    if (!med) return;

    const newLog = {
      id: 'log_' + Math.random().toString(36).substring(2, 9),
      medId: med.id,
      medName: med.name,
      medForm: med.form,
      medDose: med.dose,
      scheduledTime: med.times[0] || '۰۸:۰۰',
      actualTime: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }),
      status,
      date: new Date().toISOString().split('T')[0],
      familyMemberId: 'me',
      ...(status === 'snoozed' ? { snoozeUntil: new Date(Date.now() + SNOOZE_MS).toISOString() } : {})
    };

    let updatedMeds = state.medications;
    if (status === 'taken' && med.remainingCount > 0) {
      updatedMeds = state.medications.map(m => 
        m.id === medId ? { ...m, remainingCount: m.remainingCount - 1 } : m
      );
    }

    setState(prev => ({
      ...prev,
      medications: updatedMeds,
      doseLogs: [newLog, ...prev.doseLogs]
    }));

    if (status === 'snoozed') {
      scheduleSnoozeReminder(med);
    }
  };

  const handleToggleMedActive = (medId: string) => {
    setState(prev => ({
      ...prev,
      medications: prev.medications.map(m => m.id === medId ? { ...m, isActive: !m.isActive } : m)
    }));
  };

  const handleEditMedication = (med: Medication) => {
    setEditingMedication(med);
    setShowAddWizard(true);
  };

  const handleUpdateMedication = (updatedMed: Medication) => {
    setState(prev => ({
      ...prev,
      medications: prev.medications.map(m => m.id === updatedMed.id ? updatedMed : m)
    }));
  };

  const handleCloseAddWizard = () => {
    setShowAddWizard(false);
    setEditingMedication(null);
  };

  const handleDeleteMedication = (medId: string) => {
    setState(prev => ({
      ...prev,
      medications: prev.medications.filter(m => m.id !== medId)
    }));
  };

  const handleRefillStock = (medId: string, amount: number) => {
    setState(prev => ({
      ...prev,
      medications: prev.medications.map(m => m.id === medId ? { ...m, remainingCount: m.remainingCount + amount, totalCount: Math.max(m.totalCount, m.remainingCount + amount) } : m)
    }));
  };

  const handleAddMedication = (newMed: Medication) => {
    setState(prev => ({
      ...prev,
      medications: [newMed, ...prev.medications],
      currentTab: 'medications'
    }));
  };

  const handleAddMultipleMedications = (newMeds: Medication[]) => {
    setState(prev => ({
      ...prev,
      medications: [...newMeds, ...prev.medications],
      currentTab: 'medications'
    }));
  };

  // Filter medications for the app
  const profileMeds = state.medications;
  const profileLogs = state.doseLogs;

  const activeMedsCount = profileMeds.filter(m => m.isActive).length;
  const takenCount = profileLogs.filter(l => l.status === 'taken').length;
  const totalLogs = profileLogs.length;
  const adherenceRate = totalLogs > 0 ? Math.round((takenCount / totalLogs) * 100) : 98;

  // Today's taken/remaining medication stats (used by the drawer's share action)
  const todayStr = new Date().toISOString().split('T')[0];
  const todayLogs = profileLogs.filter(l => l.date === todayStr);
  const activeMedications = profileMeds.filter(m => m.isActive);
  const takenTodayCount = activeMedications.filter(m => todayLogs.some(l => l.medId === m.id && l.status === 'taken')).length;
  const totalTodayCount = activeMedications.length;
  const remainingTodayCount = Math.max(0, totalTodayCount - takenTodayCount);

  // Hardware back-button handling (Android via Capacitor):
  // - Closes any open overlay (exit dialog, settings, add wizard, menu) first
  // - Otherwise navigates to the home tab from anywhere
  // - Pressing back again while already on the home tab asks for exit confirmation
  const handleBackButton = useCallback(() => {
    const s = backStateRef.current;
    if (s.showExitConfirm) {
      setShowExitConfirm(false);
      return;
    }
    if (s.isSettingsOpen) {
      setIsSettingsOpen(false);
      return;
    }
    if (s.showAddWizard) {
      handleCloseAddWizard();
      return;
    }
    if (s.isMenuOpen) {
      setIsMenuOpen(false);
      return;
    }
    if (s.currentTab !== 'today') {
      setState(prev => ({ ...prev, currentTab: 'today' }));
      return;
    }
    setShowExitConfirm(true);
  }, []);

  useEffect(() => {
    let removeListener: (() => void) | undefined;
    let cancelled = false;

    (async () => {
      try {
        const { App: CapacitorApp } = await import('@capacitor/app');
        const handle = await CapacitorApp.addListener('backButton', () => {
          handleBackButton();
        });
        if (cancelled) {
          handle.remove();
        } else {
          removeListener = () => handle.remove();
        }
      } catch (e) {
        // Not running inside a native Capacitor shell (e.g. plain browser) — safe to ignore.
        console.warn('Capacitor back button listener unavailable:', e);
      }
    })();

    return () => {
      cancelled = true;
      removeListener?.();
    };
  }, [handleBackButton]);

  const handleConfirmExit = async () => {
    try {
      const { App: CapacitorApp } = await import('@capacitor/app');
      CapacitorApp.exitApp();
    } catch (e) {
      // Not on native platform — just close the dialog.
      console.warn('Unable to exit app natively:', e);
      setShowExitConfirm(false);
    }
  };

  // 1. Render Splash Screen if not seen yet
  if (!state.hasSeenSplash) {
    return <SplashScreen onFinish={handleFinishSplash} />;
  }

  // 2. Render Onboarding Slides if not seen yet
  if (!state.hasSeenOnboarding) {
    return <Onboarding onComplete={handleFinishOnboarding} />;
  }

  // 3. Main Application Render
  return (
    <div className={`min-h-screen pb-28 bg-gradient-to-br from-[#E0F2F1] via-[#F0FDF4] to-[#E0F7FA] dark:from-slate-950 dark:via-teal-950/40 dark:to-slate-900 text-[#1A2E35] dark:text-slate-100 relative overflow-x-hidden ${FONT_SIZE_CLASS[state.fontSize]}`}>
      {/* Background Mesh Orbs for Frosted Glass Effect */}
      <div className="fixed top-[-100px] left-[-100px] w-80 h-80 bg-teal-300 dark:bg-teal-600/20 rounded-full mix-blend-multiply dark:mix-blend-lighten filter blur-3xl opacity-40 pointer-events-none z-0" />
      <div className="fixed bottom-[100px] right-[-50px] w-96 h-96 bg-blue-300 dark:bg-blue-600/20 rounded-full mix-blend-multiply dark:mix-blend-lighten filter blur-3xl opacity-40 pointer-events-none z-0" />
      <div className="fixed top-1/3 right-1/4 w-72 h-72 bg-emerald-200 dark:bg-emerald-600/10 rounded-full mix-blend-multiply dark:mix-blend-lighten filter blur-3xl opacity-30 pointer-events-none z-0" />

      {/* Top Header matching Image 1 */}
      <Header
        onOpenMenu={() => setIsMenuOpen(true)}
        medications={profileMeds}
        logs={profileLogs}
        onOpenReminder={openReminderForMed}
      />

      {/* Side Drawer Menu matching Image 3 */}
      <SideDrawer
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        currentTab={state.currentTab}
        onSelectTab={handleSelectTab}
        isDarkMode={state.isDarkMode}
        onToggleDarkMode={handleToggleDarkMode}
        onOpenSettings={() => setIsSettingsOpen(true)}
        userName={state.userName}
        userAvatarUrl={state.userAvatarUrl}
        onChangeAvatar={(dataUrl) => setState(prev => ({ ...prev, userAvatarUrl: dataUrl }))}
        activeMedsCount={activeMedsCount}
        adherenceRate={adherenceRate}
        takenTodayCount={takenTodayCount}
        remainingTodayCount={remainingTodayCount}
        totalTodayCount={totalTodayCount}
      />

      {/* Main View Container */}
      <main className="container max-w-3xl mx-auto px-3 sm:px-6 pt-4 relative z-10">
        {state.currentTab === 'today' && (
          <StackedCards
            medications={profileMeds.filter(m => m.isActive)}
            logs={profileLogs}
            onUpdateStatus={handleUpdateDoseStatus}
            priorityMedId={priorityMedId}
            onConsumePriority={() => setPriorityMedId(null)}
            showGestureTutorial={!state.hasSeenCardGestureTutorial}
            onDismissGestureTutorial={() => setState(prev => ({ ...prev, hasSeenCardGestureTutorial: true }))}
          />
        )}

        {state.currentTab === 'medications' && (
          <MedicationList
            medications={profileMeds}
            onToggleActive={handleToggleMedActive}
            onDeleteMedication={handleDeleteMedication}
            onEditMedication={handleEditMedication}
            onRefillStock={handleRefillStock}
            onOpenAddWizard={() => setShowAddWizard(true)}
          />
        )}

        {state.currentTab === 'reports' && (
          <ReportsView
            medications={profileMeds}
            logs={profileLogs}
          />
        )}

        {state.currentTab === 'interactions' && (
          <InteractionsView
            showDisclaimerPopup={!state.hasSeenInteractionsDisclaimer}
            onDismissDisclaimerPopup={() => setState(prev => ({ ...prev, hasSeenInteractionsDisclaimer: true }))}
          />
        )}

      </main>

      {/* Bottom Floating Navigation matching Image 2 */}
      <Navigation
        currentTab={state.currentTab}
        onSelectTab={handleSelectTab}
      />

      {/* Quick Add Wizard Modal */}
      {showAddWizard && (
        <AddMedicationWizard
          onAddMedication={handleAddMedication}
          onUpdateMedication={handleUpdateMedication}
          editMedication={editingMedication ?? undefined}
          onClose={handleCloseAddWizard}
        />
      )}

      {/* Settings Modal */}
      {isSettingsOpen && (
        <SettingsView
          onClose={() => setIsSettingsOpen(false)}
          userName={state.userName}
          userAvatarUrl={state.userAvatarUrl}
          fontSize={state.fontSize}
          onSave={handleSaveSettings}
        />
      )}

      {/* Exit Confirmation Modal (triggered by the hardware back button on the home tab) */}
      {showExitConfirm && (
        <div className="fixed inset-0 z-[60] bg-slate-900/50 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-slate-900 rounded-[32px] shadow-2xl w-full max-w-xs p-6 text-center border border-white/60 dark:border-slate-800">
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-500 flex items-center justify-center">
              <LogOut className="w-7 h-7" />
            </div>
            <h3 className="font-black text-slate-800 dark:text-white text-lg mb-2">
              خروج از داروتو
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
              آیا می‌خواهید از برنامه خارج شوید؟
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowExitConfirm(false)}
                className="flex-1 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
              >
                خیر
              </button>
              <button
                onClick={handleConfirmExit}
                className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-rose-500 to-rose-600 text-white font-black shadow-lg shadow-rose-500/30 hover:scale-[1.02] active:scale-95 transition-all"
              >
                بله
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
