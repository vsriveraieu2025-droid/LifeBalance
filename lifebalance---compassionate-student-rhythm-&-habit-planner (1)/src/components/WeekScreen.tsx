import React, { useState } from 'react';
import { CommitmentItem, LifePillar } from '../types';

interface WeekScreenProps {
  events: CommitmentItem[];
  onUpdateEvent: (updated: CommitmentItem) => void;
  onDeleteEvent: (eventId: string) => void;
  onOpenNewCommitment: () => void;
}

export const WeekScreen: React.FC<WeekScreenProps> = ({
  events,
  onUpdateEvent,
  onDeleteEvent,
  onOpenNewCommitment,
}) => {
  const [filter, setFilter] = useState<LifePillar | 'all'>('all');
  const [conflictResolved, setConflictResolved] = useState(false);
  const [conflictDismissed, setConflictDismissed] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState<string>('thu-4');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const selectedEvent = events.find((e) => e.id === selectedEventId) || events[0];

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  const handleResolveConflictWithAI = () => {
    const cognitivePsyc = events.find((e) => e.id === 'thu-3');
    if (cognitivePsyc) {
      onUpdateEvent({
        ...cognitivePsyc,
        time: '15:30',
        subtitle: 'Shifted to 3:30 PM (Resolved)',
        isConflict: false,
      });
    }
    const bioLab = events.find((e) => e.id === 'thu-2');
    if (bioLab) {
      onUpdateEvent({
        ...bioLab,
        isConflict: false,
        subtitle: 'Hall B • 60m (Conflict Resolved)',
      });
    }
    setConflictResolved(true);
    triggerToast('Conflict solved with AI: Cognitive Psyc moved to 3:30 PM.');
  };

  const handleMakeEasier = () => {
    if (!selectedEvent) return;
    if (selectedEvent.id === 'thu-4' || selectedEvent.category === 'movement') {
      const updated: CommitmentItem = {
        ...selectedEvent,
        title: 'Restorative Yoga & Breath',
        subtitle: 'Dorm • 20m',
        durationMinutes: 20,
      };
      onUpdateEvent(updated);
      triggerToast('Intensity reduced. 20m Yoga logged guilt-free.');
    } else {
      const updated: CommitmentItem = {
        ...selectedEvent,
        title: `${selectedEvent.title} (Gentle)`,
        subtitle: `${selectedEvent.subtitle.split('•')[0]} • 25m`,
        durationMinutes: 25,
      };
      onUpdateEvent(updated);
      triggerToast('Task scaled down kindly to protect mental bandwidth.');
    }
  };

  const handleShiftLater = () => {
    if (!selectedEvent) return;
    const [hours, minutes] = selectedEvent.time.split(':').map(Number);
    let newMinutes = minutes + 30;
    let newHours = hours;
    if (newMinutes >= 60) {
      newMinutes -= 60;
      newHours += 1;
    }
    const formatted = `${String(newHours).padStart(2, '0')}:${String(newMinutes).padStart(2, '0')}`;
    const updated: CommitmentItem = {
      ...selectedEvent,
      time: formatted,
    };
    onUpdateEvent(updated);
    triggerToast(`Shifted "${selectedEvent.title}" 30 minutes forward to ${formatted}.`);
  };

  const handleMoveToFriday = () => {
    if (!selectedEvent) return;
    const updated: CommitmentItem = {
      ...selectedEvent,
      day: 'Fri',
      dayNumber: 25,
      time: '15:00',
      subtitle: `${selectedEvent.location || 'Campus'} • ${selectedEvent.durationMinutes}m`,
    };
    onUpdateEvent(updated);
    triggerToast(`Rescheduled "${selectedEvent.title}" to open Friday 3:00 PM afternoon window.`);
  };

  const handleDelete = () => {
    if (!selectedEvent) return;
    onDeleteEvent(selectedEvent.id);
    triggerToast('Session gracefully released from schedule.');
  };

  const days: { key: CommitmentItem['day']; label: string; number: number; percent: number; isToday?: boolean; hasConflict?: boolean }[] = [
    { key: 'Mon', label: 'Mon', number: 21, percent: 90 },
    { key: 'Tue', label: 'Tue', number: 22, percent: 84 },
    { key: 'Wed', label: 'Wed', number: 23, percent: 92, isToday: true },
    { key: 'Thu', label: 'Thu', number: 24, percent: 72, hasConflict: !conflictResolved },
    { key: 'Fri', label: 'Fri', number: 25, percent: 88 },
    { key: 'Sat', label: 'Sat', number: 26, percent: 95 },
    { key: 'Sun', label: 'Sun', number: 27, percent: 91 },
  ];

  const getCardStyle = (item: CommitmentItem) => {
    if (item.isConflict && !conflictResolved) {
      if (item.isFixed) {
        return 'bg-[#ffdad6]/60 border border-[#a52b21]/30';
      }
      return 'bg-[#b9ddff]/50 border-2 border-[#a52b21]/50';
    }
    if (item.isFixed) {
      return 'bg-white shadow-sm border border-[#ccd5e8]/40';
    }
    switch (item.category) {
      case 'movement':
        return 'bg-[#beead3]/30 hover:bg-[#beead3]/50';
      case 'rest':
        return 'bg-[#ffe2dd]/40 hover:bg-[#ffe2dd]/60';
      case 'study':
        return 'bg-[#b9ddff]/30 hover:bg-[#b9ddff]/50';
      case 'social':
        return 'bg-[#ffe089]/40 hover:bg-[#ffe089]/60';
      default:
        return 'bg-white';
    }
  };

  return (
    <div className="flex flex-col w-full pb-12">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 bg-[#17213b] text-white rounded-2xl shadow-xl flex items-center gap-2.5 animate-in fade-in slide-in-from-bottom-2 text-sm font-semibold">
          <span className="material-symbols-outlined text-[#beead3] text-[20px]">check_circle</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Control Bar / Week Header */}
      <div className="flex flex-col gap-6 mb-8">
        {/* Breadcrumb / Overline & Pacing Status */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-extrabold uppercase text-[#0040aa] tracking-widest bg-[#dbe1ff]/60 px-3.5 py-1 rounded-full">
              Weekly Rhythm
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#3e6654]" />
            <span className="text-xs sm:text-sm font-semibold text-[#56627a]">
              Week 43 of Academic Term
            </span>
          </div>

          <div className="flex items-center gap-2 bg-white px-3.5 py-1.5 rounded-full shadow-sm border border-[#ccd5e8]/50">
            <span className="material-symbols-outlined text-[#3e6654] text-[18px]">eco</span>
            <span className="text-xs font-bold text-[#17213b]">
              Pacing: Receptive & Sustainable
            </span>
          </div>
        </div>

        {/* Date Navigation + Quick Actions */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-4 sm:p-5 rounded-[26px] shadow-sm border border-[#ccd5e8]/40">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1 bg-[#f2f3fa] p-1 rounded-full">
              <button
                onClick={() => triggerToast('Viewing previous week archive (Oct 14 - Oct 20).')}
                aria-label="Previous week"
                className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-white text-[#434654] transition-all hover:shadow-sm"
              >
                <span className="material-symbols-outlined text-[20px]">chevron_left</span>
              </button>
              <button
                onClick={() => triggerToast('Jumped to current week view.')}
                className="px-3.5 py-1 text-[#17213b] hover:text-[#0040aa] font-bold text-xs sm:text-sm rounded-full hover:bg-white transition-all"
              >
                Today
              </button>
              <button
                onClick={() => triggerToast('Viewing next scheduled week (Oct 28 - Nov 03).')}
                aria-label="Next week"
                className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-white text-[#434654] transition-all hover:shadow-sm"
              >
                <span className="material-symbols-outlined text-[20px]">chevron_right</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#1557d5] text-[24px]">
                calendar_month
              </span>
              <h1 className="text-xl sm:text-2xl font-bold text-[#17213b] tracking-tight">
                Oct 21 – Oct 27, 2024
              </h1>
            </div>
          </div>

          {/* Life Area Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            <button
              onClick={() => setFilter('all')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-bold text-xs transition-all ${
                filter === 'all'
                  ? 'bg-[#1557d5] text-[#f8fbff] shadow-sm'
                  : 'bg-[#f2f3fa] text-[#434654] hover:bg-[#b9ddff]/40'
              }`}
            >
              <span>All Pillars</span>
            </button>

            <button
              onClick={() => setFilter('study')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-bold text-xs transition-all ${
                filter === 'study'
                  ? 'bg-[#1557d5] text-[#f8fbff] shadow-sm'
                  : 'bg-[#f2f3fa] text-[#434654] hover:bg-[#b9ddff]/40'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-[#1557d5]"></span>
              <span>Study & Work</span>
            </button>

            <button
              onClick={() => setFilter('movement')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-bold text-xs transition-all ${
                filter === 'movement'
                  ? 'bg-[#3e6654] text-[#f8fbff] shadow-sm'
                  : 'bg-[#f2f3fa] text-[#434654] hover:bg-[#beead3]'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-[#3e6654]"></span>
              <span>Movement</span>
            </button>

            <button
              onClick={() => setFilter('rest')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-bold text-xs transition-all ${
                filter === 'rest'
                  ? 'bg-[#f47a6d] text-white shadow-sm'
                  : 'bg-[#f2f3fa] text-[#434654] hover:bg-[#ffe2dd]'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-[#f47a6d]"></span>
              <span>Meals & Rest</span>
            </button>

            <button
              onClick={() => setFilter('social')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-bold text-xs transition-all ${
                filter === 'social'
                  ? 'bg-[#cba732] text-[#17213b] shadow-sm'
                  : 'bg-[#f2f3fa] text-[#434654] hover:bg-[#ffe089]'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-[#745b00]"></span>
              <span>Social & Life</span>
            </button>
          </div>
        </div>
      </div>

      {/* Conflict Notification Banner (Thursday Overlap) */}
      {!conflictResolved && !conflictDismissed && (
        <div className="relative overflow-hidden mb-6 bg-white rounded-[22px] p-4 sm:p-5 shadow-sm border border-[#ffdad6] transition-all duration-300">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-[#ffe2dd] flex items-center justify-center text-[#a52b21] shrink-0">
                <span className="material-symbols-outlined text-[22px]">swap_calls</span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-extrabold text-[#a52b21] uppercase tracking-wider">
                    Schedule Overlap Detected
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#a52b21]" />
                  <span className="text-xs font-semibold text-[#56627a]">Thursday, 2:00 PM</span>
                </div>
                <p className="text-xs sm:text-sm text-[#17213b] mt-0.5">
                  <strong className="font-semibold text-[#0b3e9e]">Biology Lab</strong> collides with
                  your planned <strong className="font-semibold text-[#0040aa]">Focused Study Session</strong>.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
              <button
                onClick={handleResolveConflictWithAI}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#dbe1ff] hover:bg-[#1557d5] text-[#00184a] hover:text-[#f8fbff] font-bold text-xs sm:text-sm transition-all shadow-sm"
                type="button"
              >
                <span className="material-symbols-outlined text-[18px]">auto_fix_high</span>
                <span>Auto-resolve with AI</span>
              </button>
              <button
                onClick={() => setConflictDismissed(true)}
                aria-label="Dismiss banner"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#56627a] hover:bg-[#e7e8ef] transition-colors"
                type="button"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Grid Layout: 7-Day Matrix + Detail Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 7-Day Calendar Grid */}
        <div className="lg:col-span-8 xl:col-span-9 bg-white rounded-[26px] p-4 sm:p-6 shadow-sm border border-[#ccd5e8]/40">
          {/* Day Headers Bar */}
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2 pb-4 mb-4 border-b border-[#e7e8ef] text-center">
            {days.map((day) => (
              <div
                key={day.key}
                className={`flex flex-col items-center gap-1 py-1 rounded-xl transition-colors relative ${
                  day.isToday ? 'bg-[#dbe1ff]/30 ring-1 ring-[#1557d5]/30' : 'hover:bg-[#f2f3fa]'
                }`}
              >
                <span
                  className={`text-[11px] font-extrabold uppercase ${
                    day.isToday ? 'text-[#0040aa]' : 'text-[#56627a]'
                  }`}
                >
                  {day.label}
                </span>

                <span
                  className={`w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-full text-xs sm:text-sm font-bold ${
                    day.isToday
                      ? 'bg-[#1557d5] text-[#f8fbff] shadow-sm'
                      : 'text-[#17213b]'
                  }`}
                >
                  {day.number}
                </span>

                <div
                  className={`flex items-center gap-1 text-[11px] font-extrabold ${
                    day.hasConflict
                      ? 'text-[#a52b21]'
                      : day.isToday
                      ? 'text-[#0b3e9e]'
                      : 'text-[#3e6654]'
                  }`}
                >
                  <svg className="w-3.5 h-3.5" viewBox="0 0 36 36">
                    <path
                      className="text-[#e7e8ef]"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="currentColor"
                      strokeDasharray={`${day.percent}, 100`}
                      strokeLinecap="round"
                      strokeWidth="4.5"
                    />
                  </svg>
                  <span className="hidden sm:inline">{day.percent}%</span>
                </div>

                {day.hasConflict && (
                  <span
                    className="absolute top-1 right-1 sm:right-2 w-2 h-2 rounded-full bg-[#a52b21]"
                    title="Conflict Pending"
                  />
                )}
              </div>
            ))}
          </div>

          {/* Schedule Columns Body */}
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2 min-h-[580px]">
            {days.map((day) => {
              const dayEvents = events.filter((e) => e.day === day.key);

              return (
                <div
                  key={day.key}
                  className={`flex flex-col gap-2.5 p-1 sm:p-1.5 rounded-2xl ${
                    day.isToday ? 'bg-[#dbe1ff]/20' : 'bg-[#f2f3fa]/50'
                  }`}
                >
                  {dayEvents.map((item) => {
                    const isSelected = selectedEventId === item.id;
                    const matchesFilter = filter === 'all' || item.category === filter;

                    return (
                      <div
                        key={item.id}
                        onClick={() => setSelectedEventId(item.id)}
                        className={`group relative p-2 sm:p-2.5 rounded-xl transition-all cursor-pointer ${getCardStyle(
                          item
                        )} ${
                          isSelected ? 'ring-2 ring-[#1557d5] shadow-md scale-[1.02]' : 'hover:shadow-sm'
                        } ${!matchesFilter ? 'opacity-25 grayscale' : 'opacity-100'}`}
                      >
                        <div className="flex items-center justify-between mb-1 gap-1">
                          <span
                            className={`px-1.5 py-0.5 rounded-md text-[9px] sm:text-[10px] font-bold uppercase truncate ${
                              item.isConflict && !conflictResolved
                                ? 'bg-[#a52b21] text-white'
                                : item.isFixed
                                ? 'bg-[#17213b] text-white'
                                : item.category === 'movement'
                                ? 'bg-[#3e6654] text-white'
                                : item.category === 'rest'
                                ? 'bg-[#f47a6d] text-white'
                                : item.category === 'social'
                                ? 'bg-[#cba732] text-[#17213b]'
                                : 'bg-[#1557d5] text-white'
                            }`}
                          >
                            {item.isConflict && !conflictResolved
                              ? 'Conflict'
                              : item.isFixed
                              ? 'Fixed'
                              : item.category}
                          </span>
                          <span
                            className={`text-[10px] sm:text-[11px] font-semibold ${
                              item.isConflict && !conflictResolved ? 'text-[#a52b21]' : 'text-[#56627a]'
                            }`}
                          >
                            {item.time}
                          </span>
                        </div>

                        <p className="font-semibold text-xs sm:text-sm text-[#17213b] truncate">
                          {item.title}
                        </p>
                        <p className="text-[10px] sm:text-xs text-[#56627a] truncate mt-0.5">
                          {item.subtitle}
                        </p>

                        {isSelected && (
                          <span className="absolute -top-1.5 -right-1.5 w-3 h-3 rounded-full bg-[#1557d5] flex items-center justify-center">
                            <span className="w-1.5 h-1.5 rounded-full bg-white" />
                          </span>
                        )}
                      </div>
                    );
                  })}

                  {/* Empty slot indicator on Friday when Cardio is moved */}
                  {day.key === 'Fri' && (
                    <div
                      onClick={onOpenNewCommitment}
                      className="p-2 rounded-xl border border-dashed border-[#3e6654]/40 hover:border-[#1557d5] bg-white/40 hover:bg-white text-center text-[10px] sm:text-xs text-[#56627a] font-medium transition-colors cursor-pointer"
                    >
                      + Add slot
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Energy Legend & Balance Snapshot */}
          <div className="mt-6 pt-4 border-t border-[#e7e8ef] flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#56627a]">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-[#17213b]"></span>
                <span>Fixed University Commitments</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-[#beead3]"></span>
                <span>Movement & Body</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-[#ffe2dd]"></span>
                <span>Restorative Time</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-[#b9ddff]"></span>
                <span>Deep Study Sprint</span>
              </div>
            </div>

            <span className="text-xs text-[#56627a] font-semibold flex items-center gap-1">
              <span className="material-symbols-outlined text-[#3e6654] text-[16px]">touch_app</span>
              Click any card to inspect or downscale
            </span>
          </div>
        </div>

        {/* Right Interactive Edit & Adjust Drawer / Sidebar */}
        <div className="lg:col-span-4 xl:col-span-3 flex flex-col gap-4">
          {/* Inspection Card */}
          <div className="bg-white rounded-[26px] p-6 shadow-md border border-[#ccd5e8]/40 transition-all">
            {/* Card Header with status badge */}
            <div className="flex items-center justify-between mb-4">
              <span
                className={`px-3 py-1 rounded-full text-xs font-extrabold flex items-center gap-1.5 ${
                  selectedEvent?.category === 'movement'
                    ? 'bg-[#beead3] text-[#436b58]'
                    : selectedEvent?.category === 'study'
                    ? 'bg-[#b9ddff] text-[#0040aa]'
                    : selectedEvent?.category === 'rest'
                    ? 'bg-[#ffe2dd] text-[#a52b21]'
                    : 'bg-[#ffe089] text-[#241a00]'
                }`}
              >
                <span className="material-symbols-outlined text-[15px]">
                  {selectedEvent?.category === 'movement'
                    ? 'fitness_center'
                    : selectedEvent?.category === 'study'
                    ? 'menu_book'
                    : selectedEvent?.category === 'rest'
                    ? 'spa'
                    : 'groups'}
                </span>
                {selectedEvent?.category ? `${selectedEvent.category.toUpperCase()} PILLAR` : 'EVENT'}
              </span>
              <span className="text-xs text-[#56627a] font-bold">Selected Event</span>
            </div>

            {/* Event Main Title & Meta */}
            <div className="mb-4">
              <h2 className="text-lg sm:text-xl font-bold text-[#17213b]">
                {selectedEvent?.title || 'Selected Commitment'}
              </h2>
              <div className="flex items-center gap-1.5 text-[#56627a] text-xs font-semibold mt-1">
                <span className="material-symbols-outlined text-[17px] text-[#1557d5]">schedule</span>
                <span>
                  {selectedEvent?.day}, Oct {selectedEvent?.dayNumber} • {selectedEvent?.time} (
                  {selectedEvent?.durationMinutes}m)
                </span>
              </div>
              <p className="text-xs text-[#434654] mt-2 bg-[#f2f3fa] p-2.5 rounded-xl font-medium">
                {selectedEvent?.category === 'movement'
                  ? 'Planned at Campus Gym. High cognitive replenishment value before evening study.'
                  : selectedEvent?.isFixed
                  ? 'Core required coursework. Automatically protected from conflicting bookings.'
                  : 'Flexible life block designed to maintain holistic student rhythm.'}
              </p>
            </div>

            {/* Supportive Downscale / "Make it easier" Callout Box */}
            <div className="mb-5 p-3.5 rounded-2xl bg-[#c0ecd5]/20 border-l-4 border-[#3e6654] flex flex-col gap-1">
              <div className="flex items-center gap-1.5 text-[#3e6654]">
                <span className="material-symbols-outlined text-[18px]">temp_preferences_custom</span>
                <span className="text-xs font-extrabold">Non-Punitive Adaptation</span>
              </div>
              <p className="text-xs text-[#434654] leading-snug">
                Feeling depleted from afternoon lectures? Downscaling protects your streak without mental guilt.
              </p>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex flex-col gap-2">
              {/* Make It Easier Special Action */}
              <button
                onClick={handleMakeEasier}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-[#beead3] hover:bg-[#a5d0ba] text-[#436b58] transition-all text-left shadow-sm group"
                type="button"
              >
                <div className="flex items-center gap-2.5">
                  <span className="material-symbols-outlined text-[#3e6654] text-[20px]">
                    self_improvement
                  </span>
                  <div>
                    <p className="text-xs font-bold text-[#17213b]">Make it easier</p>
                    <p className="text-[11px] text-[#436b58] font-medium">
                      Switch to 20m restorative Yoga
                    </p>
                  </div>
                </div>
                <span className="material-symbols-outlined text-[18px] text-[#3e6654] group-hover:translate-x-0.5 transition-transform">
                  arrow_forward
                </span>
              </button>

              {/* Shift 30m Later */}
              <button
                onClick={handleShiftLater}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-[#f2f3fa] hover:bg-[#e7e8ef] text-[#17213b] transition-all text-left group"
                type="button"
              >
                <div className="flex items-center gap-2.5">
                  <span className="material-symbols-outlined text-[#1557d5] text-[20px]">update</span>
                  <div>
                    <p className="text-xs font-bold text-[#17213b]">Shift 30m Later</p>
                    <p className="text-[11px] text-[#56627a] font-medium">Starts 30 min forward</p>
                  </div>
                </div>
                <span className="material-symbols-outlined text-[#56627a] text-[18px] group-hover:translate-x-0.5 transition-transform">
                  arrow_forward
                </span>
              </button>

              {/* Move to Friday */}
              <button
                onClick={handleMoveToFriday}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-[#f2f3fa] hover:bg-[#e7e8ef] text-[#17213b] transition-all text-left group"
                type="button"
              >
                <div className="flex items-center gap-2.5">
                  <span className="material-symbols-outlined text-[#0b3e9e] text-[20px]">
                    forward_media
                  </span>
                  <div>
                    <p className="text-xs font-bold text-[#17213b]">Move to Friday</p>
                    <p className="text-[11px] text-[#56627a] font-medium">Fits open afternoon slot</p>
                  </div>
                </div>
                <span className="material-symbols-outlined text-[#56627a] text-[18px] group-hover:translate-x-0.5 transition-transform">
                  arrow_forward
                </span>
              </button>

              {/* Delete / Drop */}
              <button
                onClick={handleDelete}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-2xl text-[#56627a] hover:text-[#a52b21] hover:bg-[#ffdad6]/40 transition-all text-xs font-bold mt-1"
                type="button"
              >
                <span className="material-symbols-outlined text-[17px]">delete</span>
                <span>Remove Commitment</span>
              </button>
            </div>
          </div>

          {/* Weekly Balance Health Summary Box */}
          <div className="bg-white rounded-[26px] p-6 shadow-sm border border-[#ccd5e8]/40 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-[#17213b]">Weekly Balance Health</h3>
              <span className="px-2.5 py-0.5 rounded-full bg-[#beead3] text-[#436b58] font-extrabold text-[11px]">
                88% Healthy
              </span>
            </div>

            {/* Visual Ring + Ratio */}
            <div className="flex items-center gap-4">
              <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-[#e7e8ef]"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="text-[#1557d5]"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeDasharray="88, 100"
                    strokeLinecap="round"
                    strokeWidth="4.5"
                  />
                </svg>
                <span className="absolute font-bold text-sm text-[#17213b]">88%</span>
              </div>

              <div className="flex flex-col text-xs gap-1">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[#56627a] font-medium">Total Planned:</span>
                  <strong className="text-[#17213b] font-bold">38 hrs</strong>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[#56627a] font-medium">Rest & Recovery:</span>
                  <strong className="text-[#3e6654] font-bold">14 hrs</strong>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[#56627a] font-medium">Academic Focus:</span>
                  <strong className="text-[#0040aa] font-bold">18 hrs</strong>
                </div>
              </div>
            </div>

            <p className="text-xs text-[#56627a] leading-relaxed">
              Your schedule allows ample regenerative gaps between academic demands. Great pacing!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
