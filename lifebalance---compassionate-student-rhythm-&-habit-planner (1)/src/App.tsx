import React, { useState, useEffect } from 'react';
import { ActiveScreen, CommitmentItem, TodayTask, UserPreferences } from './types';
import {
  INITIAL_TODAY_TASKS,
  INITIAL_USER_PREFERENCES,
  INITIAL_WEEK_EVENTS,
} from './data/initialData';
import { Header } from './components/Header';
import { TodayScreen } from './components/TodayScreen';
import { WeekScreen } from './components/WeekScreen';
import { ReviewScreen } from './components/ReviewScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { OnboardingModal } from './components/OnboardingModal';
import { NewCommitmentModal } from './components/NewCommitmentModal';
import { AuthModal } from './components/AuthModal';
import { Footer } from './components/Footer';
import { AuthProvider, useAuth } from './context/AuthContext';
import { insertCommitmentToSupabase, fetchUserCommitments } from './lib/commitmentsService';

const STORAGE_KEY = 'lifebalance_app_state_v1';

function AppContent() {
  const { user, isConfigured } = useAuth();
  const [activeScreen, setActiveScreen] = useState<ActiveScreen>('today');
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [isNewCommitmentOpen, setIsNewCommitmentOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [globalToast, setGlobalToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setGlobalToast({ message, type });
    setTimeout(() => {
      setGlobalToast((curr) => (curr?.message === message ? null : curr));
    }, 4500);
  };

  // Initialize state with localStorage fallback
  const [tasks, setTasks] = useState<TodayTask[]>(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_tasks`);
      return saved ? JSON.parse(saved) : INITIAL_TODAY_TASKS;
    } catch {
      return INITIAL_TODAY_TASKS;
    }
  });

  const [weekEvents, setWeekEvents] = useState<CommitmentItem[]>(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_events`);
      return saved ? JSON.parse(saved) : INITIAL_WEEK_EVENTS;
    } catch {
      return INITIAL_WEEK_EVENTS;
    }
  });

  const [preferences, setPreferences] = useState<UserPreferences>(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_prefs`);
      return saved ? JSON.parse(saved) : INITIAL_USER_PREFERENCES;
    } catch {
      return INITIAL_USER_PREFERENCES;
    }
  });

  // When a Supabase user signs in, load their persisted commitments from public.commitments
  useEffect(() => {
    if (!user) return;

    let isMounted = true;
    fetchUserCommitments(user).then(({ data, error }) => {
      if (!isMounted) return;
      if (error) {
        console.error('Error fetching Supabase commitments:', error);
        showToast(`Supabase load warning: ${error.message}`, 'error');
      } else if (data && data.length > 0) {
        // Merge Supabase commitments with fixed academic classes from initial sample data
        setWeekEvents((prev) => {
          const cloudIds = new Set(data.map((c) => c.id));
          const existingFixed = prev.filter((item) => item.isFixed && !cloudIds.has(item.id));
          return [...existingFixed, ...data];
        });
      }
    });

    return () => {
      isMounted = false;
    };
  }, [user]);

  // Save changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(`${STORAGE_KEY}_tasks`, JSON.stringify(tasks));
      localStorage.setItem(`${STORAGE_KEY}_events`, JSON.stringify(weekEvents));
      localStorage.setItem(`${STORAGE_KEY}_prefs`, JSON.stringify(preferences));
    } catch (e) {
      console.error('Failed to sync to local storage', e);
    }
  }, [tasks, weekEvents, preferences]);

  // Today Task Handlers
  const handleToggleTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          const nextCompleted = !t.isCompleted;
          return {
            ...t,
            isCompleted: nextCompleted,
            restoredLabel: nextCompleted ? 'Restored' : undefined,
          };
        }
        return t;
      })
    );
  };

  const handleApplyEasierTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          return {
            ...t,
            title: 'Data Structures: 25m Focused Debug Session',
            categoryBadge: 'Gentle Focus • 25m',
            isEasierApplied: true,
          };
        }
        return t;
      })
    );
  };

  const handleSwapTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          const isSwapped = !t.isSwapped;
          return {
            ...t,
            title: isSwapped
              ? 'Campus Nature Walk & Breathwork (15m)'
              : t.originalTitle,
            categoryBadge: isSwapped ? 'Restorative swap • 15m' : 'Movement / Fitness • 60m',
            isSwapped,
          };
        }
        return t;
      })
    );
  };

  const handleRescheduleTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          return {
            ...t,
            time: '02:00 PM • Shifted 30m',
          };
        }
        return t;
      })
    );
  };

  // Week Event Handlers
  const handleUpdateEvent = (updated: CommitmentItem) => {
    setWeekEvents((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
  };

  const handleDeleteEvent = (eventId: string) => {
    setWeekEvents((prev) => prev.filter((e) => e.id !== eventId));
  };

  /**
   * Add to Schedule save handler:
   * 1. If user is signed in to Supabase, inserts row into public.commitments.
   * 2. Checks/satisfies public.users foreign key.
   * 3. Displays any Supabase error clearly instead of silently falling back.
   * 4. Updates reactive state across Week and Today flows.
   */
  const handleAddCommitment = async (
    item: CommitmentItem
  ): Promise<{ success: boolean; error?: string }> => {
    let finalizedItem = item;

    if (user) {
      const { data, error } = await insertCommitmentToSupabase(item, user);
      if (error) {
        showToast(error.message, 'error');
        return { success: false, error: error.message };
      }

      // Use the actual database-generated UUID if returned
      if (data?.id) {
        finalizedItem = { ...item, id: data.id };
      }
      showToast(`Saved "${item.title}" to Supabase public.commitments.`, 'success');
    } else {
      showToast(`Added "${item.title}" (Guest local session). Sign in to sync to cloud.`, 'info');
    }

    // Update local week events state
    setWeekEvents((prev) => [...prev, finalizedItem]);

    // If added to Wednesday (today), add to Today's flow as well
    if (finalizedItem.day === 'Wed') {
      const newTask: TodayTask = {
        id: `today-${finalizedItem.id}`,
        title: finalizedItem.title,
        originalTitle: finalizedItem.title,
        category: finalizedItem.category,
        categoryBadge: `${finalizedItem.category.toUpperCase()} • ${finalizedItem.durationMinutes}m`,
        time: finalizedItem.time,
        durationMinutes: finalizedItem.durationMinutes,
        isCompleted: false,
        location: finalizedItem.location,
      };
      setTasks((prev) => [...prev, newTask]);
    }

    return { success: true };
  };

  // Reset & Clear
  const handleResetSampleData = () => {
    setTasks(INITIAL_TODAY_TASKS);
    setWeekEvents(INITIAL_WEEK_EVENTS);
    setPreferences(INITIAL_USER_PREFERENCES);
    localStorage.removeItem(`${STORAGE_KEY}_tasks`);
    localStorage.removeItem(`${STORAGE_KEY}_events`);
    localStorage.removeItem(`${STORAGE_KEY}_prefs`);
  };

  const handleClearAllData = () => {
    setTasks([]);
    setWeekEvents([]);
    localStorage.clear();
  };

  return (
    <div className="min-h-screen bg-[#f8f9ff] text-[#17213b] flex flex-col font-sans">
      {/* Global Header */}
      <Header
        activeScreen={activeScreen}
        onNavigate={(screen) => {
          setActiveScreen(screen);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenNewCommitment={() => setIsNewCommitmentOpen(true)}
        onOpenOnboarding={() => setIsOnboardingOpen(true)}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="w-full pt-[88px] flex-1">
        <div className="max-w-[1140px] mx-auto px-4 sm:px-6">
          {activeScreen === 'today' && (
            <TodayScreen
              tasks={tasks}
              onToggleTask={handleToggleTask}
              onApplyEasierTask={handleApplyEasierTask}
              onSwapTask={handleSwapTask}
              onRescheduleTask={handleRescheduleTask}
              onOpenNewCommitment={() => setIsNewCommitmentOpen(true)}
              onNavigateToWeek={() => {
                setActiveScreen('week');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {activeScreen === 'week' && (
            <WeekScreen
              events={weekEvents}
              onUpdateEvent={handleUpdateEvent}
              onDeleteEvent={handleDeleteEvent}
              onOpenNewCommitment={() => setIsNewCommitmentOpen(true)}
            />
          )}

          {activeScreen === 'review' && (
            <ReviewScreen
              onNavigateToWeek={() => {
                setActiveScreen('week');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {activeScreen === 'settings' && (
            <SettingsScreen
              preferences={preferences}
              onUpdatePreferences={setPreferences}
              onResetSampleData={handleResetSampleData}
              onClearAllData={handleClearAllData}
              onOpenOnboarding={() => setIsOnboardingOpen(true)}
              onOpenAuthModal={() => setIsAuthModalOpen(true)}
            />
          )}
        </div>
      </main>

      {/* Modals */}
      <OnboardingModal
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
        preferences={preferences}
        onSavePreferences={setPreferences}
      />

      <NewCommitmentModal
        isOpen={isNewCommitmentOpen}
        onClose={() => setIsNewCommitmentOpen(false)}
        onAddCommitment={handleAddCommitment}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onOpenSettings={() => {
          setIsAuthModalOpen(false);
          setActiveScreen('settings');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Global Toast Notification */}
      {globalToast && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 animate-in fade-in slide-in-from-bottom-2 text-xs sm:text-sm font-semibold max-w-md ${
            globalToast.type === 'error'
              ? 'bg-[#a52b21] text-white'
              : globalToast.type === 'success'
              ? 'bg-[#17213b] text-white border border-[#beead3]/30'
              : 'bg-[#17213b] text-white'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">
            {globalToast.type === 'error'
              ? 'error'
              : globalToast.type === 'success'
              ? 'check_circle'
              : 'info'}
          </span>
          <span className="leading-snug">{globalToast.message}</span>
        </div>
      )}

      {/* Footer */}
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

