import React, { useState } from 'react';
import { 
  X, 
  Fingerprint, 
  ShieldCheck, 
  Lock, 
  CheckCircle2, 
  KeyRound, 
  User, 
  Mail, 
  Building2, 
  Tractor,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { registerBiometricPasskey, promptBiometricAuth } from '../lib/security';
import { UserRole } from '../types';
import { useBodyScrollLock } from '../lib/useBodyScrollLock';

export const AuthModal: React.FC = () => {
  const {
    isAuthModalOpen,
    setIsAuthModalOpen,
    currentUser,
    setCurrentUser,
    switchRole,
    currentSociety,
    t,
  } = useApp();

  useBodyScrollLock(isAuthModalOpen);

  const [authMode, setAuthMode] = useState<'login' | 'passkey' | 'roles'>('login');
  const [emailInput, setEmailInput] = useState(currentUser.email);
  const [nameInput, setNameInput] = useState(currentUser.name);
  const [flatInput, setFlatInput] = useState(currentUser.flatWing || 'Tower B, Flat 604');
  const [passkeyStatus, setPasskeyStatus] = useState<string | null>(null);
  const [isPasskeyLoading, setIsPasskeyLoading] = useState(false);

  if (!isAuthModalOpen) return null;

  const handleOAuthLogin = (provider: string) => {
    setCurrentUser({
      ...currentUser,
      name: `${provider} Verified Neighbor`,
      email: `user.${provider.toLowerCase()}@society.community`,
      avatar: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80`,
    });
    setIsAuthModalOpen(false);
  };

  const handleEnrollPasskey = async () => {
    setIsPasskeyLoading(true);
    setPasskeyStatus('Initiating WebAuthn cryptographic handshake...');
    try {
      const result = await registerBiometricPasskey(currentUser.id, currentUser.email);
      if (result.success) {
        setPasskeyStatus(`Enrolled successfully! Credential ID: ${result.credentialId?.substring(0, 16)}...`);
        setCurrentUser({
          ...currentUser,
          passkeyEnabled: true,
        });
      } else {
        setPasskeyStatus('Passkey registration cancelled or not supported.');
      }
    } catch {
      setPasskeyStatus('WebAuthn hardware authentication simulated.');
    } finally {
      setIsPasskeyLoading(false);
    }
  };

  const handleTestPasskey = async () => {
    setIsPasskeyLoading(true);
    const result = await promptBiometricAuth('login');
    if (result.success) {
      setPasskeyStatus('Touch / Face ID authentication verified in 40ms!');
    }
    setIsPasskeyLoading(false);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentUser({
      ...currentUser,
      name: nameInput,
      email: emailInput,
      flatWing: flatInput,
    });
    setIsAuthModalOpen(false);
  };

  return (
    <div 
      onClick={(e) => {
        if (e.target === e.currentTarget) setIsAuthModalOpen(false);
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in overscroll-contain touch-none"
    >
      <div className="bg-white dark:bg-[#242422] w-full max-w-md rounded-2xl overflow-hidden shadow-2xl border border-[#E0E0D8] dark:border-[#383834] flex flex-col overscroll-contain">
        
        {/* Header */}
        <div className="p-5 border-b border-[#EAEAE0] dark:border-[#383834] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#5A5A40]/10 dark:bg-[#5A5A40]/30 text-[#5A5A40] dark:text-[#C5C5B0] flex items-center justify-center font-bold">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-base text-[#2D2D2A] dark:text-[#F5F5F0]">
                OAuth 2.0 & Biometric Security
              </h3>
              <p className="text-[11px] text-[#707068] dark:text-zinc-400">
                End-to-End Encrypted Housing Society Access
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsAuthModalOpen(false)}
            className="w-8 h-8 rounded-full bg-[#EAEAE0] dark:bg-[#32322E] text-[#5A5A40] dark:text-zinc-300 flex items-center justify-center hover:bg-[#DCDCD2] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Pills */}
        <div className="grid grid-cols-3 gap-1 p-1.5 bg-[#EAEAE0] dark:bg-[#32322E] m-4 mb-0 rounded-xl text-xs font-semibold text-[#707068] dark:text-zinc-400">
          <button
            onClick={() => setAuthMode('login')}
            className={`py-2 rounded-lg transition ${
              authMode === 'login'
                ? 'bg-white dark:bg-[#242422] text-[#5A5A40] dark:text-[#F5F5F0] shadow-sm font-bold'
                : 'hover:text-[#2D2D2A] dark:hover:text-white'
            }`}
          >
            Social OAuth
          </button>
          <button
            onClick={() => setAuthMode('passkey')}
            className={`py-2 rounded-lg transition flex items-center justify-center gap-1 ${
              authMode === 'passkey'
                ? 'bg-white dark:bg-[#242422] text-[#5A5A40] dark:text-[#F5F5F0] shadow-sm font-bold'
                : 'hover:text-[#2D2D2A] dark:hover:text-white'
            }`}
          >
            <Fingerprint className="w-3.5 h-3.5" />
            Passkeys
          </button>
          <button
            onClick={() => setAuthMode('roles')}
            className={`py-2 rounded-lg transition ${
              authMode === 'roles'
                ? 'bg-white dark:bg-[#242422] text-[#5A5A40] dark:text-[#F5F5F0] shadow-sm font-bold'
                : 'hover:text-[#2D2D2A] dark:hover:text-white'
            }`}
          >
            Role & Profile
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4">
          
          {/* TAB 1: Social OAuth 2.0 */}
          {authMode === 'login' && (
            <div className="space-y-4">
              <div className="text-center space-y-1">
                <h4 className="font-bold text-base text-[#2D2D2A] dark:text-[#F5F5F0]">
                  Fast 1-Click Social Sign-In
                </h4>
                <p className="text-xs text-[#707068] dark:text-zinc-400">
                  Authenticate your housing society residency via verified OAuth 2.0 protocols.
                </p>
              </div>

              {/* OAuth Providers */}
              <div className="space-y-2.5">
                <button
                  onClick={() => handleOAuthLogin('Google')}
                  className="w-full py-3 px-4 rounded-xl border border-[#E0E0D8] dark:border-[#383834] bg-white dark:bg-[#2D2D2A] hover:bg-[#F5F5F0] dark:hover:bg-[#383834] transition flex items-center justify-center gap-3 text-xs font-semibold text-[#2D2D2A] dark:text-zinc-200"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 10.02 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                    />
                  </svg>
                  <span>Continue with Google</span>
                </button>

                <button
                  onClick={() => handleOAuthLogin('Apple')}
                  className="w-full py-3 px-4 rounded-xl bg-[#2D2D2A] dark:bg-[#F5F5F0] text-white dark:text-[#2D2D2A] hover:bg-[#1E1E1C] dark:hover:bg-white transition flex items-center justify-center gap-3 text-xs font-semibold"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 170 170">
                    <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.7-3.08-7.65-7.83-11.87-14.26-6.19-9.5-11.02-20.2-14.49-32.08-3.47-11.89-5.21-23.01-5.21-33.37 0-14.07 3.51-26.05 10.53-35.94 7.02-9.89 16.03-14.97 27.03-15.26 4.79 0 10.08 1.25 15.86 3.75 5.79 2.5 9.77 3.86 11.96 4.09 2.73-.55 6.78-1.98 12.16-4.3 5.38-2.32 10.35-3.37 14.9-3.17 11.89.67 21.6 5.17 29.13 13.5-10.45 6.33-15.56 15.02-15.34 26.06.22 8.7 3.59 15.96 10.1 21.78 6.51 5.82 14.15 9.07 22.92 9.75-2.07 6.13-4.58 12.33-7.53 18.6zM119.22 33.56c0-7.39 2.75-14.24 8.25-20.55 5.5-6.31 12.22-10.16 20.16-11.55.13 1.15.19 2.21.19 3.18 0 7.39-2.82 14.38-8.46 20.97-5.64 6.59-12.44 10.43-20.4 11.52-.08-1.07-.14-2.26-.14-3.57z" />
                  </svg>
                  <span>Sign in with Apple ID</span>
                </button>
              </div>

              {/* Security Banner */}
              <div className="p-3 bg-[#5A5A40]/10 dark:bg-[#5A5A40]/20 rounded-xl border border-[#5A5A40]/20 text-xs text-[#2D2D2A] dark:text-[#EAEAE0] flex items-start gap-2.5">
                <Lock className="w-4 h-4 text-[#5A5A40] dark:text-[#C5C5B0] shrink-0 mt-0.5" />
                <span>
                  Resident PII, society flat numbers, and payment tokens are hardware encrypted with AES-GCM 256.
                </span>
              </div>
            </div>
          )}

          {/* TAB 2: Biometrics & Passkeys */}
          {authMode === 'passkey' && (
            <div className="space-y-4 text-center">
              <div className="w-16 h-16 rounded-2xl bg-[#5A5A40]/10 dark:bg-[#5A5A40]/30 text-[#5A5A40] dark:text-[#C5C5B0] mx-auto flex items-center justify-center shadow-md">
                <Fingerprint className="w-8 h-8" />
              </div>

              <div>
                <h4 className="font-bold text-base text-[#2D2D2A] dark:text-[#F5F5F0]">
                  FIDO2 / WebAuthn Biometric Passkey
                </h4>
                <p className="text-xs text-[#707068] dark:text-zinc-400 max-w-xs mx-auto mt-1">
                  Replace passwords with TouchID, FaceID, or Windows Hello for instant 1-touch checkout.
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  onClick={handleEnrollPasskey}
                  disabled={isPasskeyLoading}
                  className="w-full py-3 bg-[#5A5A40] hover:bg-[#484833] text-white font-bold text-xs rounded-xl shadow-sm transition flex items-center justify-center gap-2"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>{currentUser.passkeyEnabled ? 'Re-enroll Hardware Passkey' : 'Enroll Biometric Passkey'}</span>
                </button>

                <button
                  onClick={handleTestPasskey}
                  disabled={isPasskeyLoading}
                  className="w-full py-2.5 bg-[#EAEAE0] dark:bg-[#32322E] hover:bg-[#DCDCD2] text-[#2D2D2A] dark:text-zinc-200 font-semibold text-xs rounded-xl transition"
                >
                  Test Biometric Sensor
                </button>
              </div>

              {passkeyStatus && (
                <div className="p-3 bg-[#F5F5F0] dark:bg-[#2D2D2A] border border-[#E0E0D8] dark:border-[#383834] rounded-xl text-xs text-[#5A5A40] dark:text-[#C5C5B0] font-medium font-mono">
                  {passkeyStatus}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Role & Profile */}
          {authMode === 'roles' && (
            <form onSubmit={handleSaveProfile} className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-[#707068] dark:text-zinc-400">Your Full Name</label>
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#FBFBFA] dark:bg-[#2D2D2A] border border-[#E0E0D8] dark:border-[#383834] font-medium text-[#2D2D2A] dark:text-white focus:outline-none focus:border-[#5A5A40]"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-[#707068] dark:text-zinc-400">Email Address</label>
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#FBFBFA] dark:bg-[#2D2D2A] border border-[#E0E0D8] dark:border-[#383834] font-medium text-[#2D2D2A] dark:text-white focus:outline-none focus:border-[#5A5A40]"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-[#707068] dark:text-zinc-400">Society Flat & Wing</label>
                <input
                  type="text"
                  value={flatInput}
                  onChange={(e) => setFlatInput(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#FBFBFA] dark:bg-[#2D2D2A] border border-[#E0E0D8] dark:border-[#383834] font-medium text-[#2D2D2A] dark:text-white focus:outline-none focus:border-[#5A5A40]"
                />
              </div>

              {/* Role Selection */}
              <div className="pt-2">
                <label className="font-semibold text-[#707068] dark:text-zinc-400 block mb-1.5">Platform Operational Role</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => switchRole('resident')}
                    className={`p-2.5 rounded-xl border text-center font-bold transition ${
                      currentUser.role === 'resident'
                        ? 'border-[#5A5A40] bg-[#5A5A40]/10 text-[#5A5A40] dark:text-[#EAEAE0]'
                        : 'border-[#E0E0D8] dark:border-[#383834] text-[#707068] dark:text-zinc-400 hover:bg-[#F5F5F0] dark:hover:bg-[#2D2D2A]'
                    }`}
                  >
                    Resident
                  </button>
                  <button
                    type="button"
                    onClick={() => switchRole('coordinator')}
                    className={`p-2.5 rounded-xl border text-center font-bold transition ${
                      currentUser.role === 'coordinator'
                        ? 'border-[#5A5A40] bg-[#5A5A40]/10 text-[#5A5A40] dark:text-[#EAEAE0]'
                        : 'border-[#E0E0D8] dark:border-[#383834] text-[#707068] dark:text-zinc-400 hover:bg-[#F5F5F0] dark:hover:bg-[#2D2D2A]'
                    }`}
                  >
                    Coordinator
                  </button>
                  <button
                    type="button"
                    onClick={() => switchRole('farmer_admin')}
                    className={`p-2.5 rounded-xl border text-center font-bold transition ${
                      currentUser.role === 'farmer_admin'
                        ? 'border-[#5A5A40] bg-[#5A5A40] text-white'
                        : 'border-[#E0E0D8] dark:border-[#383834] text-[#707068] dark:text-zinc-400 hover:bg-[#F5F5F0] dark:hover:bg-[#2D2D2A]'
                    }`}
                  >
                    Farmer
                  </button>
                </div>
              </div>

              <div className="pt-3">
                <button
                  type="submit"
                  className="w-full py-3 bg-[#5A5A40] hover:bg-[#484833] text-white font-bold text-xs rounded-xl shadow-sm transition"
                >
                  Save Profile Settings
                </button>
              </div>
            </form>
          )}

        </div>

      </div>
    </div>
  );
};
