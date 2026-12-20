import React, { useState } from "react";
import { ShieldAlert, Heart, Eye, EyeOff, Lock, Mail, UserPlus, LogIn, ArrowLeft } from "lucide-react";

interface AuthPageProps {
  onSuccess: (token: string, userData: any) => void;
  onBackToLanding: () => void;
}

export default function AuthPage({ onSuccess, onBackToLanding }: AuthPageProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("alex@aurahealth.ai");
  const [password, setPassword] = useState("password123");
  const [fullName, setFullName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const url = isLogin ? "/api/auth/login" : "/api/auth/register";
    const body = isLogin 
      ? { username, password } 
      : { username, password, fullName };

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "An error occurred during authentication.");
      }

      onSuccess(data.token, data.user);
    } catch (err: any) {
      setError(err.message || "Failed to connect to authentication server.");
    } finally {
      setLoading(false);
    }
  };

  const setSeedCredentials = () => {
    setUsername("alex@aurahealth.ai");
    setPassword("password123");
    setIsLogin(true);
  };

  return (
    <div id="auth-page" className="min-h-screen bg-[#09090b] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-4xl w-full bg-[#121214] rounded-3xl overflow-hidden border border-zinc-800 shadow-2xl grid grid-cols-1 md:grid-cols-2">
        {/* Left Column: Visual Brand Card */}
        <div className="bg-zinc-950 text-white p-8 md:p-12 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute inset-0 bg-radial-at-t from-indigo-950/40 via-zinc-900 to-zinc-950 pointer-events-none" />
          
          <div className="relative z-10 space-y-2">
            <button 
              onClick={onBackToLanding}
              className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition bg-zinc-800/40 px-2.5 py-1.5 rounded-lg border border-zinc-800 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-indigo-400" /> Back to Home
            </button>
            <div className="flex items-center gap-2 pt-4">
              <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center font-bold font-display text-white text-base shadow-lg shadow-indigo-600/20">
                AH
              </div>
              <span className="font-display font-bold text-lg text-white">AuraHealth</span>
            </div>
          </div>

          <div className="relative z-10 space-y-4 my-8">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 text-indigo-400">
              <Heart className="w-6 h-6 animate-heart-beat" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-display font-semibold tracking-tight text-white leading-tight">
              Clinical Integrity. <br />
              <span className="text-indigo-400">Completely Protected.</span>
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              Your patient credentials are safe, encrypted, and HIPAA-compliant. Connect to stream direct medical statistics, track medications, or query our symptom index.
            </p>
          </div>

          <div className="relative z-10 pt-4 border-t border-zinc-800/80 flex items-center justify-between text-[11px] text-zinc-550">
            <span>© 2026 AuraHealth Platform</span>
            <span className="flex items-center gap-1 text-indigo-400 font-semibold">
              <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-ping" />
              Secure Link Active
            </span>
          </div>
        </div>

        {/* Right Column: Authentication Form */}
        <div className="p-8 sm:p-12 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-8 border-b border-zinc-800 pb-2">
              <button
                type="button"
                onClick={() => { setIsLogin(true); setError(""); }}
                className={`flex-1 pb-2 font-display text-sm font-semibold transition border-b-2 text-center cursor-pointer ${
                  isLogin ? "border-indigo-500 text-indigo-400" : "border-transparent text-zinc-500 hover:text-zinc-300"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => { setIsLogin(false); setError(""); }}
                className={`flex-1 pb-2 font-display text-sm font-semibold transition border-b-2 text-center cursor-pointer ${
                  !isLogin ? "border-indigo-500 text-indigo-400" : "border-transparent text-zinc-500 hover:text-zinc-300"
                }`}
              >
                Create Account
              </button>
            </div>

            {error && (
              <div className="p-3 mb-4 bg-rose-950/40 text-rose-400 text-xs rounded-xl border border-rose-900/30 flex gap-2 items-center animate-shake">
                <ShieldAlert className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">Full Name</label>
                  <div className="relative">
                    <UserPlus className="absolute left-3 top-2.5 w-4.5 h-4.5 text-zinc-550" />
                    <input
                      type="text"
                      required
                      placeholder="Alex Johnson"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 bg-zinc-950 border border-zinc-850 focus:border-indigo-500 focus:bg-zinc-950 rounded-xl text-sm text-white transition outline-none"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 w-4.5 h-4.5 text-zinc-550" />
                  <input
                    type="email"
                    required
                    placeholder="alex@aurahealth.ai"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-zinc-950 border border-zinc-850 focus:border-indigo-500 focus:bg-zinc-950 rounded-xl text-sm text-white transition outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 w-4.5 h-4.5 text-zinc-550" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-2 bg-zinc-950 border border-zinc-850 focus:border-indigo-500 focus:bg-zinc-950 rounded-xl text-sm text-white transition outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-zinc-500 hover:text-zinc-300 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                  </button>
                </div>
              </div>

              {isLogin && (
                <div className="flex justify-end">
                  <button 
                    type="button"
                    onClick={setSeedCredentials}
                    className="text-[11px] text-indigo-400 hover:text-indigo-300 font-semibold cursor-pointer"
                  >
                    Use Seed Credentials
                  </button>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm rounded-xl transition shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/20 flex justify-center items-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : isLogin ? (
                  <>
                    <LogIn className="w-4 h-4" /> Sign In to Portal
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" /> Complete Registration
                  </>
                )}
              </button>
            </form>

            <div className="relative my-6 text-center">
              <hr className="border-zinc-800" />
              <span className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 px-2 bg-[#121214] text-[10px] text-zinc-500 uppercase font-bold tracking-wider">
                Or Connect With
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button 
                type="button"
                onClick={() => {
                  setUsername("alex@aurahealth.ai");
                  setPassword("password123");
                  setIsLogin(true);
                  setError("Google sign-in simulated. Use seed credentials or email password standard.");
                }}
                className="py-2 border border-zinc-800 hover:bg-zinc-900 transition rounded-xl text-xs font-semibold flex items-center justify-center gap-2 text-zinc-300 bg-zinc-950 cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#EA4335" d="M12.2 10.2v3.7h6.8c-.3 1.8-2 5.2-6.8 5.2-4.1 0-7.5-3.4-7.5-7.5s3.4-7.5 7.5-7.5c2.4 0 3.9 1 4.8 1.9l2.9-2.9C18.1 1.4 15.3 0 12.2 0 5.5 0 0 5.5 0 12.2S5.5 24.4 12.2 24.4c7 0 11.6-4.9 11.6-11.8 0-.8-.1-1.4-.2-2.4H12.2z" />
                </svg>
                Google
              </button>
              <button 
                type="button"
                onClick={() => {
                  setUsername("alex@aurahealth.ai");
                  setPassword("password123");
                  setIsLogin(true);
                  setError("Facebook sign-in simulated. Use seed credentials or email password standard.");
                }}
                className="py-2 border border-zinc-800 hover:bg-zinc-900 transition rounded-xl text-xs font-semibold flex items-center justify-center gap-2 text-zinc-300 bg-zinc-950 cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#1877F2" d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
                Facebook
              </button>
            </div>
          </div>

          <p className="text-[10px] text-zinc-500 text-center mt-6 leading-relaxed">
            By accessing AuraHealth you consent to private clinical evaluation policies. This portal complies fully with the Health Insurance Portability and Accountability Act.
          </p>
        </div>
      </div>
    </div>
  );
}
