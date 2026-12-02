import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSettings?: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onOpenSettings }) => {
  const { user, isConfigured, signInWithMagicLink, signOut } = useAuth();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSendLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || submitting) return;
    setSubmitting(true);
    setErrorMsg(null);

    try {
      const { error } = await signInWithMagicLink(email.trim());
      if (error) {
        setErrorMsg(error.message || 'Unable to send magic link.');
      } else {
        setSent(true);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unexpected error while calling Supabase Auth.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-2xl relative border border-[#ccd5e8]/50">
        <div className="flex items-center justify-between pb-4 border-b border-[#ecedf4]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#dbe1ff] text-[#1557d5] flex items-center justify-center font-bold">
              <span className="material-symbols-outlined text-[20px]">lock</span>
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#17213b]">
                {user ? 'Account Session' : 'Sign in with Magic Link'}
              </h2>
              <p className="text-xs text-[#56627a]">Passwordless Supabase Auth</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign-in modal"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#56627a] hover:bg-[#ecedf4]"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="mt-5">
          {user ? (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#beead3]/30 border border-[#beead3] flex items-center gap-3">
                <span className="material-symbols-outlined text-[#3e6654] text-[24px]">verified_user</span>
                <div>
                  <p className="text-xs font-bold text-[#17213b]">Signed in as</p>
                  <p className="text-sm font-semibold text-[#3e6654] truncate">{user.email}</p>
                </div>
              </div>
              <div className="text-xs text-[#56627a] space-y-1 bg-[#f8f9ff] p-3 rounded-xl border border-[#ccd5e8]/50">
                <p><strong>Auth ID:</strong> <span className="font-mono text-[11px]">{user.id}</span></p>
                <p><strong>Row Level Security:</strong> Active (Queries isolated to <span className="font-mono">auth.uid()</span>)</p>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-bold text-[#56627a] hover:bg-[#f2f3fa] rounded-full"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await signOut();
                    onClose();
                  }}
                  className="px-5 py-2 text-xs font-bold bg-[#ffdad6] text-[#a52b21] hover:bg-[#ffdad6]/80 rounded-full"
                >
                  Sign Out
                </button>
              </div>
            </div>
          ) : !isConfigured ? (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#ffe089]/30 border border-[#ffe089] text-[#241a00] text-xs">
                <div className="flex items-center gap-2 font-bold mb-1">
                  <span className="material-symbols-outlined text-[18px]">info</span>
                  <span>Supabase Connection Needed</span>
                </div>
                <p className="leading-relaxed">
                  To use Supabase Auth and save your schedule to the cloud, configure your <strong>Project URL</strong> and <strong>Publishable Anon Key</strong> in <strong>Settings</strong> or your <strong>.env</strong> file.
                </p>
              </div>
              <p className="text-xs text-[#56627a]">
                You can currently explore the app in local mode. All changes will stay safely in your browser.
              </p>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-bold text-[#56627a] hover:bg-[#f2f3fa] rounded-full"
                >
                  Stay in Local Mode
                </button>
                {onOpenSettings && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenSettings();
                    }}
                    className="px-5 py-2 text-xs font-bold bg-[#1557d5] text-white hover:bg-[#0b3e9e] rounded-full"
                  >
                    Go to Settings
                  </button>
                )}
              </div>
            </div>
          ) : sent ? (
            <div className="space-y-4 text-center py-2">
              <div className="w-12 h-12 rounded-full bg-[#beead3] text-[#3e6654] mx-auto flex items-center justify-center">
                <span className="material-symbols-outlined text-[28px]">mark_email_read</span>
              </div>
              <div>
                <h3 className="font-bold text-[#17213b] text-base">Check your email</h3>
                <p className="text-xs text-[#56627a] mt-1">
                  We sent a passwordless sign-in link to <strong>{email}</strong>.
                </p>
              </div>
              <div className="p-3 bg-[#f8f9ff] border border-[#ccd5e8]/50 rounded-xl text-left text-xs text-[#56627a] space-y-1">
                <p className="font-semibold text-[#17213b]">
                  Redirect target set to current app origin:
                </p>
                <p className="font-mono text-[11px] text-[#0040aa] break-all bg-white px-2 py-1 rounded border border-[#ccd5e8]/40">
                  {typeof window !== 'undefined' ? window.location.origin : 'Current Origin'}
                </p>
                <p className="text-[11px] text-[#56627a]">
                  Make sure this URL is added under your <strong>Supabase Dashboard &rarr; Authentication &rarr; URL Configuration &rarr; Redirect URLs</strong>.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSent(false);
                  setEmail('');
                }}
                className="text-xs font-bold text-[#1557d5] hover:underline"
              >
                Send to a different email
              </button>
            </div>
          ) : (
            <form onSubmit={handleSendLink} className="space-y-4">
              <p className="text-xs text-[#56627a]">
                Enter your university or personal email address. We'll send a passwordless magic link to log you in without requiring a password.
              </p>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-[#ffdad6] text-[#a52b21] text-xs font-semibold">
                  {errorMsg}
                </div>
              )}

              <div>
                <label className="text-xs font-extrabold text-[#17213b] uppercase tracking-wider block mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@university.edu"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#ccd5e8] text-sm text-[#17213b] focus:outline-none focus:ring-2 focus:ring-[#1557d5]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-bold text-[#56627a] hover:bg-[#f2f3fa] rounded-full"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2 text-xs font-bold bg-[#1557d5] hover:bg-[#0b3e9e] text-white rounded-full shadow-md disabled:opacity-50"
                >
                  {submitting ? 'Sending...' : 'Send Magic Link'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
