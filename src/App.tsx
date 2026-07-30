import React, { useState, useEffect } from 'react';
import { AppState, Medication, DoseStatus, NavigationTab } from './types';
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

export default function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [showAddWizard, setShowAddWizard] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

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

  const handleToggleElderlyMode = () => {
    setState(prev => ({ ...prev, isElderlyMode: !prev.isElderlyMode }));
  };

  const handleToggleDarkMode = () => {
    setState(prev => ({ ...prev, isDarkMode: !prev.isDarkMode }));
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
      familyMemberId: 'me'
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
  };

  const handleResetTodayLogs = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    setState(prev => ({
      ...prev,
      doseLogs: prev.doseLogs.filter(l => l.date !== todayStr)
    }));
  };

  const handleToggleMedActive = (medId: string) => {
    setState(prev => ({
      ...prev,
      medications: prev.medications.map(m => m.id === medId ? { ...m, isActive: !m.isActive } : m)
    }));
  };

  const handleDeleteMedication = (medId: string) => {
    if (confirm('آیا از حذف این دارو اطمینان دارید؟')) {
      setState(prev => ({
        ...prev,
        medications: prev.medications.filter(m => m.id !== medId)
      }));
    }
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
    <div className={`min-h-screen pb-28 bg-gradient-to-br from-[#E0F2F1] via-[#F0FDF4] to-[#E0F7FA] dark:from-slate-950 dark:via-teal-950/40 dark:to-slate-900 text-[#1A2E35] dark:text-slate-100 relative overflow-x-hidden ${state.isElderlyMode ? 'text-lg font-bold' : ''}`}>
      {/* Background Mesh Orbs for Frosted Glass Effect */}
      <div className="fixed top-[-100px] left-[-100px] w-80 h-80 bg-teal-300 dark:bg-teal-600/20 rounded-full mix-blend-multiply dark:mix-blend-lighten filter blur-3xl opacity-40 pointer-events-none z-0" />
      <div className="fixed bottom-[100px] right-[-50px] w-96 h-96 bg-blue-300 dark:bg-blue-600/20 rounded-full mix-blend-multiply dark:mix-blend-lighten filter blur-3xl opacity-40 pointer-events-none z-0" />
      <div className="fixed top-1/3 right-1/4 w-72 h-72 bg-emerald-200 dark:bg-emerald-600/10 rounded-full mix-blend-multiply dark:mix-blend-lighten filter blur-3xl opacity-30 pointer-events-none z-0" />

      {/* Top Header matching Image 1 */}
      <Header
        onOpenMenu={() => setIsMenuOpen(true)}
        isElderlyMode={state.isElderlyMode}
      />

      {/* Side Drawer Menu matching Image 3 */}
      <SideDrawer
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        currentTab={state.currentTab}
        onSelectTab={handleSelectTab}
        isDarkMode={state.isDarkMode}
        onToggleDarkMode={handleToggleDarkMode}
        isElderlyMode={state.isElderlyMode}
        onToggleElderlyMode={handleToggleElderlyMode}
        userName="کاربر داروتو"
        activeMedsCount={activeMedsCount}
        adherenceRate={adherenceRate}
      />

      {/* Main View Container */}
      <main className="container max-w-3xl mx-auto px-3 sm:px-6 pt-4 relative z-10">
        {state.currentTab === 'today' && (
          <StackedCards
            medications={profileMeds.filter(m => m.isActive)}
            logs={profileLogs}
            onUpdateStatus={handleUpdateDoseStatus}
            onResetTodayLogs={handleResetTodayLogs}
            isElderlyMode={state.isElderlyMode}
          />
        )}

        {state.currentTab === 'medications' && (
          <MedicationList
            medications={profileMeds}
            onToggleActive={handleToggleMedActive}
            onDeleteMedication={handleDeleteMedication}
            onRefillStock={handleRefillStock}
            onOpenAddWizard={() => setShowAddWizard(true)}
            isElderlyMode={state.isElderlyMode}
          />
        )}

        {state.currentTab === 'reports' && (
          <ReportsView
            medications={profileMeds}
            logs={profileLogs}
            isElderlyMode={state.isElderlyMode}
          />
        )}

      </main>

      {/* Bottom Floating Navigation matching Image 2 */}
      <Navigation
        currentTab={state.currentTab}
        onSelectTab={handleSelectTab}
        isElderlyMode={state.isElderlyMode}
      />

      {/* Quick Add Wizard Modal */}
      {showAddWizard && (
        <AddMedicationWizard
          onAddMedication={handleAddMedication}
          onClose={() => setShowAddWizard(false)}
          isElderlyMode={state.isElderlyMode}
        />
      )}
    </div>
  );
}
