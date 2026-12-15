import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Heart, Activity, ShieldCheck, LogOut, LogIn, Menu, X, 
  Home, Sparkles, Calendar, FileText, Pill, AlertTriangle, User 
} from "lucide-react";
import { UserData } from "./types";

import LandingPage from "./components/LandingPage";
import AuthPage from "./components/AuthPage";
import Dashboard from "./components/Dashboard";
import SymptomChecker from "./components/SymptomChecker";
import MedicineManager from "./components/MedicineManager";
import AppointmentsManager from "./components/AppointmentsManager";
import PatientRecords from "./components/PatientRecords";
import UserProfilePage from "./components/UserProfilePage";
import EmergencySOS from "./components/EmergencySOS";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("landing");
  const [user, setUser] = useState<UserData | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [initLoading, setInitLoading] = useState(true);

  // 1. Initial Authentication Check
  useEffect(() => {
    const savedToken = localStorage.getItem("patient_token");
    if (savedToken) {
      setToken(savedToken);
      fetchPatientData(savedToken);
    } else {
      setInitLoading(false);
    }
  }, []);

  // 2. EventSource for secure, real-time vitals synchronization
  useEffect(() => {
    if (!token || !user) return;

    const sseUrl = `/api/vitals/stream?token=${token}`;
    const eventSource = new EventSource(sseUrl);

    eventSource.onmessage = (event) => {
      try {
        const freshVitals = JSON.parse(event.data);
        setUser((prev) => {
          if (!prev) return null;
          return {
            ...prev,
            vitals: {
              ...prev.vitals,
              heartRate: freshVitals.heartRate,
              bpSystolic: freshVitals.bpSystolic,
              bpDiastolic: freshVitals.bpDiastolic,
              spo2: freshVitals.spo2,
              history: freshVitals.history || prev.vitals.history
            }
          };
        });
      } catch (err) {
        console.error("Error parsing real-time vital telemetry:", err);
      }
    };

    eventSource.onerror = (err) => {
      console.error("Vitals telemetry stream disconnected. Retrying...", err);
    };

    return () => {
      eventSource.close();
    };
  }, [token, !!user]);

  const fetchPatientData = async (authToken: string) => {
    try {
      const response = await fetch("/api/patient", {
        headers: {
          "Authorization": `Bearer ${authToken}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setUser(data);
        setActiveTab("dashboard");
      } else {
        // Clear stale credentials
        localStorage.removeItem("patient_token");
        setToken(null);
      }
    } catch (err) {
      console.error("Patient profile fetch failed:", err);
    } finally {
      setInitLoading(false);
    }
  };

  const handleAuthSuccess = (authToken: string, userData: any) => {
    localStorage.setItem("patient_token", authToken);
    setToken(authToken);
    setUser(userData);
    setShowAuthModal(false);
    setActiveTab("dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("patient_token");
    setToken(null);
    setUser(null);
    setActiveTab("landing");
  };

  const handleAddMedication = (newMed: any) => {
    if (user) {
      setUser({
        ...user,
        medications: [...user.medications, newMed]
      });
    }
  };

  const handleToggleMedication = async (medId: string) => {
    if (!user || !token) return;

    try {
      const response = await fetch(`/api/medications/toggle/${medId}`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      if (response.ok) {
        const updatedMed = await response.json();
        setUser({
          ...user,
          medications: user.medications.map(m => m.id === medId ? updatedMed : m)
        });
      }
    } catch (err) {
      console.error("Failed to toggle medication status:", err);
    }
  };

  const handleBookAppointment = (newApp: any) => {
    if (user) {
      setUser({
        ...user,
        appointments: [newApp, ...user.appointments]
      });
    }
  };

  const handleUpdateProfile = (updatedUser: any) => {
    setUser(updatedUser);
  };

  const handleUpdateVitals = (updatedVitals: any) => {
    if (user) {
      setUser({
        ...user,
        vitals: updatedVitals
      });
    }
  };

  const renderActiveScreen = () => {
    if (activeTab === "landing") {
      return (
        <LandingPage 
          onNavigate={setActiveTab} 
          onOpenAuth={() => setShowAuthModal(true)} 
          isAuthenticated={!!user}
        />
      );
    }

    if (!user) {
      return (
        <div className="min-h-screen bg-[#09090b] flex items-center justify-center p-6 text-center">
          <div className="max-w-md bg-[#121214] p-8 rounded-3xl border border-zinc-800 shadow-xl space-y-4">
            <Heart className="w-12 h-12 text-indigo-400 animate-heart-beat mx-auto" />
            <h2 className="text-xl font-display font-bold text-white">Sign-on Required</h2>
            <p className="text-sm text-zinc-400 leading-relaxed">
              This panel accesses highly secure clinical parameters. Please connect your credentials first.
            </p>
            <button
              onClick={() => setShowAuthModal(true)}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-xs shadow-md cursor-pointer transition"
            >
              Authenticate Portal
            </button>
          </div>
        </div>
      );
    }

    switch (activeTab) {
      case "dashboard":
        return <Dashboard user={user} onNavigate={setActiveTab} onUpdateVitals={handleUpdateVitals} />;
      case "symptoms":
        return <SymptomChecker user={user} />;
      case "meds":
        return <MedicineManager user={user} onAddMedication={handleAddMedication} onToggleMedication={handleToggleMedication} />;
      case "appointments":
        return <AppointmentsManager user={user} onBookAppointment={handleBookAppointment} />;
      case "records":
        return <PatientRecords user={user} />;
      case "profile":
        return <UserProfilePage user={user} onUpdateProfile={handleUpdateProfile} />;
      case "emergency":
        return <EmergencySOS user={user} />;
      default:
        return <Dashboard user={user} onNavigate={setActiveTab} onUpdateVitals={handleUpdateVitals} />;
    }
  };

  const getNavigationMenu = () => [
    { id: "dashboard", label: "Dashboard", icon: <Home className="w-4 h-4" /> },
    { id: "symptoms", label: "AI Symptoms", icon: <Sparkles className="w-4 h-4" /> },
    { id: "meds", label: "Medicine Hub", icon: <Pill className="w-4 h-4" /> },
    { id: "appointments", label: "Clinicians", icon: <Calendar className="w-4 h-4" /> },
    { id: "records", label: "Health Dossier", icon: <FileText className="w-4 h-4" /> },
    { id: "profile", label: "Patient Profile", icon: <User className="w-4 h-4" /> },
    { id: "emergency", label: "Emergency SOS", icon: <AlertTriangle className="w-4 h-4 text-rose-500" /> },
  ];

  if (initLoading) {
    return (
      <div className="min-h-screen bg-[#09090b] text-white flex flex-col justify-center items-center space-y-4">
        <Heart className="w-12 h-12 text-indigo-400 animate-heart-beat" />
        <div className="space-y-1 text-center">
          <h4 className="text-sm font-semibold text-zinc-250">Broadcasting Clinical Encryption Tunnel</h4>
          <p className="text-xs text-zinc-500">Checking local device caches and satellites...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-300 flex flex-col">
      {/* Universal Header */}
      <header className="sticky top-0 bg-[#09090b]/85 backdrop-blur-md border-b border-zinc-850 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div 
            onClick={() => setActiveTab("landing")} 
            className="flex items-center gap-2 cursor-pointer select-none group"
          >
            <div className="w-8.5 h-8.5 rounded-xl bg-indigo-600 flex items-center justify-center font-bold font-display text-white text-base group-hover:bg-indigo-550 transition shadow-lg shadow-indigo-600/20">
              AH
            </div>
            <div>
              <span className="font-display font-bold text-sm text-white block">AuraHealth</span>
              <span className="text-[9px] text-zinc-500 font-semibold block leading-none">AI Wellness Portal</span>
            </div>
          </div>

          {/* Desktop Navigation */}
          {user && (
            <nav className="hidden lg:flex items-center gap-1.5 text-xs font-semibold text-zinc-400">
              {getNavigationMenu().map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3 py-2 rounded-xl flex items-center gap-1.5 transition cursor-pointer ${
                    activeTab === item.id 
                      ? "bg-zinc-900 text-white font-bold border border-zinc-800" 
                      : "hover:bg-zinc-950 hover:text-white"
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          )}

          {/* Right Action Trigger Buttons */}
          <div className="flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                <div 
                  onClick={() => setActiveTab("profile")}
                  className="hidden md:flex items-center gap-2 bg-zinc-950 border border-zinc-850 hover:border-zinc-800 p-1 px-3 rounded-full cursor-pointer transition select-none"
                >
                  <img 
                    src={user.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200"} 
                    alt={user.fullName} 
                    className="w-6 h-6 rounded-full object-cover border border-zinc-800"
                  />
                  <span className="text-xs font-semibold text-zinc-300">{user.fullName.split(" ")[0]}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="px-3.5 py-1.5 hover:bg-rose-950/20 text-zinc-400 hover:text-rose-455 font-semibold text-xs rounded-xl flex items-center gap-1.5 border border-transparent hover:border-rose-900/30 transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4" /> <span className="hidden md:inline">Sign Out</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer"
              >
                <LogIn className="w-4 h-4" /> Sign In
              </button>
            )}

            {/* Mobile burger toggle */}
            {user && (
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden p-1.5 hover:bg-zinc-900 text-zinc-300 rounded-lg transition cursor-pointer"
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Menu Dropdown drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && user && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="lg:hidden bg-[#121214] border-b border-zinc-800 z-30"
          >
            <div className="px-6 py-4 space-y-2 text-xs font-semibold text-zinc-400">
              {getNavigationMenu().map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-2.5 transition cursor-pointer ${
                    activeTab === item.id 
                      ? "bg-zinc-900 text-white font-bold border border-zinc-850" 
                      : "hover:bg-zinc-950"
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Container screen content wrapper */}
      <main className={`flex-1 ${activeTab === "landing" ? "" : "max-w-7xl mx-auto w-full px-6 py-8"}`}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            {renderActiveScreen()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Full Auth Modal overlay */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="relative w-full max-w-4xl">
            <button
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 z-50 p-1 bg-zinc-800/40 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-lg border border-zinc-750/50 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <AuthPage 
              onSuccess={handleAuthSuccess} 
              onBackToLanding={() => setShowAuthModal(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
