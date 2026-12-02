import React, { useState } from 'react';

interface ReviewScreenProps {
  onNavigateToWeek: () => void;
}

export const ReviewScreen: React.FC<ReviewScreenProps> = ({ onNavigateToWeek }) => {
  const [recommendationApplied, setRecommendationApplied] = useState(false);
  const [recommendationDismissed, setRecommendationDismissed] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [notes, setNotes] = useState<string[]>([
    'Finally stopped trying to study biochemistry at 9 PM after lab. Switching to a 30-minute campus walk with Maya on Thursday cleared my head so much more than forcing extra flashcards. Friday morning felt light.',
  ]);
  const [newNoteText, setNewNoteText] = useState('');
  const [isAddingNote, setIsAddingNote] = useState(false);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  const handleApplyRecommendation = () => {
    setRecommendationApplied(true);
    triggerToast('Recommendation applied! 4 study sessions shifted to 9:00 AM slots for next week.');
  };

  const handleAddNote = () => {
    if (!newNoteText.trim()) return;
    setNotes([newNoteText.trim(), ...notes]);
    setNewNoteText('');
    setIsAddingNote(false);
    triggerToast('Reflection added to your private semester journal.');
  };

  const handleExportSummary = () => {
    const summaryData = {
      term: 'Cycle 08 • Fall Term (Oct 15 - Oct 21)',
      completionRate: '84%',
      commitmentsCompleted: 21,
      commitmentsAdjusted: 4,
      restoredPenaltyFree: 1,
      deepStudyHours: 14.5,
      movementSessions: 4,
      avgSleep: '7.8 hrs',
      topInsight: 'You complete 40% more focused study tasks before 12:00 PM',
      reflections: notes,
    };
    const blob = new Blob([JSON.stringify(summaryData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lifebalance-weekly-review-cycle-08.json';
    a.click();
    URL.revokeObjectURL(url);
    triggerToast('Exported weekly summary JSON.');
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

      {/* Ambient decorative glow */}
      <div className="relative w-full">
        <div className="absolute -top-12 right-12 w-96 h-96 bg-[#dbe1ff]/30 rounded-full blur-3xl pointer-events-none -z-10" />
        <div className="absolute top-48 -left-10 w-80 h-80 bg-[#beead3]/40 rounded-full blur-3xl pointer-events-none -z-10" />

        {/* Section Header Block */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#beead3] text-[#436b58] font-extrabold text-xs">
                <span className="material-symbols-outlined text-[15px]">eco</span>
                GENTLE REVIEW
              </span>
              <span className="text-[11px] font-extrabold text-[#56627a] uppercase tracking-widest">
                Cycle 08 • Fall Term
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold text-[#17213b] tracking-tight leading-tight">
              Weekly Reflection: Oct 15 – Oct 21
            </h1>
            <p className="text-base sm:text-lg text-[#56627a] max-w-2xl font-normal leading-relaxed">
              Celebrating flexible progress and sustainable rhythms. No punitive streaks, just
              compassionate clarity for the days ahead.
            </p>
          </div>

          {/* Action pill controls */}
          <div className="flex items-center gap-2 self-start md:self-end shrink-0">
            <button
              onClick={() => triggerToast('Loaded previous cycle metrics (Oct 08 - Oct 14).')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#ecedf4] hover:bg-[#e7e8ef] text-[#17213b] font-bold text-xs sm:text-sm transition-all"
              type="button"
            >
              <span className="material-symbols-outlined text-[18px]">chevron_left</span>
              <span>Previous Week</span>
            </button>
            <button
              onClick={handleExportSummary}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white shadow-sm hover:shadow-md text-[#17213b] font-bold text-xs sm:text-sm border border-[#ccd5e8]/40 transition-all"
              type="button"
            >
              <span className="material-symbols-outlined text-[18px]">share</span>
              <span>Export Summary</span>
            </button>
          </div>
        </div>

        {/* Top Bento: High-Level Metrics Summary (3 columns) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-8">
          {/* Bento 1: Completion & Flexibility (5 cols) */}
          <div className="md:col-span-5 bg-white rounded-[26px] p-6 sm:p-8 shadow-[0_14px_34px_-4px_rgba(6,30,84,0.08),0_4px_12px_-2px_rgba(6,30,84,0.03)] border border-[#ccd5e8]/40 flex flex-col justify-between hover:-translate-y-1 transition-all duration-300">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-extrabold text-[#56627a] uppercase tracking-wider">
                  Completion & Flexibility
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#c0ecd5] text-[#002115] font-extrabold text-xs">
                  +6% vs last week
                </span>
              </div>
              <div className="flex items-baseline gap-2 mb-1">
                <span className="text-5xl sm:text-6xl font-extrabold text-[#17213b] tracking-tight">
                  84%
                </span>
                <span className="text-base sm:text-lg font-bold text-[#56627a]">
                  plan fulfilled
                </span>
              </div>
              <p className="text-sm text-[#434654] mb-6 leading-relaxed">
                High intentionality across academic milestones while honoring necessary pacing adjustments.
              </p>
            </div>

            <div className="space-y-3 bg-[#f8f9ff] rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs sm:text-sm font-semibold">
                <div className="flex items-center gap-2 text-[#17213b]">
                  <span className="w-3 h-3 rounded-full bg-[#1557d5]" />
                  <span>Completed as planned</span>
                </div>
                <span className="font-bold text-[#17213b]">21 commitments</span>
              </div>

              <div className="flex items-center justify-between text-xs sm:text-sm font-semibold">
                <div className="flex items-center gap-2 text-[#17213b]">
                  <span className="w-3 h-3 rounded-full bg-[#3e6654]" />
                  <span>Gently adjusted / downscaled</span>
                </div>
                <span className="font-bold text-[#3e6654]">4 adjusted</span>
              </div>

              <div className="flex items-center justify-between text-xs sm:text-sm font-semibold">
                <div className="flex items-center gap-2 text-[#56627a]">
                  <span className="w-3 h-3 rounded-full bg-[#ccd5e8]" />
                  <span>Rest prioritized (penalty-free)</span>
                </div>
                <span className="font-bold text-[#56627a]">1 release</span>
              </div>

              {/* Segmented stacked progress bar */}
              <div className="w-full h-3 rounded-full bg-[#ecedf4] flex overflow-hidden mt-1">
                <div className="h-full bg-[#1557d5]" style={{ width: '80.7%' }} />
                <div className="h-full bg-[#3e6654]" style={{ width: '15.4%' }} />
                <div className="h-full bg-[#ccd5e8]" style={{ width: '3.9%' }} />
              </div>
            </div>
          </div>

          {/* Bento 2: Mood & Energy Harmony (4 cols) */}
          <div className="md:col-span-4 bg-white rounded-[26px] p-6 sm:p-8 shadow-[0_14px_34px_-4px_rgba(6,30,84,0.08),0_4px_12px_-2px_rgba(6,30,84,0.03)] border border-[#ccd5e8]/40 flex flex-col justify-between hover:-translate-y-1 transition-all duration-300">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-extrabold text-[#56627a] uppercase tracking-wider">
                  Internal Harmony
                </span>
                <span className="w-2.5 h-2.5 rounded-full bg-[#e9c34c]" />
              </div>
              <span className="text-xl sm:text-2xl font-bold text-[#17213b] block mb-1">
                Steady & Calm
              </span>
              <p className="text-xs sm:text-sm text-[#56627a] mb-4">
                Morning energy peaked consistently between 08:30 AM and 11:30 AM.
              </p>
            </div>

            <div className="bg-[#f8f9ff] rounded-2xl p-4">
              {/* Inline Sparkline Curve Chart */}
              <div className="h-24 w-full flex flex-col justify-end">
                <svg
                  className="w-full h-20 overflow-visible"
                  fill="none"
                  preserveAspectRatio="none"
                  viewBox="0 0 240 70"
                >
                  <defs>
                    <linearGradient id="energyFill" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#1557d5" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#1557d5" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0 50 Q 20 20, 45 15 T 90 28 T 135 12 T 180 38 T 240 22 L 240 70 L 0 70 Z"
                    fill="url(#energyFill)"
                  />
                  <path
                    d="M0 50 Q 20 20, 45 15 T 90 28 T 135 12 T 180 38 T 240 22"
                    fill="none"
                    stroke="#1557d5"
                    strokeLinecap="round"
                    strokeWidth="3"
                  />
                  <circle className="fill-[#0040aa] stroke-white" cx="45" cy="15" r="4" strokeWidth="2" />
                  <circle className="fill-[#0040aa] stroke-white" cx="135" cy="12" r="4" strokeWidth="2" />
                  <circle className="fill-[#3e6654] stroke-white" cx="240" cy="22" r="4" strokeWidth="2" />
                </svg>

                <div className="flex justify-between items-center text-[11px] font-extrabold text-[#56627a] mt-2 uppercase tracking-wide">
                  <span>Mon</span>
                  <span>Wed</span>
                  <span>Fri</span>
                  <span>Sun</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 mt-3 pt-2 text-[#434654] text-xs font-semibold">
              <span className="material-symbols-outlined text-[18px] text-[#745b00]">wb_sunny</span>
              <span>Zero high-stress crashes reported</span>
            </div>
          </div>

          {/* Bento 3: Gentle Adaptability Streak Badge (3 cols) */}
          <div className="md:col-span-3 bg-[#f2f3fa] rounded-[26px] p-6 sm:p-8 shadow-[0_14px_34px_-4px_rgba(6,30,84,0.06)] border border-[#ccd5e8]/40 flex flex-col justify-between hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
            <div className="absolute -right-6 -bottom-6 w-32 h-32 rounded-full bg-[#c0ecd5]/50 pointer-events-none" />
            <div className="relative z-10">
              <div className="w-12 h-12 rounded-2xl bg-[#beead3] text-[#436b58] flex items-center justify-center mb-4 shadow-sm">
                <span className="material-symbols-outlined text-[28px]">self_improvement</span>
              </div>
              <span className="text-xs font-extrabold text-[#3e6654] uppercase tracking-widest block mb-1">
                Consistency Badge
              </span>
              <h2 className="text-xl font-bold text-[#17213b] tracking-tight mb-2">
                Gentle Adaptability
              </h2>
              <div className="inline-block px-3 py-1 rounded-full bg-white text-[#0040aa] text-xs font-extrabold shadow-sm mb-3">
                🔥 3 Weeks Mindful
              </div>
              <p className="text-xs text-[#434654] leading-relaxed">
                You listened to your natural energy cycles and rescheduled when needed, protecting
                yourself from semester burnout.
              </p>
            </div>

            <div className="relative z-10 pt-4">
              <div className="flex items-center gap-1.5 text-[#3e6654] text-xs font-extrabold uppercase tracking-wider">
                <span className="material-symbols-outlined text-[16px]">verified</span>
                <span>Compassionate Flow</span>
              </div>
            </div>
          </div>
        </div>

        {/* Middle Bento Row: Life Area Breakdown & Explainable AI Recommendation */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
          {/* Life Area Breakdown Cards (7 cols) */}
          <div className="lg:col-span-7 bg-white rounded-[26px] p-6 sm:p-8 shadow-[0_14px_34px_-4px_rgba(6,30,84,0.08),0_4px_12px_-2px_rgba(6,30,84,0.03)] border border-[#ccd5e8]/40 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <div>
                  <span className="text-xs font-extrabold text-[#56627a] uppercase tracking-wider block">
                    Balance Distribution
                  </span>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#17213b]">
                    Pillars of Well-Being
                  </h2>
                </div>
                <span className="text-xs sm:text-sm font-bold text-[#0040aa]">
                  4 Areas Harmonized
                </span>
              </div>

              <p className="text-xs sm:text-sm text-[#434654] mb-6">
                Progression across your core semester intentions. All four quadrants met baseline restorative thresholds.
              </p>

              {/* Area Items */}
              <div className="space-y-3.5">
                {/* Pillar 1: Study */}
                <div className="bg-[#f8f9ff] rounded-2xl p-4 transition-all hover:bg-[#f2f3fa]">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#b9ddff]/50 text-[#0b3e9e] flex items-center justify-center">
                        <span className="material-symbols-outlined text-[18px]">menu_book</span>
                      </div>
                      <span className="text-sm font-bold text-[#17213b]">
                        Deep Study & Lab Work
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#56627a]">14.5 / 16 hrs</span>
                      <span className="px-2 py-0.5 rounded-full bg-[#b9ddff] text-[#0b3e9e] text-xs font-extrabold">
                        92%
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#ecedf4] overflow-hidden">
                    <div className="h-full bg-[#1557d5] rounded-full" style={{ width: '92%' }} />
                  </div>
                </div>

                {/* Pillar 2: Movement */}
                <div className="bg-[#f8f9ff] rounded-2xl p-4 transition-all hover:bg-[#f2f3fa]">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#c0ecd5] text-[#436b58] flex items-center justify-center">
                        <span className="material-symbols-outlined text-[18px]">directions_run</span>
                      </div>
                      <span className="text-sm font-bold text-[#17213b]">
                        Movement & Outdoor Air
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#56627a]">4 of 5 sessions</span>
                      <span className="px-2 py-0.5 rounded-full bg-[#c0ecd5] text-[#3e6654] text-xs font-extrabold">
                        80%
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#ecedf4] overflow-hidden">
                    <div className="h-full bg-[#3e6654] rounded-full" style={{ width: '80%' }} />
                  </div>
                </div>

                {/* Pillar 3: Rest & Sleep */}
                <div className="bg-[#f8f9ff] rounded-2xl p-4 transition-all hover:bg-[#f2f3fa]">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#dbe1ff] text-[#0040aa] flex items-center justify-center">
                        <span className="material-symbols-outlined text-[18px]">bedtime</span>
                      </div>
                      <span className="text-sm font-bold text-[#17213b]">Rest & Quality Sleep</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#56627a]">7.8 hrs avg / night</span>
                      <span className="px-2 py-0.5 rounded-full bg-[#dbe1ff] text-[#0040aa] text-xs font-extrabold">
                        88%
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#ecedf4] overflow-hidden">
                    <div className="h-full bg-[#0040aa] rounded-full" style={{ width: '88%' }} />
                  </div>
                </div>

                {/* Pillar 4: Social & Recharge */}
                <div className="bg-[#f8f9ff] rounded-2xl p-4 transition-all hover:bg-[#f2f3fa]">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#ffe2dd] text-[#b12b58] flex items-center justify-center">
                        <span className="material-symbols-outlined text-[18px]">nature_people</span>
                      </div>
                      <span className="text-sm font-bold text-[#17213b]">
                        Social Connection & Recharge
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#56627a]">3 planned moments</span>
                      <span className="px-2 py-0.5 rounded-full bg-[#ffe2dd] text-[#b12b58] text-xs font-extrabold">
                        75%
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#ecedf4] overflow-hidden">
                    <div className="h-full bg-[#f47a6d] rounded-full" style={{ width: '75%' }} />
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 mt-2 flex items-center justify-between text-xs text-[#56627a] font-semibold border-t border-[#ecedf4]">
              <span>Weekly target: 30 intentional hours</span>
              <span className="text-[#3e6654] font-bold">Achieved: 27.2 hours</span>
            </div>
          </div>

          {/* Signature Explainable Recommendation Card (Sun Yellow) */}
          <div
            className={`lg:col-span-5 bg-[#ffe089] text-[#17213b] rounded-[26px] p-6 sm:p-8 shadow-[0_18px_36px_rgba(203,167,50,0.18)] flex flex-col justify-between relative overflow-hidden transition-all duration-300 ${
              recommendationDismissed ? 'opacity-50 grayscale' : ''
            }`}
          >
            <div className="absolute -right-8 -top-8 w-44 h-44 rounded-full bg-[#cba732]/20 blur-xl pointer-events-none" />

            <div>
              {/* Header Badge */}
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#17213b] text-[#ffe089] text-xs font-extrabold tracking-wide">
                  <span className="material-symbols-outlined text-[16px] text-[#ffe089]">
                    auto_awesome
                  </span>
                  AI PATTERN INSIGHT
                </span>
                <span className="text-[#17213b]/60 text-[11px] font-extrabold uppercase tracking-wider">
                  Based on 14 days
                </span>
              </div>

              {/* Headline */}
              <h2 className="text-xl sm:text-2xl font-bold text-[#17213b] leading-tight mb-2">
                You complete 40% more focused study tasks before 12:00 PM.
              </h2>

              {/* Body */}
              <p className="text-xs sm:text-sm text-[#17213b]/85 leading-relaxed mb-5">
                When studying is scheduled after 3 PM, tasks are adjusted more often. Moving your
                hardest coursework to morning slots could create calmer afternoons and reduce late-day fatigue.
              </p>

              {/* Visual Mini Metric */}
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 mb-5 text-[#17213b]">
                <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                  <span>Morning Focus Completion</span>
                  <span className="font-bold text-[#0040aa]">94% Success</span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#e7e8ef] overflow-hidden mb-3">
                  <div className="h-full bg-[#1557d5] rounded-full" style={{ width: '94%' }} />
                </div>

                <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                  <span>Afternoon Focus Completion</span>
                  <span className="font-bold text-[#56627a]">54% (Adjusted often)</span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#e7e8ef] overflow-hidden">
                  <div className="h-full bg-[#cba732] rounded-full" style={{ width: '54%' }} />
                </div>
              </div>
            </div>

            {/* Interactive CTA Actions */}
            <div className="space-y-2 pt-2">
              {recommendationApplied ? (
                <div className="p-3 bg-[#beead3] text-[#436b58] rounded-xl text-center text-xs font-bold animate-in fade-in flex items-center justify-center gap-2">
                  <span className="material-symbols-outlined text-[18px]">check_circle</span>
                  <span>Applied! Morning study blocks reserved for next week.</span>
                </div>
              ) : recommendationDismissed ? (
                <div className="p-3 bg-white/70 text-[#56627a] rounded-xl text-center text-xs font-bold">
                  Insight dismissed for this cycle.
                </div>
              ) : (
                <>
                  <button
                    onClick={handleApplyRecommendation}
                    className="w-full h-[50px] inline-flex items-center justify-center gap-2 rounded-full bg-[#1557d5] hover:bg-[#0b3e9e] text-white font-bold text-xs sm:text-sm shadow-[0_6px_18px_rgba(21,87,213,0.25)] hover:shadow-[0_10px_24px_rgba(11,62,158,0.35)] hover:-translate-y-0.5 active:translate-y-0.5 transition-all"
                    type="button"
                  >
                    <span className="material-symbols-outlined text-[19px]">schedule_send</span>
                    <span>Apply recommendation to next week's plan</span>
                  </button>

                  <button
                    onClick={() => setRecommendationDismissed(true)}
                    className="w-full h-[40px] inline-flex items-center justify-center rounded-full text-[#17213b]/80 hover:text-[#17213b] hover:bg-white/40 font-bold text-xs transition-all"
                    type="button"
                  >
                    Dismiss / Keep as is
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Bento: Gratitude & Quick Reflection Note + Pacing Summary */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Gratitude / Quick Reflection Note Card (8 cols) */}
          <div className="md:col-span-8 bg-white rounded-[26px] p-6 sm:p-8 shadow-[0_14px_34px_-4px_rgba(6,30,84,0.08),0_4px_12px_-2px_rgba(6,30,84,0.03)] border border-[#ccd5e8]/40 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#f47a6d] text-[24px]">favorite</span>
                  <span className="text-xs font-extrabold text-[#56627a] uppercase tracking-wider">
                    Mindful Journaling
                  </span>
                </div>
                <span className="text-xs font-bold text-[#56627a]">Oct 21, 8:45 PM</span>
              </div>

              <h2 className="text-xl sm:text-2xl font-bold text-[#17213b] mb-4">
                What felt best this week?
              </h2>

              {/* Sample User Reflection Entries */}
              <div className="space-y-3 mb-4">
                {notes.map((note, idx) => (
                  <div
                    key={idx}
                    className="bg-[#f8f9ff] rounded-2xl p-4 sm:p-5 border-l-4 border-l-[#3e6654]"
                  >
                    <p className="text-sm sm:text-base text-[#17213b] italic leading-relaxed">
                      "{note}"
                    </p>
                  </div>
                ))}
              </div>

              {/* Tags applied */}
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#beead3] text-[#436b58] text-xs font-extrabold">
                  <span className="material-symbols-outlined text-[14px]">nature</span> Outdoor walks
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#ffe2dd] text-[#17213b] text-xs font-extrabold">
                  <span className="material-symbols-outlined text-[14px]">group</span> Friend connection
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#b9ddff] text-[#17213b] text-xs font-extrabold">
                  <span className="material-symbols-outlined text-[14px]">wb_twilight</span> Morning rhythm
                </span>
              </div>

              {/* Add Note Input Area */}
              {isAddingNote && (
                <div className="mb-4 p-3 bg-[#f2f3fa] rounded-2xl flex flex-col gap-2">
                  <textarea
                    rows={2}
                    value={newNoteText}
                    onChange={(e) => setNewNoteText(e.target.value)}
                    placeholder="Reflect on an adjustment, pacing win, or restorative moment..."
                    className="w-full bg-white p-3 rounded-xl border border-[#ccd5e8] text-sm focus:outline-none focus:ring-2 focus:ring-[#1557d5]"
                  />
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => setIsAddingNote(false)}
                      className="px-3 py-1.5 text-xs font-bold text-[#56627a] hover:bg-white rounded-lg"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleAddNote}
                      className="px-4 py-1.5 text-xs font-bold bg-[#1557d5] text-white rounded-lg hover:bg-[#0b3e9e]"
                    >
                      Save Reflection
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom action row */}
            <div className="flex items-center justify-between pt-3 border-t border-[#ecedf4]">
              <div className="flex items-center gap-2 text-[#56627a] text-xs font-semibold">
                <span className="material-symbols-outlined text-[18px] text-[#3e6654]">check_circle</span>
                <span>Recorded in your Private Semester Log</span>
              </div>
              {!isAddingNote && (
                <button
                  onClick={() => setIsAddingNote(true)}
                  className="inline-flex items-center gap-1 text-[#1557d5] hover:text-[#0b3e9e] text-xs font-extrabold"
                  type="button"
                >
                  <span className="material-symbols-outlined text-[16px]">edit_note</span>
                  <span>Add note</span>
                </button>
              )}
            </div>
          </div>

          {/* Weekly Pacing & Next Cycle Warmup (4 cols) */}
          <div className="md:col-span-4 bg-white rounded-[26px] p-6 sm:p-8 shadow-[0_14px_34px_-4px_rgba(6,30,84,0.08),0_4px_12px_-2px_rgba(6,30,84,0.03)] border border-[#ccd5e8]/40 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-extrabold text-[#56627a] uppercase tracking-wider">
                  Next Horizon
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#dbe1ff] text-[#0040aa] text-xs font-extrabold">
                  Starts Monday
                </span>
              </div>

              <h2 className="text-lg sm:text-xl font-bold text-[#17213b] mb-1">
                Ready for Next Week?
              </h2>
              <p className="text-xs sm:text-sm text-[#434654] mb-5 leading-relaxed">
                Your recurring habits are primed. Review commitments and tweak capacity before classes begin.
              </p>

              <div className="space-y-2.5 mb-6">
                <div className="flex items-center justify-between p-3 rounded-xl bg-[#f8f9ff]">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#0040aa]" />
                    <span className="text-xs font-semibold text-[#17213b]">Target Study Slots</span>
                  </div>
                  <span className="text-xs font-extrabold text-[#17213b]">14 Sessions</span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-[#f8f9ff]">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#3e6654]" />
                    <span className="text-xs font-semibold text-[#17213b]">Buffer / Rest Periods</span>
                  </div>
                  <span className="text-xs font-extrabold text-[#17213b]">6 Guaranteed</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                triggerToast('Week ahead finalized and synced to your schedule.');
                onNavigateToWeek();
              }}
              className="w-full h-[50px] inline-flex items-center justify-center gap-2 rounded-full bg-[#17213b] hover:bg-black text-white font-bold text-xs sm:text-sm transition-all"
              type="button"
            >
              <span>Finalize Week Ahead</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
