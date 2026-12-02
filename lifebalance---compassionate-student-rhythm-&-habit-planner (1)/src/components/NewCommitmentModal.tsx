import React, { useState } from 'react';
import { CommitmentItem, LifePillar } from '../types';
import { useAuth } from '../context/AuthContext';

interface NewCommitmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddCommitment: (item: CommitmentItem) => Promise<{ success: boolean; error?: string }>;
}

export const NewCommitmentModal: React.FC<NewCommitmentModalProps> = ({
  isOpen,
  onClose,
  onAddCommitment,
}) => {
  const { user, isConfigured } = useAuth();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<LifePillar>('study');
  const [day, setDay] = useState<CommitmentItem['day']>('Wed');
  const [time, setTime] = useState('14:00');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [location, setLocation] = useState('');
  const [isFixed, setIsFixed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || isSubmitting) return;

    setErrorMessage(null);
    setIsSubmitting(true);

    const dayNumbers: Record<CommitmentItem['day'], number> = {
      Mon: 21,
      Tue: 22,
      Wed: 23,
      Thu: 24,
      Fri: 25,
      Sat: 26,
      Sun: 27,
    };

    const newCommitment: CommitmentItem = {
      id: `custom-${Date.now()}`,
      day,
      dayNumber: dayNumbers[day],
      time,
      title: title.trim(),
      subtitle: `${location ? location + ' • ' : ''}${durationMinutes}m`,
      location: location.trim(),
      durationMinutes,
      category,
      isFixed,
    };

    const result = await onAddCommitment(newCommitment);
    setIsSubmitting(false);

    if (result.success) {
      setTitle('');
      setLocation('');
      setErrorMessage(null);
      onClose();
    } else {
      setErrorMessage(result.error || 'Failed to save commitment to Supabase.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-white rounded-3xl p-6 sm:p-8 shadow-2xl relative border border-[#ccd5e8]/50">
        <div className="flex items-center justify-between pb-4 border-b border-[#ecedf4]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#dbe1ff] text-[#1557d5] flex items-center justify-center font-bold">
              <span className="material-symbols-outlined text-[20px]">add_task</span>
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#17213b]">Add New Commitment</h2>
              <p className="text-xs text-[#56627a]">Non-punitive, balanced scheduling</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#56627a] hover:bg-[#ecedf4]"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Status header indicator */}
        <div className="mt-3">
          {user ? (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#beead3]/30 border border-[#beead3] text-[11px] font-semibold text-[#3e6654]">
              <span className="material-symbols-outlined text-[15px]">cloud_done</span>
              <span>Syncing directly to Supabase public.commitments for <strong>{user.email}</strong> (RLS enforced)</span>
            </div>
          ) : isConfigured ? (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#ffe089]/30 border border-[#ffe089] text-[11px] font-semibold text-[#241a00]">
              <span className="material-symbols-outlined text-[15px]">info</span>
              <span>Currently in guest mode. Sign in to sync your commitments to your personal cloud database.</span>
            </div>
          ) : null}

          {/* Supabase Error Alert Banner */}
          {errorMessage && (
            <div className="mt-2.5 p-3 rounded-xl bg-[#ffdad6] border border-[#a52b21]/30 text-[#a52b21] text-xs font-semibold flex items-start gap-2">
              <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5">error</span>
              <div className="flex-1 min-w-0">
                <p className="font-bold">Failed to Save to Supabase</p>
                <p className="text-[11px] font-normal mt-0.5 break-words">{errorMessage}</p>
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="text-xs font-extrabold text-[#17213b] uppercase tracking-wider block mb-1">
              Commitment Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Cognitive Psychology Reading Sprint"
              className="w-full px-4 py-2.5 rounded-xl border border-[#ccd5e8] text-sm text-[#17213b] placeholder-[#56627a]/60 focus:outline-none focus:ring-2 focus:ring-[#1557d5]"
            />
          </div>

          <div>
            <label className="text-xs font-extrabold text-[#17213b] uppercase tracking-wider block mb-1.5">
              Life Pillar
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: 'study', label: 'Study', color: 'bg-[#b9ddff] text-[#0040aa]' },
                  { id: 'movement', label: 'Movement', color: 'bg-[#c0ecd5] text-[#3e6654]' },
                  { id: 'rest', label: 'Rest', color: 'bg-[#ffe2dd] text-[#f47a6d]' },
                  { id: 'social', label: 'Social', color: 'bg-[#ffe089] text-[#745b00]' },
                ] as const
              ).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                    category === cat.id
                      ? `${cat.color} ring-2 ring-[#17213b]/30 shadow-sm`
                      : 'bg-[#f2f3fa] text-[#56627a] hover:bg-[#ecedf4]'
                  }`}
                >
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-extrabold text-[#17213b] uppercase tracking-wider block mb-1">
                Day
              </label>
              <select
                value={day}
                onChange={(e) => setDay(e.target.value as CommitmentItem['day'])}
                className="w-full px-3 py-2.5 rounded-xl border border-[#ccd5e8] text-sm text-[#17213b] bg-white focus:outline-none focus:ring-2 focus:ring-[#1557d5]"
              >
                {(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-extrabold text-[#17213b] uppercase tracking-wider block mb-1">
                Start Time
              </label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#ccd5e8] text-sm text-[#17213b] bg-white focus:outline-none focus:ring-2 focus:ring-[#1557d5]"
              />
            </div>

            <div className="col-span-2 sm:col-span-1">
              <label className="text-xs font-extrabold text-[#17213b] uppercase tracking-wider block mb-1">
                Duration
              </label>
              <select
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl border border-[#ccd5e8] text-sm text-[#17213b] bg-white focus:outline-none focus:ring-2 focus:ring-[#1557d5]"
              >
                <option value={20}>20 min (Gentle)</option>
                <option value={30}>30 min</option>
                <option value={45}>45 min</option>
                <option value={60}>60 min</option>
                <option value={90}>90 min</option>
                <option value={120}>120 min</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-extrabold text-[#17213b] uppercase tracking-wider block mb-1">
              Location / Context (optional)
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Science Library, Room 402, or Online"
              className="w-full px-4 py-2.5 rounded-xl border border-[#ccd5e8] text-sm text-[#17213b] placeholder-[#56627a]/60 focus:outline-none focus:ring-2 focus:ring-[#1557d5]"
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="isFixed"
              checked={isFixed}
              onChange={(e) => setIsFixed(e.target.checked)}
              className="w-4 h-4 rounded text-[#1557d5] focus:ring-[#1557d5] border-[#ccd5e8]"
            />
            <label htmlFor="isFixed" className="text-xs font-semibold text-[#17213b]">
              Fixed commitment (Class lecture, scheduled shift, or lab)
            </label>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#ecedf4]">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-bold text-[#56627a] hover:bg-[#f2f3fa] rounded-full transition-all disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 text-xs font-bold bg-[#1557d5] hover:bg-[#0b3e9e] text-white rounded-full shadow-md hover:shadow-lg transition-all disabled:opacity-60 flex items-center gap-1.5"
            >
              {isSubmitting ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Saving to Supabase...</span>
                </>
              ) : (
                <span>Add to Schedule</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
