import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-white border-t border-[#ccd5e8] py-6 mt-auto">
      <div className="max-w-[1140px] mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-[#56627a] text-xs font-semibold">
          <span className="material-symbols-outlined text-[18px] text-[#1557d5]">spa</span>
          <span>Flexible accountability • Progress over perfection</span>
        </div>
        <div className="flex items-center gap-6 text-[#56627a] text-xs font-semibold">
          <span>Supportive pacing for student life</span>
          <span>© LifeBalance</span>
        </div>
      </div>
    </footer>
  );
};
