import React, { useState } from 'react';
import { HeadspaceMood, TodayTask } from '../types';

interface TodayScreenProps {
  tasks: TodayTask[];
  onToggleTask: (taskId: string) => void;
  onApplyEasierTask: (taskId: string) => void;
  onSwapTask: (taskId: string) => void;
  onRescheduleTask: (taskId: string) => void;
  onOpenNewCommitment: () => void;
  onNavigateToWeek: () => void;
}

export const TodayScreen: React.FC<TodayScreenProps> = ({
  tasks,
  onToggleTask,
  onApplyEasierTask,
  onSwapTask,
  onRescheduleTask,
  onOpenNewCommitment,
  onNavigateToWeek,
}) => {
  const [headspace, setHeadspace] = useState<HeadspaceMood>('Steady');
  const [openDowngradePanelId, setOpenDowngradePanelId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const completedCount = tasks.filter((t) => t.isCompleted).length;
  const totalCount = tasks.length;
  const percentCompleted = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  const headspaceDescriptions: Record<HeadspaceMood, string> = {
    Energized: 'High Vibrancy Pace',
    Steady: 'Steady Pace',
    Low: 'Gentle Restorative Pace',
    Overload: 'Guilt-Free Downscale Mode',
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

      {/* Top Greeting & Holistic Context Section */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div className="flex flex-col gap-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 self-start px-3.5 py-1 rounded-full bg-[#f2f3fa] text-[#0040aa] text-xs font-extrabold uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-[#3e6654] animate-pulse"></span>
            Gentle Flow • Midweek Pace
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold text-[#17213b] tracking-tight leading-tight">
            Good morning, Maya!
          </h1>
          <p className="text-base sm:text-lg text-[#56627a] font-normal leading-relaxed">
            You have{' '}
            <span className="font-bold text-[#0040aa]">
              {tasks.filter((t) => !t.isCompleted).length} balanced blocks
            </span>{' '}
            remaining for today. Room to breathe, focus, and adjust when needed.
          </p>
        </div>

        {/* Mood / Energy Headspace Segmented Widget */}
        <div className="bg-white rounded-[22px] p-4 shadow-[0_10px_30px_-4px_rgba(6,30,84,0.06)] border border-[#ccd5e8]/50 flex flex-col gap-2 min-w-[280px]">
          <div className="flex items-center justify-between text-xs font-bold text-[#56627a] px-1">
            <span className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px] text-[#1557d5]">
                psychology_alt
              </span>
              Headspace Check-in
            </span>
            <span className="text-[#3e6654] font-bold">
              {headspaceDescriptions[headspace]}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-1.5 bg-[#f2f3fa] p-1 rounded-full">
            <button
              onClick={() => {
                setHeadspace('Energized');
                triggerToast('Noted! Energy is peak—great for focused problem sets.');
              }}
              className={`flex items-center justify-center gap-1 px-3 py-2 rounded-full font-bold text-xs transition-all active:scale-95 ${
                headspace === 'Energized'
                  ? 'bg-[#1557d5] text-[#f8fbff] shadow-[0_4px_12px_rgba(21,87,213,0.24)]'
                  : 'text-[#434654] hover:bg-white'
              }`}
              type="button"
            >
              <span>😊</span>
              <span className="hidden sm:inline">Energized</span>
            </button>

            <button
              onClick={() => {
                setHeadspace('Steady');
                triggerToast('Steady rhythm active. Pacing preserved.');
              }}
              className={`flex items-center justify-center gap-1 px-3 py-2 rounded-full font-bold text-xs transition-all active:scale-95 ${
                headspace === 'Steady'
                  ? 'bg-[#1557d5] text-[#f8fbff] shadow-[0_4px_12px_rgba(21,87,213,0.24)]'
                  : 'text-[#434654] hover:bg-white'
              }`}
              type="button"
            >
              <span>😌</span>
              <span className="hidden sm:inline">Steady</span>
            </button>

            <button
              onClick={() => {
                setHeadspace('Low');
                triggerToast('Energy lower than usual: Remember you can use "Make it easier" guilt-free.');
              }}
              className={`flex items-center justify-center gap-1 px-3 py-2 rounded-full font-bold text-xs transition-all active:scale-95 ${
                headspace === 'Low'
                  ? 'bg-[#1557d5] text-[#f8fbff] shadow-[0_4px_12px_rgba(21,87,213,0.24)]'
                  : 'text-[#434654] hover:bg-white'
              }`}
              type="button"
            >
              <span>😴</span>
              <span className="hidden sm:inline">Low</span>
            </button>

            <button
              onClick={() => {
                setHeadspace('Overload');
                triggerToast('Overwhelmed? Prioritize meals and rest—tasks roll over with no penalty.');
              }}
              className={`flex items-center justify-center gap-1 px-3 py-2 rounded-full font-bold text-xs transition-all active:scale-95 ${
                headspace === 'Overload'
                  ? 'bg-[#1557d5] text-[#f8fbff] shadow-[0_4px_12px_rgba(21,87,213,0.24)]'
                  : 'text-[#434654] hover:bg-white'
              }`}
              type="button"
            >
              <span>🤯</span>
              <span className="hidden sm:inline">Overload</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Dashboard Grid (Planner 62% : Bento Context 38%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: Signature Interactive Daily Planner Card */}
        <div className="lg:col-span-8 flex flex-col bg-white rounded-[26px] p-6 sm:p-8 shadow-[0_14px_34px_-4px_rgba(6,30,84,0.08),0_4px_12px_-2px_rgba(6,30,84,0.03)] border border-[#ccd5e8]/40 transition-all">
          {/* Planner Card Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#ecedf4]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-[14px] bg-[#dbe1ff] flex items-center justify-center text-[#1557d5]">
                <span className="material-symbols-outlined text-[24px]">calendar_today</span>
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#17213b] tracking-tight">Today's Flow</h2>
                <p className="text-xs sm:text-sm text-[#56627a] font-medium">
                  Dynamic rhythm, zero-guilt recalibration
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:items-end gap-1.5">
              <div className="flex items-center gap-2">
                <span className="px-3 py-0.5 rounded-full bg-[#beead3] text-[#436b58] font-extrabold text-xs">
                  {completedCount} of {totalCount} completed
                </span>
                <span className="font-bold text-xs text-[#56627a]">{percentCompleted}%</span>
              </div>
              {/* Cobalt Progress Bar on Pale Cobalt Track */}
              <div className="w-44 h-2 rounded-full bg-[#dbe1ff] overflow-hidden">
                <div
                  className="h-full bg-[#1557d5] rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${percentCompleted}%` }}
                />
              </div>
            </div>
          </div>

          {/* Chronological Tasks Container */}
          <div className="flex flex-col gap-3 mt-5">
            {tasks.map((task) => {
              const isChecked = task.isCompleted;
              const hasDowngradeOption = Boolean(task.easierStep);
              const hasSwapOption = Boolean(task.swapOption);

              return (
                <div
                  key={task.id}
                  className={`task-row group flex flex-col p-4 rounded-[18px] transition-all duration-300 relative overflow-hidden ${
                    isChecked
                      ? 'bg-[#f2f3fa]'
                      : task.isUpNext
                      ? 'bg-white shadow-[0_4px_16px_rgba(6,30,84,0.05)] border border-[#ccd5e8]/40'
                      : 'bg-[#f8f9ff]'
                  }`}
                >
                  {/* Up next left colored accent */}
                  {task.isUpNext && !isChecked && (
                    <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#1557d5] rounded-l-full" />
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pl-1">
                    <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                      {/* Checkbox */}
                      <button
                        onClick={() => {
                          onToggleTask(task.id);
                          triggerToast(
                            isChecked
                              ? `Marked "${task.title}" as active`
                              : `Nice work! Completed "${task.title}"`
                          );
                        }}
                        className={`mt-0.5 sm:mt-0 w-[22px] h-[22px] rounded-[7px] flex items-center justify-center transition-all ${
                          isChecked
                            ? 'bg-[#1557d5] text-[#f8fbff] shadow-[0_2px_6px_rgba(21,87,213,0.3)]'
                            : 'bg-[#e7e8ef] hover:bg-[#dbe1ff] text-transparent hover:text-[#0040aa]'
                        }`}
                        type="button"
                        aria-label={`Toggle completion of ${task.title}`}
                      >
                        <span className="material-symbols-outlined text-[16px] font-bold">check</span>
                      </button>

                      <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                              task.category === 'movement'
                                ? 'bg-[#beead3] text-[#436b58]'
                                : task.category === 'study'
                                ? 'bg-[#b9ddff] text-[#0040aa]'
                                : task.category === 'rest'
                                ? 'bg-[#ffe2dd] text-[#a52b21]'
                                : 'bg-[#ffe089] text-[#241a00]'
                            }`}
                          >
                            {task.categoryBadge}
                          </span>
                          <span
                            className={`text-xs font-semibold ${
                              task.isUpNext && !isChecked
                                ? 'text-[#0040aa] font-bold'
                                : 'text-[#56627a]'
                            }`}
                          >
                            {task.time}
                          </span>
                        </div>
                        <p
                          className={`font-semibold text-sm truncate mt-1 ${
                            isChecked
                              ? 'line-through text-[#56627a]'
                              : task.isUpNext
                              ? 'text-[#17213b] font-bold'
                              : 'text-[#17213b]'
                          }`}
                        >
                          {task.title}
                        </p>
                      </div>
                    </div>

                    {/* Task Actions */}
                    <div className="flex items-center gap-2 pl-9 sm:pl-0 flex-wrap">
                      {isChecked ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#3e6654]">
                          <span className="material-symbols-outlined text-[16px] text-[#3e6654]">
                            check_circle
                          </span>
                          {task.restoredLabel || 'Done'}
                        </span>
                      ) : (
                        <>
                          {hasDowngradeOption && !task.isEasierApplied && (
                            <button
                              onClick={() => {
                                setOpenDowngradePanelId(
                                  openDowngradePanelId === task.id ? null : task.id
                                );
                              }}
                              className="text-[#1557d5] hover:text-[#0b3e9e] inline-flex items-center gap-1 font-bold text-xs px-3 py-1.5 rounded-full bg-[#dbe1ff] hover:bg-[#b3c5ff] transition-all"
                              type="button"
                            >
                              <span className="material-symbols-outlined text-[16px]">auto_fix_high</span>
                              <span>Make it easier</span>
                            </button>
                          )}

                          <button
                            onClick={() => {
                              onRescheduleTask(task.id);
                              triggerToast(`Shifted "${task.title}" gently forward by 30 minutes.`);
                            }}
                            className="text-[#434654] hover:text-[#17213b] px-3 py-1.5 rounded-full hover:bg-[#e7e8ef] font-bold text-xs transition-all"
                            type="button"
                          >
                            Reschedule
                          </button>

                          <button
                            onClick={() => {
                              onToggleTask(task.id);
                              triggerToast(`Completed "${task.title}"! Great job!`);
                            }}
                            className={`px-3.5 py-1.5 rounded-full font-bold text-xs transition-all ${
                              task.isUpNext
                                ? 'bg-[#1557d5] text-[#f8fbff] hover:bg-[#0b3e9e] shadow-[0_4px_12px_rgba(21,87,213,0.2)] hover:-translate-y-0.5'
                                : 'bg-[#e7e8ef] hover:bg-[#1557d5] hover:text-[#f8fbff] text-[#17213b]'
                            }`}
                            type="button"
                          >
                            Complete
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Expandable Gentle Alternative Panel */}
                  {hasDowngradeOption && openDowngradePanelId === task.id && !isChecked && (
                    <div className="mt-3 ml-7 p-3 rounded-[14px] bg-[#ffe2dd] text-[#17213b] flex items-center justify-between gap-2 text-xs font-medium animate-in fade-in duration-200">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-[20px] text-[#f47a6d]">spa</span>
                        <span>{task.easierStep}</span>
                      </div>
                      <button
                        onClick={() => {
                          onApplyEasierTask(task.id);
                          setOpenDowngradePanelId(null);
                          triggerToast('Adapted task to gentle 25m sprint. Zero guilt!');
                        }}
                        className="px-3 py-1 rounded-full bg-white text-[#0040aa] font-bold text-xs shadow-sm hover:shadow transition-all shrink-0"
                        type="button"
                      >
                        Apply
                      </button>
                    </div>
                  )}

                  {/* Non-Punitive "Make It Easier" Callout Banner for workouts */}
                  {hasSwapOption && !isChecked && (
                    <div className="mt-3 sm:ml-8 p-3 rounded-[14px] bg-[#beead3]/40 border border-[#beead3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-[#436b58]">
                        <span className="material-symbols-outlined text-[20px] text-[#3e6654]">bolt</span>
                        <span className="text-xs font-medium text-[#436b58]">
                          Need a gentler option?{' '}
                          <strong className="font-bold">Swap for a 15-min campus nature walk</strong>
                        </span>
                      </div>
                      <button
                        onClick={() => {
                          onSwapTask(task.id);
                          triggerToast('Swapped workout for restorative campus nature walk!');
                        }}
                        className={`self-start sm:self-center inline-flex items-center gap-1 font-bold text-xs px-3 py-1 rounded-full transition-all shrink-0 ${
                          task.isSwapped
                            ? 'bg-[#3e6654] text-white shadow-sm'
                            : 'bg-white text-[#3e6654] hover:bg-[#c0ecd5] shadow-[0_2px_8px_rgba(62,102,84,0.12)]'
                        }`}
                        type="button"
                      >
                        <span className="material-symbols-outlined text-[15px]">
                          {task.isSwapped ? 'check' : 'autorenew'}
                        </span>
                        <span>{task.isSwapped ? 'Swapped ✓' : 'Swap Commitment'}</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Footer Micro-Reflection & Add In-flow */}
          <div className="mt-6 pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#f2f3fa] rounded-[18px] p-4">
            <div className="flex items-center gap-2 text-[#56627a] text-xs font-semibold">
              <span className="material-symbols-outlined text-[18px] text-[#1557d5]">info</span>
              <span>Zero pressure: Unfinished blocks gently roll over to tomorrow morning.</span>
            </div>
            <button
              onClick={onOpenNewCommitment}
              className="inline-flex items-center gap-1 text-[#1557d5] hover:text-[#0b3e9e] font-bold text-xs"
              type="button"
            >
              <span className="material-symbols-outlined text-[18px]">add_circle</span>
              <span>Add quick block</span>
            </button>
          </div>
        </div>

        {/* RIGHT: Side Bento Modules */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          {/* Urgent Milestone Bento Card */}
          <div className="bg-white rounded-[26px] p-6 shadow-[0_14px_34px_-4px_rgba(6,30,84,0.07)] border border-[#ccd5e8]/40 flex flex-col gap-4 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-[#ffe2dd] flex items-center justify-center text-[#a52b21]">
                  <span className="material-symbols-outlined text-[18px]">assignment_late</span>
                </span>
                <span className="text-[11px] font-extrabold text-[#a52b21] uppercase tracking-wider">
                  Upcoming Milestone
                </span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-[#ffe2dd] text-[#a52b21] font-extrabold text-xs">
                28h left
              </span>
            </div>

            <div>
              <h3 className="font-bold text-lg text-[#17213b]">CS 210 Lab Report</h3>
              <p className="text-xs text-[#56627a] font-medium mt-0.5">
                Due tomorrow at 11:59 PM • Analysis & Plots
              </p>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#ecedf4]">
              <div className="flex -space-x-2 overflow-hidden">
                <span className="inline-block h-6 w-6 rounded-full bg-[#b9ddff] text-[#0040aa] text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                  L
                </span>
                <span className="inline-block h-6 w-6 rounded-full bg-[#c0ecd5] text-[#3e6654] text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                  M
                </span>
              </div>
              <button
                onClick={() => {
                  triggerToast('Draft lab analysis loaded into review viewer.');
                }}
                className="inline-flex items-center gap-1 text-[#1557d5] hover:text-[#0b3e9e] font-bold text-xs group"
              >
                <span>Review Draft</span>
                <span className="material-symbols-outlined text-[18px] group-hover:translate-x-0.5 transition-transform">
                  arrow_forward
                </span>
              </button>
            </div>
          </div>

          {/* Balance Breakdown Today Bento Card */}
          <div className="bg-white rounded-[26px] p-6 shadow-[0_14px_34px_-4px_rgba(6,30,84,0.07)] border border-[#ccd5e8]/40 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-[#17213b]">Balance Breakdown</h3>
              <span className="text-xs font-bold text-[#56627a]">6.5h Mapped</span>
            </div>

            {/* Inline Visual Distribution Chart (Stacked Ring & Legend) */}
            <div className="flex items-center gap-4">
              {/* Donut SVG Visualization */}
              <div className="relative w-20 h-20 shrink-0">
                <svg className="w-20 h-20 -rotate-90" viewBox="0 0 36 36">
                  {/* Background Ring */}
                  <path
                    className="text-[#ecedf4]"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  {/* Study segment (38%) Cobalt */}
                  <path
                    className="text-[#1557d5]"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeDasharray="38, 100"
                    strokeWidth="4"
                  />
                  {/* Movement segment (15%) Mint */}
                  <path
                    className="text-[#3e6654]"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeDasharray="15, 100"
                    strokeDashoffset="-38"
                    strokeWidth="4"
                  />
                  {/* Meals/Rest (23%) Coral */}
                  <path
                    className="text-[#f47a6d]"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeDasharray="23, 100"
                    strokeDashoffset="-53"
                    strokeWidth="4"
                  />
                  {/* Social (24%) Sun Yellow */}
                  <path
                    className="text-[#cba732]"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeDasharray="24, 100"
                    strokeDashoffset="-76"
                    strokeWidth="4"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="material-symbols-outlined text-[20px] text-[#1557d5]">
                    vital_signs
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-1.5 flex-1 min-w-0">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="flex items-center gap-1.5 truncate text-[#17213b]">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#b9ddff]"></span> Study
                  </span>
                  <span className="text-[#17213b] font-bold">2.5h</span>
                </div>
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="flex items-center gap-1.5 truncate text-[#17213b]">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#c0ecd5]"></span> Movement
                  </span>
                  <span className="text-[#17213b] font-bold">1.0h</span>
                </div>
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="flex items-center gap-1.5 truncate text-[#17213b]">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#ffe2dd]"></span> Meals & Rest
                  </span>
                  <span className="text-[#17213b] font-bold">1.5h</span>
                </div>
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="flex items-center gap-1.5 truncate text-[#17213b]">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#ffe089]"></span> Social
                  </span>
                  <span className="text-[#17213b] font-bold">1.5h</span>
                </div>
              </div>
            </div>

            {/* Supportive Micro Insight */}
            <div className="p-3 rounded-[14px] bg-[#f2f3fa] text-[#56627a] text-xs font-semibold flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-[#3e6654]">verified</span>
              <span>Great distribution! High-focus study is buffered by movement and rest blocks.</span>
            </div>
          </div>

          {/* Gentle Motivation Card (Soft Coral Container) */}
          <div className="bg-[#ffe2dd] rounded-[26px] p-6 shadow-[0_12px_28px_-6px_rgba(244,122,109,0.18)] border border-[#f47a6d]/20 flex flex-col gap-2 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full bg-white/70 text-[#17213b] font-extrabold text-[11px] uppercase tracking-wider">
                Daily Mindset
              </span>
              <span className="material-symbols-outlined text-[20px] text-[#f47a6d]">favorite</span>
            </div>
            <p className="font-bold text-lg leading-snug text-[#17213b] tracking-tight">
              “Remember: Adjusting your plan is a skill, not a setback.”
            </p>
            <p className="text-xs text-[#434654] font-medium leading-relaxed">
              Energy fluctuates naturally. Honor your capacity today without guilt.
            </p>
          </div>

          {/* Visual Wellness Snapshot Widget */}
          <div className="bg-white rounded-[26px] p-5 shadow-[0_10px_26px_-4px_rgba(6,30,84,0.05)] border border-[#ccd5e8]/40 flex items-center gap-4">
            <div className="relative w-16 h-16 rounded-[18px] overflow-hidden shrink-0">
              <img
                className="w-full h-full object-cover"
                alt="Bio-Commons Sunroom quiet zone"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuArYwO9-t9LU1pyNr27aGxu5HLIDlmVZlv0Ngbz4h2RqS72v_rMseaSjtYjxdH53ZCmUYuFXBhHY_QraZhfNEQS0kKfjPFqXxPAmzOvKtHLP9bEmMowRGKRvfB_gX9qQEkTXVOZt7JAPO57eBwTpULbgLsjXlCtIB1Zei8E88_vS2vQWKL-dUBO_seCE5-R0yuqpFhNREwAivYl9wVRm83jlJ2ZGGGj6HEB4AfX4lkMXRA77u1lmwZO_w"
              />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-extrabold text-[10px] text-[#56627a] uppercase tracking-wider">
                Campus Sanctuary
              </span>
              <span className="font-bold text-sm text-[#17213b] truncate">
                Bio-Commons Sunroom
              </span>
              <span className="text-xs text-[#3e6654] font-semibold flex items-center gap-1 mt-0.5">
                <span className="material-symbols-outlined text-[14px]">volume_off</span>
                Quiet zone open until 9 PM
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
