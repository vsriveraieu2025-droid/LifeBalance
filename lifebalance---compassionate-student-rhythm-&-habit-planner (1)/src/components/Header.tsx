import React, { useState } from 'react';
import { ActiveScreen } from '../types';
import { useAuth } from '../context/AuthContext';

interface HeaderProps {
  activeScreen: ActiveScreen;
  onNavigate: (screen: ActiveScreen) => void;
  onOpenNewCommitment: () => void;
  onOpenOnboarding: () => void;
  onOpenAuthModal?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeScreen,
  onNavigate,
  onOpenNewCommitment,
  onOpenOnboarding,
  onOpenAuthModal,
}) => {
  const { user, isConfigured } = useAuth();
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { id: ActiveScreen; label: string }[] = [
    { id: 'today', label: 'Today' },
    { id: 'week', label: 'Week' },
    { id: 'review', label: 'Review' },
    { id: 'settings', label: 'Settings' },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#f8f9ff]/85 backdrop-blur-md border-b border-[#ccd5e8] shadow-[0_1px_8px_rgba(6,30,84,0.03)]">
      <div className="h-[72px] max-w-[1140px] mx-auto px-6 flex items-center justify-between gap-4">
        {/* Brand & Nav */}
        <div className="flex items-center gap-6 lg:gap-8">
          <button
            onClick={() => onNavigate('today')}
            className="flex items-center gap-2.5 text-left group focus:outline-none"
          >
            <img
              alt="LifeBalance Logo"
              className="h-8 w-auto object-contain transition-transform group-hover:scale-105"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCRKR5lgoWyyr1FUS9Ncx7GQc4JkLld-Ay3T-hrkTtGMcnWTuA2rhUbn-d44tXp8amDPWltNbZleRY0563WA-dZ6Pvrwq6hDRfI9phO9P-bTH48W-mGWAesvYNkB_fU68qHi0_rEqrRie5GQfqZG3KD-tSsZL9F4j5uEJA5SquJghJaHCT5_Pi2EQp1gF3TQSdk2FJ3dxoOmcVRExyzILo6VZRrn9KurYYjvFbI3T_PNtZv_RtzvdzE4g"
            />
            <span className="font-bold text-xl text-[#17213b] tracking-tight">
              LifeBalance
            </span>
          </button>

          {/* Desktop Nav Items */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`px-4 py-1.5 rounded-full font-bold text-sm transition-all duration-200 ${
                    isActive
                      ? 'bg-[#1557d5] text-[#f8fbff] shadow-sm'
                      : 'text-[#434654] hover:bg-[#e7e8ef] hover:text-[#17213b]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-3 sm:gap-4">
          {/* Supabase status / Magic Link Button */}
          {onOpenAuthModal && (
            <button
              onClick={onOpenAuthModal}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all border ${
                user
                  ? 'bg-[#beead3]/40 border-[#beead3] text-[#3e6654] hover:bg-[#beead3]/70'
                  : isConfigured
                  ? 'bg-[#dbe1ff]/60 border-[#dbe1ff] text-[#0040aa] hover:bg-[#dbe1ff]'
                  : 'bg-white border-[#ccd5e8] text-[#56627a] hover:bg-[#f2f3fa]'
              }`}
              type="button"
            >
              <span className="material-symbols-outlined text-[16px]">
                {user ? 'verified_user' : isConfigured ? 'lock' : 'cloud_off'}
              </span>
              <span>{user ? user.email?.split('@')[0] : isConfigured ? 'Sign In' : 'Cloud Setup'}</span>
            </button>
          )}

          {/* Current Date Badge */}
          <div className="hidden lg:flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#ccd5e8] shadow-[0_2px_6px_rgba(6,30,84,0.04)]">
            <span className="w-2 h-2 rounded-full bg-[#3e6654]"></span>
            <span className="font-extrabold text-xs text-[#56627a] tracking-wide">
              Wednesday, Oct 24
            </span>
          </div>

          {/* New Commitment Button */}
          <button
            onClick={onOpenNewCommitment}
            className="inline-flex items-center justify-center px-4 sm:px-5 py-2 rounded-full bg-[#1557d5] hover:bg-[#0b3e9e] text-[#f8fbff] font-bold text-sm shadow-[0_6px_18px_rgba(21,87,213,0.24)] hover:shadow-[0_10px_24px_rgba(11,62,158,0.32)] hover:-translate-y-0.5 active:translate-y-0.5 transition-all"
            type="button"
          >
            <span className="material-symbols-outlined text-[18px] mr-1.5">add</span>
            <span className="hidden sm:inline">New Commitment</span>
            <span className="sm:hidden">Add</span>
          </button>

          {/* Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              className="relative flex items-center p-0.5 rounded-full focus:outline-none focus:ring-2 focus:ring-[#1557d5]/50"
              aria-label="User profile menu"
            >
              <img
                alt="Maya Lin"
                className="w-8 h-8 rounded-full object-cover ring-1 ring-[#ccd5e8]"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBI0q2BH9z6GNJ4fewQtaCNf5neIgJDamALDVevCBPnt7NiItVlzv8D1VC-NC0dRSA7qa03ga51vpKpg3gGuv4XeUlacpES4kVrGYI7zbYhpaMU6M21o3iz7dqKeqj9AHS9lFLBnVLiPlyIDpkFX2cG2IU-AWFvXnbsF2aJhItA-WhUr5mskemw1wttLjrE4V0_6Q_dXnCi-zv9Ii6yKxFfGDn5tL6cUf5N6KQAA6z1Ce8SD8vdWPq2uw"
              />
              <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ring-2 ring-white ${
                user ? 'bg-[#3e6654]' : 'bg-[#a5d0ba]'
              }`}></span>
            </button>

            {profileDropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setProfileDropdownOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white p-3 shadow-xl border border-[#ccd5e8] z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="p-2 border-b border-[#ecedf4]">
                    <p className="font-bold text-sm text-[#17213b]">
                      {user ? user.email : 'Maya Lin'}
                    </p>
                    <p className="text-xs text-[#56627a] mt-0.5">
                      {user ? 'Supabase Auth User • RLS' : 'Cognitive Science & CS Major'}
                    </p>
                    <span className="inline-block mt-1.5 px-2 py-0.5 rounded-full bg-[#dbe1ff] text-[#00184a] text-[10px] font-bold">
                      {user ? 'Cloud Session Active' : 'Term Active • Week 43'}
                    </span>
                  </div>
                  <div className="py-1">
                    {onOpenAuthModal && (
                      <button
                        onClick={() => {
                          setProfileDropdownOpen(false);
                          onOpenAuthModal();
                        }}
                        className="w-full text-left px-3 py-2 text-xs font-semibold text-[#17213b] hover:bg-[#f2f3fa] rounded-xl flex items-center gap-2"
                      >
                        <span className="material-symbols-outlined text-[16px] text-[#1557d5]">lock</span>
                        {user ? 'Supabase Account Details' : 'Sign in with Magic Link'}
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        onOpenOnboarding();
                      }}
                      className="w-full text-left px-3 py-2 text-xs font-semibold text-[#17213b] hover:bg-[#f2f3fa] rounded-xl flex items-center gap-2"
                    >
                      <span className="material-symbols-outlined text-[16px] text-[#1557d5]">tune</span>
                      Onboarding & Habit Preferences
                    </button>
                    <button
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        onNavigate('settings');
                      }}
                      className="w-full text-left px-3 py-2 text-xs font-semibold text-[#17213b] hover:bg-[#f2f3fa] rounded-xl flex items-center gap-2"
                    >
                      <span className="material-symbols-outlined text-[16px] text-[#56627a]">settings</span>
                      Settings & Supabase Config
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>


          {/* Mobile hamburger button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-1.5 rounded-xl hover:bg-[#e7e8ef] text-[#17213b]"
            aria-label="Toggle navigation menu"
          >
            <span className="material-symbols-outlined text-[24px]">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile nav drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#ccd5e8] bg-white px-6 py-4 shadow-lg flex flex-col gap-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                onNavigate(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-4 py-2.5 rounded-xl font-bold text-sm ${
                activeScreen === item.id
                  ? 'bg-[#1557d5] text-[#f8fbff]'
                  : 'text-[#434654] hover:bg-[#f2f3fa]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2 border-t border-[#ecedf4] flex items-center justify-between gap-2">
            <span className="text-xs text-[#56627a] font-semibold">Wednesday, Oct 24</span>
            <div className="flex items-center gap-3">
              {onOpenAuthModal && (
                <button
                  type="button"
                  onClick={() => {
                    onOpenAuthModal();
                    setMobileMenuOpen(false);
                  }}
                  className="text-xs font-bold text-[#0040aa] underline"
                >
                  {user ? 'Account' : 'Sign In'}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  onOpenOnboarding();
                  setMobileMenuOpen(false);
                }}
                className="text-xs font-bold text-[#1557d5] underline"
              >
                Setup Wizard
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
