import React, { useState } from 'react';
import { UserPreferences } from '../types';
import { useAuth } from '../context/AuthContext';

interface SettingsScreenProps {
  preferences: UserPreferences;
  onUpdatePreferences: (prefs: UserPreferences) => void;
  onResetSampleData: () => void;
  onClearAllData: () => void;
  onOpenOnboarding: () => void;
  onOpenAuthModal?: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  preferences,
  onUpdatePreferences,
  onResetSampleData,
  onClearAllData,
  onOpenOnboarding,
  onOpenAuthModal,
}) => {
  const { user, isConfigured, supabaseUrl, updateConfig, clearConfig } = useAuth();
  const [name, setName] = useState(preferences.name);
  const [role, setRole] = useState(preferences.role);
  const [bufferMinutes, setBufferMinutes] = useState(preferences.dailyBufferMinutes || 30);
  const [quietHours, setQuietHours] = useState(preferences.quietHours || '10:00 PM - 07:30 AM');
  const [fallbackStrategy, setFallbackStrategy] = useState(preferences.fallbackStrategy);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Supabase connection form state
  const [inputUrl, setInputUrl] = useState(
    supabaseUrl || (typeof window !== 'undefined' ? localStorage.getItem('lifebalance_supabase_url') || '' : '')
  );
  const [inputAnonKey, setInputAnonKey] = useState(
    typeof window !== 'undefined' ? localStorage.getItem('lifebalance_supabase_anon_key') || '' : ''
  );
  const [showConfigForm, setShowConfigForm] = useState(!isConfigured);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdatePreferences({
      ...preferences,
      name,
      role,
      dailyBufferMinutes: bufferMinutes,
      quietHours,
      fallbackStrategy,
    });
    triggerToast('Settings saved successfully.');
  };

  const handleSaveSupabaseConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputUrl.trim() || !inputAnonKey.trim()) {
      triggerToast('Please provide both Project URL and Publishable Key.');
      return;
    }
    if (!inputUrl.startsWith('https://')) {
      triggerToast('Supabase Project URL must start with https://');
      return;
    }
    updateConfig(inputUrl.trim(), inputAnonKey.trim());
  };

  return (
    <div className="flex flex-col w-full max-w-4xl mx-auto pb-16">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 bg-[#17213b] text-white rounded-2xl shadow-xl flex items-center gap-2.5 animate-in fade-in slide-in-from-bottom-2 text-sm font-semibold">
          <span className="material-symbols-outlined text-[#beead3] text-[20px]">check_circle</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs font-extrabold text-[#0040aa] uppercase tracking-wider bg-[#dbe1ff]/60 px-3 py-1 rounded-full">
            Preferences & Controls
          </span>
          <span className="text-xs font-semibold text-[#56627a]">Student Flow Privacy</span>
        </div>
        <h1 className="text-3xl font-extrabold text-[#17213b] tracking-tight">
          LifeBalance Settings
        </h1>
        <p className="text-sm sm:text-base text-[#56627a] mt-1">
          Customize your non-punitive scheduling preferences, Supabase cloud project, and private data.
        </p>
      </div>

      {/* Supabase Connection & Auth Status Banner */}
      <div className="mb-6 bg-white rounded-[26px] p-6 sm:p-8 shadow-sm border border-[#ccd5e8]/50">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#ecedf4]">
          <div className="flex items-center gap-3">
            <div className={`w-11 h-11 rounded-2xl flex items-center justify-center font-bold ${
              isConfigured ? 'bg-[#beead3] text-[#3e6654]' : 'bg-[#ffe089] text-[#241a00]'
            }`}>
              <span className="material-symbols-outlined text-[24px]">
                {isConfigured ? 'cloud_done' : 'cloud_off'}
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-bold text-lg text-[#17213b]">Supabase Cloud Project</h2>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${
                  isConfigured ? 'bg-[#beead3] text-[#436b58]' : 'bg-[#ffe2dd] text-[#a52b21]'
                }`}>
                  {isConfigured ? 'Connected' : 'Not Connected'}
                </span>
              </div>
              <p className="text-xs text-[#56627a] mt-0.5">
                {isConfigured
                  ? (user ? `Signed in as ${user.email} (RLS Protected)` : 'Connected to project • Ready for passwordless magic link sign-in')
                  : 'Enter your Project URL and Publishable Anon Key below to link your backend'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isConfigured && onOpenAuthModal && (
              <button
                type="button"
                onClick={onOpenAuthModal}
                className="px-4 py-2 rounded-full bg-[#1557d5] hover:bg-[#0b3e9e] text-white font-bold text-xs shadow-sm transition-all"
              >
                {user ? 'Account Session' : 'Sign In with Magic Link'}
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowConfigForm(!showConfigForm)}
              className="px-3.5 py-2 rounded-full bg-[#f2f3fa] hover:bg-[#e7e8ef] text-[#17213b] font-bold text-xs transition-all"
            >
              {showConfigForm ? 'Hide Setup' : 'Configure Credentials'}
            </button>
          </div>
        </div>

        {/* Configuration details / Input Form */}
        {showConfigForm && (
          <form onSubmit={handleSaveSupabaseConfig} className="mt-5 space-y-4">
            <div className="p-3.5 rounded-2xl bg-[#f8f9ff] border border-[#ccd5e8]/50 text-xs text-[#56627a] space-y-1.5">
              <p className="font-bold text-[#17213b] flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px] text-[#1557d5]">help</span>
                Where to find these in your Supabase Dashboard:
              </p>
              <p>
                1. Go to your <strong>Supabase Dashboard</strong> &rarr; Select your Project.
              </p>
              <p>
                2. Navigate to <strong>Project Settings</strong> &rarr; <strong>API</strong>.
              </p>
              <p>
                3. Copy your <strong>Project URL</strong> and your public <strong>anon / publishable key</strong>.
              </p>
              <p className="text-[#a52b21] font-semibold">
                &bull; Never input or expose your <code>service_role</code> secret key. LifeBalance uses strictly the public publishable anon key with Row Level Security enabled.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="text-xs font-extrabold text-[#17213b] uppercase tracking-wider block mb-1">
                  Supabase Project URL (e.g., https://xyzcompany.supabase.co)
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://your-project-id.supabase.co"
                  value={inputUrl}
                  onChange={(e) => setInputUrl(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#ccd5e8] text-sm text-[#17213b] font-mono focus:outline-none focus:ring-2 focus:ring-[#1557d5]"
                />
              </div>

              <div>
                <label className="text-xs font-extrabold text-[#17213b] uppercase tracking-wider block mb-1">
                  Supabase Publishable (anon) Key
                </label>
                <input
                  type="text"
                  required
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  value={inputAnonKey}
                  onChange={(e) => setInputAnonKey(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#ccd5e8] text-sm text-[#17213b] font-mono focus:outline-none focus:ring-2 focus:ring-[#1557d5]"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              {isConfigured ? (
                <button
                  type="button"
                  onClick={clearConfig}
                  className="text-xs font-bold text-[#a52b21] hover:underline"
                >
                  Disconnect / Clear credentials
                </button>
              ) : <div />}

              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-[#1557d5] hover:bg-[#0b3e9e] text-white font-bold text-xs sm:text-sm shadow-md transition-all"
              >
                Save Supabase Connection
              </button>
            </div>
          </form>
        )}
      </div>


      <form onSubmit={handleSave} className="space-y-6">
        {/* Profile Card */}
        <div className="bg-white rounded-[26px] p-6 sm:p-8 shadow-sm border border-[#ccd5e8]/50">
          <div className="flex items-center justify-between mb-5 pb-4 border-b border-[#ecedf4]">
            <div className="flex items-center gap-3">
              <img
                alt="Profile Avatar"
                className="w-12 h-12 rounded-full object-cover ring-2 ring-[#1557d5]/20"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBI0q2BH9z6GNJ4fewQtaCNf5neIgJDamALDVevCBPnt7NiItVlzv8D1VC-NC0dRSA7qa03ga51vpKpg3gGuv4XeUlacpES4kVrGYI7zbYhpaMU6M21o3iz7dqKeqj9AHS9lFLBnVLiPlyIDpkFX2cG2IU-AWFvXnbsF2aJhItA-WhUr5mskemw1wttLjrE4V0_6Q_dXnCi-zv9Ii6yKxFfGDn5tL6cUf5N6KQAA6z1Ce8SD8vdWPq2uw"
              />
              <div>
                <h2 className="font-bold text-lg text-[#17213b]">Student Profile</h2>
                <p className="text-xs text-[#56627a]">Personal context for balanced recommendations</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenOnboarding}
              className="px-3.5 py-1.5 rounded-full bg-[#f2f3fa] hover:bg-[#dbe1ff] text-[#0040aa] text-xs font-bold transition-all"
            >
              Reopen Onboarding Wizard
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-extrabold text-[#17213b] uppercase tracking-wider block mb-1">
                Display Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#ccd5e8] text-sm text-[#17213b] focus:outline-none focus:ring-2 focus:ring-[#1557d5]"
              />
            </div>
            <div>
              <label className="text-xs font-extrabold text-[#17213b] uppercase tracking-wider block mb-1">
                Academic Program / Role
              </label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#ccd5e8] text-sm text-[#17213b] focus:outline-none focus:ring-2 focus:ring-[#1557d5]"
              />
            </div>
          </div>
        </div>

        {/* Adaptive Scheduling Rules */}
        <div className="bg-white rounded-[26px] p-6 sm:p-8 shadow-sm border border-[#ccd5e8]/50">
          <h2 className="font-bold text-lg text-[#17213b] mb-1">Compassionate Pacing Preferences</h2>
          <p className="text-xs text-[#56627a] mb-5">
            Configure how LifeBalance responds when daily energy fluctuates or commitments overflow.
          </p>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-extrabold text-[#17213b] uppercase tracking-wider block mb-1.5">
                Default Missed Task Behavior
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div
                  onClick={() => setFallbackStrategy('easier')}
                  className={`p-3.5 rounded-2xl cursor-pointer border transition-all ${
                    fallbackStrategy === 'easier'
                      ? 'border-[#1557d5] bg-[#dbe1ff]/30 ring-1 ring-[#1557d5]'
                      : 'border-[#ccd5e8] bg-[#f8f9ff]'
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold text-xs text-[#17213b]">
                    <span className="material-symbols-outlined text-[#1557d5] text-[18px]">
                      auto_fix_high
                    </span>
                    <span>Make It Easier (Recommended)</span>
                  </div>
                  <p className="text-xs text-[#56627a] mt-1 leading-snug">
                    Downscales scope (e.g. 50m workout → 15m stroll) to maintain guilt-free momentum.
                  </p>
                </div>

                <div
                  onClick={() => setFallbackStrategy('reschedule')}
                  className={`p-3.5 rounded-2xl cursor-pointer border transition-all ${
                    fallbackStrategy === 'reschedule'
                      ? 'border-[#1557d5] bg-[#dbe1ff]/30 ring-1 ring-[#1557d5]'
                      : 'border-[#ccd5e8] bg-[#f8f9ff]'
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold text-xs text-[#17213b]">
                    <span className="material-symbols-outlined text-[#3e6654] text-[18px]">update</span>
                    <span>Next Available Window</span>
                  </div>
                  <p className="text-xs text-[#56627a] mt-1 leading-snug">
                    Gently shifts block forward to the next open calm window without streak reset.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="text-xs font-extrabold text-[#17213b] uppercase tracking-wider block mb-1">
                  Guaranteed Buffer Time Between Focus Blocks
                </label>
                <select
                  value={bufferMinutes}
                  onChange={(e) => setBufferMinutes(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#ccd5e8] text-sm text-[#17213b] bg-white focus:outline-none focus:ring-2 focus:ring-[#1557d5]"
                >
                  <option value={15}>15 minutes (Quick breath)</option>
                  <option value={30}>30 minutes (Standard restorative buffer)</option>
                  <option value={45}>45 minutes (Deep decompressed pacing)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-extrabold text-[#17213b] uppercase tracking-wider block mb-1">
                  Protected Quiet / Sleep Hours
                </label>
                <input
                  type="text"
                  value={quietHours}
                  onChange={(e) => setQuietHours(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#ccd5e8] text-sm text-[#17213b] focus:outline-none focus:ring-2 focus:ring-[#1557d5]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Save button */}
        <div className="flex justify-end">
          <button
            type="submit"
            className="px-6 py-2.5 rounded-full bg-[#1557d5] hover:bg-[#0b3e9e] text-white font-bold text-sm shadow-md hover:shadow-lg transition-all"
          >
            Save Preferences
          </button>
        </div>
      </form>

      {/* Privacy, Data Control & Account Deletion */}
      <div className="mt-8 bg-white rounded-[26px] p-6 sm:p-8 shadow-sm border border-[#ccd5e8]/50">
        <div className="flex items-center gap-2 mb-2 text-[#a52b21]">
          <span className="material-symbols-outlined text-[20px]">security</span>
          <h2 className="font-bold text-lg text-[#17213b]">Privacy & Local Data Controls</h2>
        </div>
        <p className="text-xs sm:text-sm text-[#56627a] mb-5 leading-relaxed">
          LifeBalance operates with strict student-first privacy standards. No medical claims are made,
          no private course materials are harvested, and your schedule is preserved locally on your
          device.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#ecedf4]">
          <button
            type="button"
            onClick={() => {
              onResetSampleData();
              triggerToast('Reset to original sample schedule matching classroom demo.');
            }}
            className="px-4 py-2 rounded-xl bg-[#f2f3fa] hover:bg-[#e7e8ef] text-[#17213b] text-xs font-bold transition-all flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[16px]">restart_alt</span>
            <span>Reset Demo Data</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const dataStr = localStorage.getItem('lifebalance_data') || '{}';
              const blob = new Blob([dataStr], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'lifebalance-backup.json';
              a.click();
              URL.revokeObjectURL(url);
              triggerToast('Schedule data exported successfully.');
            }}
            className="px-4 py-2 rounded-xl bg-[#f2f3fa] hover:bg-[#e7e8ef] text-[#17213b] text-xs font-bold transition-all flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[16px]">download</span>
            <span>Export All JSON Data</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (window.confirm('Clear all schedule data and start fresh?')) {
                onClearAllData();
                triggerToast('All data cleared.');
              }
            }}
            className="px-4 py-2 rounded-xl bg-[#ffdad6]/40 hover:bg-[#ffdad6] text-[#a52b21] text-xs font-bold transition-all flex items-center gap-1.5 ml-auto"
          >
            <span className="material-symbols-outlined text-[16px]">delete_forever</span>
            <span>Clear Local Data</span>
          </button>
        </div>
      </div>
    </div>
  );
};
