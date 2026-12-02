import React, { useState } from 'react';
import { UserPreferences } from '../types';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  preferences: UserPreferences;
  onSavePreferences: (prefs: UserPreferences) => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onClose,
  preferences,
  onSavePreferences,
}) => {
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    preferences.selectedCategories || ['study', 'movement', 'rest', 'mental']
  );
  const [peakHour, setPeakHour] = useState<'Morning' | 'Afternoon' | 'Evening'>(
    preferences.peakFocusHour || 'Morning'
  );
  const [fallback, setFallback] = useState<'easier' | 'reschedule'>(
    preferences.fallbackStrategy || 'easier'
  );

  if (!isOpen) return null;

  const toggleCategory = (id: string) => {
    if (selectedCategories.includes(id)) {
      setSelectedCategories(selectedCategories.filter((c) => c !== id));
    } else {
      setSelectedCategories([...selectedCategories, id]);
    }
  };

  const handleContinue = () => {
    onSavePreferences({
      ...preferences,
      selectedCategories,
      peakFocusHour: peakHour,
      fallbackStrategy: fallback,
    });
    onClose();
  };

  const categories = [
    {
      id: 'study',
      colorBar: 'bg-[#0040aa]',
      icon: 'auto_stories',
      iconBg: 'bg-[#0040aa]/10 text-[#0040aa]',
      title: 'Focused Study & Projects',
      desc: 'Deep work without late-night cramming',
    },
    {
      id: 'movement',
      colorBar: 'bg-[#3e6654]',
      icon: 'directions_walk',
      iconBg: 'bg-[#beead3] text-[#436b58]',
      title: 'Gentle Movement & Exercise',
      desc: 'Campus walks, gym, or yoga 3x/week',
    },
    {
      id: 'meals',
      colorBar: 'bg-[#f47a6d]',
      icon: 'restaurant',
      iconBg: 'bg-[#ffe2dd] text-[#a52b21]',
      title: 'Regular Meals & Cooking',
      desc: 'Consistent lunch breaks & meal prep',
    },
    {
      id: 'mental',
      colorBar: 'bg-[#cba732]',
      icon: 'spa',
      iconBg: 'bg-[#ffe089] text-[#241a00]',
      title: 'Mental Rest & Downtime',
      desc: 'Guilt-free relaxation, reading & unplugging',
    },
    {
      id: 'social',
      colorBar: 'bg-[#b9ddff]',
      icon: 'groups',
      iconBg: 'bg-[#ecedf4] text-[#434654]',
      title: 'Social & Extracurriculars',
      desc: 'Clubs, friends & campus events',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto">
      <div className="w-full max-w-md my-8 bg-white rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        {/* Glow circles */}
        <div className="absolute -top-16 -right-16 w-48 h-48 bg-[#dbe1ff]/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-[#beead3]/40 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <header className="flex items-center justify-between pb-5 relative z-10 border-b border-[#ecedf4]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#0040aa] to-[#1557d5] flex items-center justify-center shadow-md">
              <svg
                className="w-5 h-5 text-white"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.5"
                viewBox="0 0 24 24"
              >
                <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z" />
                <path d="M7 12c1.5-2 3.5-3 5-3s3.5 1 5 3" />
                <path d="M7 12c1.5 2 3.5 3 5 3s3.5-1 5-3" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-[#17213b] tracking-tight leading-none text-base sm:text-lg">
                LifeBalance
              </span>
              <span className="text-[10px] font-extrabold text-[#56627a] tracking-wider uppercase mt-0.5">
                Student Flow
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-xs font-bold text-[#56627a] hover:text-[#0040aa] transition-colors px-3 py-1.5 rounded-full hover:bg-[#f2f3fa]"
            type="button"
          >
            Save & exit
          </button>
        </header>

        {/* Progress indicator */}
        <div className="py-3 relative z-10">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-extrabold text-[#0040aa] uppercase tracking-wider">
              Step 3 of 5
            </span>
            <span className="text-xs font-bold text-[#56627a]">Priorities & Habits</span>
          </div>
          <div className="w-full bg-[#ecedf4] h-1.5 rounded-full overflow-hidden flex">
            <div className="bg-[#0040aa] h-full w-3/5 rounded-full transition-all duration-500" />
          </div>
        </div>

        {/* Main Title & Description */}
        <div className="mt-2 mb-5 relative z-10">
          <h1 className="text-xl sm:text-2xl font-bold text-[#17213b] tracking-tight leading-snug">
            What areas do you want to make space for this term?
          </h1>
          <p className="text-xs sm:text-sm text-[#56627a] mt-1 leading-relaxed">
            LifeBalance schedules around your real classes and energy patterns—not arbitrary hustle metrics.
          </p>
        </div>

        {/* Category List */}
        <div className="space-y-2 relative z-10 max-h-[300px] overflow-y-auto pr-1">
          {categories.map((cat) => {
            const isSelected = selectedCategories.includes(cat.id);
            return (
              <div
                key={cat.id}
                onClick={() => toggleCategory(cat.id)}
                className={`group cursor-pointer p-3 rounded-2xl transition-all duration-200 flex items-center justify-between shadow-sm relative overflow-hidden ${
                  isSelected
                    ? 'bg-[#f2f3fa]'
                    : 'bg-white opacity-80 hover:opacity-100 hover:bg-[#f2f3fa]/50'
                }`}
              >
                <div
                  className={`absolute left-0 top-0 bottom-0 w-1.5 ${cat.colorBar} rounded-l-2xl ${
                    isSelected ? '' : 'opacity-40'
                  }`}
                />
                <div className="flex items-center gap-3 pl-2 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${cat.iconBg}`}
                  >
                    <span className="material-symbols-outlined text-[20px]">{cat.icon}</span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-bold text-xs sm:text-sm text-[#17213b] truncate">
                      {cat.title}
                    </span>
                    <span className="text-[11px] text-[#56627a] truncate">{cat.desc}</span>
                  </div>
                </div>

                <div
                  className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ml-2 shadow-sm transition-all ${
                    isSelected
                      ? 'bg-[#0040aa] text-white'
                      : 'bg-[#ecedf4] text-transparent'
                  }`}
                >
                  <span className="material-symbols-outlined text-sm font-bold">check</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Secondary Preferences Section */}
        <div className="mt-5 bg-[#f2f3fa] rounded-2xl p-3.5 space-y-3.5 relative z-10">
          <div>
            <label className="text-[11px] font-extrabold text-[#17213b] uppercase tracking-wider block mb-1.5">
              Typical peak focus hours
            </label>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#ecedf4] rounded-xl text-center">
              {(['Morning', 'Afternoon', 'Evening'] as const).map((hour) => (
                <button
                  key={hour}
                  type="button"
                  onClick={() => setPeakHour(hour)}
                  className={`py-1.5 px-1 text-xs rounded-lg transition-all ${
                    peakHour === hour
                      ? 'bg-white text-[#0040aa] font-bold shadow-sm'
                      : 'text-[#434654] font-medium hover:text-[#17213b]'
                  }`}
                >
                  {hour}
                  <br />
                  <span className="text-[10px] opacity-75 font-normal">
                    {hour === 'Morning' ? '8am–12pm' : hour === 'Afternoon' ? '1pm–5pm' : '6pm–10pm'}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[11px] font-extrabold text-[#17213b] uppercase tracking-wider block mb-1.5">
              When a task doesn't get done
            </label>
            <div className="space-y-1.5">
              <div
                onClick={() => setFallback('easier')}
                className={`cursor-pointer p-2.5 rounded-xl flex items-start gap-2 shadow-sm transition-all ${
                  fallback === 'easier'
                    ? 'bg-white ring-2 ring-[#0040aa]/20'
                    : 'bg-white/60 opacity-80 hover:opacity-100'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full flex items-center justify-center mt-0.5 shrink-0 ${
                    fallback === 'easier' ? 'bg-[#0040aa] text-white' : 'bg-[#ecedf4]'
                  }`}
                >
                  <span className="w-1.5 h-1.5 bg-white rounded-full" />
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-[#17213b]">
                      Offer a gentle smaller alternative
                    </span>
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-[#dbe1ff] text-[#00184a]">
                      Make it easier
                    </span>
                  </div>
                  <span className="text-[11px] text-[#56627a] mt-0.5 leading-snug">
                    Scales scope down kindly to preserve steady momentum.
                  </span>
                </div>
              </div>

              <div
                onClick={() => setFallback('reschedule')}
                className={`cursor-pointer p-2.5 rounded-xl flex items-start gap-2 shadow-sm transition-all ${
                  fallback === 'reschedule'
                    ? 'bg-white ring-2 ring-[#0040aa]/20'
                    : 'bg-white/60 opacity-80 hover:opacity-100'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full flex items-center justify-center mt-0.5 shrink-0 ${
                    fallback === 'reschedule' ? 'bg-[#0040aa] text-white' : 'bg-[#ecedf4]'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      fallback === 'reschedule' ? 'bg-white' : 'bg-transparent'
                    }`}
                  />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-[#17213b]">
                    Automatically reschedule
                  </span>
                  <span className="text-[11px] text-[#56627a] mt-0.5 leading-snug">
                    Shifts block forward to the next available calm window.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Navigation Bar */}
        <div className="mt-5 flex items-center gap-2.5 relative z-10">
          <button
            onClick={onClose}
            className="px-4 py-3 rounded-full bg-[#ecedf4] hover:bg-[#e7e8ef] text-[#17213b] text-xs font-bold flex items-center justify-center gap-1 transition-all"
            type="button"
          >
            <span className="material-symbols-outlined text-base">arrow_back</span>
            <span>Back</span>
          </button>

          <button
            onClick={handleContinue}
            className="flex-1 py-3 px-5 rounded-full bg-[#0040aa] hover:bg-[#0b3e9e] text-white font-bold text-xs sm:text-sm shadow-md hover:shadow-lg flex items-center justify-center gap-2 transform active:translate-y-0.5 transition-all"
            type="button"
          >
            <span>Continue to Schedule Setup</span>
            <span className="material-symbols-outlined text-base">arrow_forward</span>
          </button>
        </div>
      </div>
    </div>
  );
};
