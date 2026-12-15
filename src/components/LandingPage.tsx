import React from "react";
import { motion } from "motion/react";
import { Heart, Activity, ShieldCheck, MessageSquare, Flame, Navigation, CalendarDays, ArrowRight } from "lucide-react";

interface LandingPageProps {
  onNavigate: (tab: string) => void;
  onOpenAuth: () => void;
  isAuthenticated: boolean;
}

export default function LandingPage({ onNavigate, onOpenAuth, isAuthenticated }: LandingPageProps) {
  const features = [
    {
      icon: <Activity className="w-6 h-6 text-emerald-500" />,
      title: "Real-Time Vitals Tracking",
      desc: "Instant bio-synchronization with wearable devices to monitor Heart Rate, Blood Pressure, SpO2, and sleep patterns.",
    },
    {
      icon: <MessageSquare className="w-6 h-6 text-sky-500" />,
      title: "HIPAA-Compliant AI Triage",
      desc: "Encrypted, clinical-grade chatbot support for symptoms evaluation and healthcare guidance.",
    },
    {
      icon: <ShieldCheck className="w-6 h-6 text-purple-500" />,
      title: "Interactive Symptom Checker",
      desc: "Analyze symptoms on a dynamic, clickable body hotspot map backed by advanced medical model insights.",
    },
    {
      icon: <CalendarDays className="w-6 h-6 text-indigo-500" />,
      title: "Smart Appointments & Video Call",
      desc: "Integrated telemedicine scheduling with clinical video-link software simulated right in your dashboard.",
    },
    {
      icon: <Navigation className="w-6 h-6 text-rose-500" />,
      title: "Emergency SOS Support",
      desc: "One-click SOS alerts broadcasting live GPS location to emergency contacts and nearby care centers.",
    },
    {
      icon: <Flame className="w-6 h-6 text-amber-500" />,
      title: "Comprehensive Health Record",
      desc: "Unified clinical timeline showing laboratory records, doctor prescriptions, and vaccine histories.",
    }
  ];

  return (
    <div id="landing-page" className="min-h-screen bg-[#09090b] text-zinc-300 font-sans">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-32 bg-[#09090b] border-b border-zinc-800">
        <div className="absolute inset-0 bg-radial-at-t from-indigo-950/20 via-[#09090b] to-[#09090b] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 text-indigo-400 text-xs font-semibold rounded-full border border-indigo-500/20">
                <Heart className="w-3.5 h-3.5 animate-heart-beat text-indigo-500" />
                Next-Gen Secure Clinical Wellness
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold tracking-tight text-white leading-none">
                Smart Healthcare <br />
                <span className="text-indigo-400">AI-Powered Wellness</span>
              </h1>
              <p className="text-lg text-zinc-400 max-w-xl">
                A secure, HIPAA-compliant patient health ecosystem combining real-time vital telemetry, click-to-analyze symptom hotspot mapping, and instant doctor-approved artificial intelligence triage.
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                {isAuthenticated ? (
                  <button
                    onClick={() => onNavigate("dashboard")}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-500 transition shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30 cursor-pointer"
                  >
                    Go to Dashboard <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={onOpenAuth}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-500 transition shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30 cursor-pointer"
                  >
                    Access Portal <ArrowRight className="w-4 h-4" />
                  </button>
                )}
                <a
                  href="#features"
                  className="inline-flex items-center justify-center px-6 py-3 bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white font-medium rounded-xl hover:bg-zinc-800 transition"
                >
                  Explore Capabilities
                </a>
              </div>
            </div>
            <div className="lg:col-span-5 relative">
              <div className="relative w-full max-w-md mx-auto aspect-square rounded-3xl bg-zinc-900/40 border border-zinc-800 overflow-hidden shadow-2xl">
                {/* Simulated Portal Widget Screen */}
                <div className="absolute inset-0 bg-[#121214] p-6 flex flex-col justify-between text-zinc-300 font-sans">
                  <div className="flex justify-between items-center border-b border-zinc-800 pb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold font-display text-white text-sm">
                        AH
                      </div>
                      <div>
                        <div className="text-xs font-bold leading-tight text-white">AuraHealth Pro</div>
                        <div className="text-[10px] text-indigo-400 font-mono">● LIVE TELEMETRY</div>
                      </div>
                    </div>
                    <div className="text-[10px] bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded-full border border-indigo-500/20">
                      HIPAA Certified
                    </div>
                  </div>

                  <div className="space-y-4 my-auto py-4">
                    <div className="p-4 bg-zinc-900/50 rounded-2xl border border-zinc-800">
                      <div className="flex justify-between items-center text-xs text-zinc-400 mb-1">
                        <span>Cardio Rhythm</span>
                        <Heart className="w-4 h-4 text-rose-500 animate-heart-beat" />
                      </div>
                      <div className="text-3xl font-display font-semibold text-white flex items-baseline gap-1">
                        72 <span className="text-xs text-zinc-500">BPM</span>
                      </div>
                      <div className="mt-2 h-8 flex items-end gap-1">
                        {Array.from({ length: 18 }).map((_, i) => (
                          <div
                            key={i}
                            className="w-1.5 rounded-t-sm bg-indigo-500/80 transition-all duration-300"
                            style={{ height: `${20 + Math.sin(i * 0.8) * 15 + Math.random() * 10}%` }}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 bg-zinc-900/50 rounded-xl border border-zinc-800">
                        <div className="text-[10px] text-zinc-400">Blood Pressure</div>
                        <div className="text-base font-semibold font-mono text-white">120/80 <span className="text-[9px] text-zinc-500">mmHg</span></div>
                      </div>
                      <div className="p-3 bg-zinc-900/50 rounded-xl border border-zinc-800">
                        <div className="text-[10px] text-zinc-400">Oxygen Saturation</div>
                        <div className="text-base font-semibold font-mono text-white">98% <span className="text-[9px] text-emerald-400">SpO2</span></div>
                      </div>
                    </div>
                  </div>

                  <div className="text-[10px] text-zinc-500 text-center flex items-center justify-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                    End-to-End Encrypted Session Protocol
                  </div>
                </div>
              </div>
              {/* Floating blobs */}
              <div className="absolute -top-6 -right-6 w-32 h-32 bg-indigo-900/10 rounded-full blur-3xl -z-10" />
              <div className="absolute -bottom-8 -left-8 w-44 h-44 bg-zinc-900/20 rounded-full blur-3xl -z-10" />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 max-w-7xl mx-auto px-6">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-white tracking-tight">
            Comprehensive Clinical Capabilities
          </h2>
          <p className="text-zinc-400 text-base">
            Engineered to prioritize absolute privacy, instantaneous synchronization, and doctor-approved diagnosis models.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((f, i) => (
            <div
              key={i}
              className="p-6 bg-zinc-900/30 rounded-2xl border border-zinc-800 hover:border-indigo-500/50 hover:bg-zinc-900/50 transition duration-300 flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center">
                  {f.icon}
                </div>
                <h3 className="text-lg font-semibold text-white font-display">{f.title}</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Credentials Banner */}
      <section className="bg-zinc-900 border-t border-zinc-800 text-white py-16 px-6 overflow-hidden relative">
        <div className="absolute inset-0 bg-radial-at-b from-indigo-950/20 via-transparent to-transparent pointer-events-none" />
        <div className="max-w-5xl mx-auto text-center space-y-6 relative z-10">
          <h2 className="text-2xl sm:text-3xl font-display font-semibold">Ready to take control of your health?</h2>
          <p className="text-zinc-400 max-w-xl mx-auto text-sm">
            Access secure telemedicine files, AI symptom assessment, and your clinical statistics. Seed account credentials:
          </p>
          <div className="inline-flex flex-col sm:flex-row gap-4 items-center justify-center p-4 bg-zinc-950/50 rounded-2xl border border-zinc-800 text-xs sm:text-sm font-mono text-indigo-400">
            <div>
              <span className="text-zinc-500">Email:</span> alex@aurahealth.ai
            </div>
            <div className="hidden sm:block text-zinc-700">|</div>
            <div>
              <span className="text-zinc-500">Password:</span> password123
            </div>
          </div>
          <div className="pt-2">
            {isAuthenticated ? (
              <button
                onClick={() => onNavigate("dashboard")}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 transition text-white font-semibold rounded-lg text-sm cursor-pointer"
              >
                Enter Applet
              </button>
            ) : (
              <button
                onClick={onOpenAuth}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 transition text-white font-semibold rounded-lg text-sm cursor-pointer"
              >
                Access Portal Now
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
