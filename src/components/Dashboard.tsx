import React, { useState, useEffect, useRef } from "react";
import { Heart, Activity, Moon, ShieldAlert, CheckCircle, Bell, ArrowRight, Sparkles, MessageSquare, CornerDownLeft, Send } from "lucide-react";
import { UserData, ChatMessage } from "../types";

interface DashboardProps {
  user: UserData;
  onNavigate: (tab: string) => void;
  onUpdateVitals: (vitals: any) => void;
}

export default function Dashboard({ user, onNavigate, onUpdateVitals }: DashboardProps) {
  const [chatMessage, setChatMessage] = useState("");
  const [chatLog, setChatLog] = useState<ChatMessage[]>(user.chats || []);
  const [chatLoading, setChatLoading] = useState(false);
  const [streamingMsgId, setStreamingMsgId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"triage" | "logs">("triage");
  const chatContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setChatLog(user.chats);
  }, [user.chats]);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatLog, chatLoading]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim() || chatLoading) return;

    const userToken = user.id;
    const msgText = chatMessage;
    setChatMessage("");
    setChatLoading(true);

    const tempUserMsg: ChatMessage = {
      id: "temp_usr_" + Date.now(),
      sender: "user",
      text: msgText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    const streamId = "temp_ai_" + Date.now();
    setStreamingMsgId(streamId);
    setChatLog((prev) => [...prev, tempUserMsg]);

    try {
      const response = await fetch("/api/chat/stream", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${userToken}`,
        },
        body: JSON.stringify({ message: msgText }),
      });

      if (!response.ok || !response.body) {
        throw new Error("Stream connection failed");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let aiStarted = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const events = buffer.split("\n\n");
        buffer = events.pop() || "";

        for (const event of events) {
          const line = event
            .split("\n")
            .find((l) => l.startsWith("data: "));
          if (!line) continue;

          try {
            const payload = JSON.parse(line.slice(6));
            if (payload.type === "chunk" && payload.text) {
              if (!aiStarted) {
                aiStarted = true;
                const liveAiMsg: ChatMessage = {
                  id: streamId,
                  sender: "assistant",
                  text: payload.text,
                  timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                };
                setChatLog((prev) => [...prev, liveAiMsg]);
              } else {
                setChatLog((prev) =>
                  prev.map((m) => (m.id === streamId ? { ...m, text: m.text + payload.text } : m))
                );
              }
            } else if (payload.type === "done" && payload.chatLog) {
              setChatLog(payload.chatLog);
              user.chats = payload.chatLog;
            } else if (payload.type === "error") {
              if (payload.chatLog) {
                setChatLog(payload.chatLog);
                user.chats = payload.chatLog;
              }
            }
          } catch {
            // Ignore malformed partial SSE line
          }
        }
      }
    } catch (err) {
      console.error("Chat stream error:", err);
      const errorMsg: ChatMessage = {
        id: "temp_err_" + Date.now(),
        sender: "system",
        text: "System Error: Unable to deliver message. Check network connectivity.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setChatLog((prev) => [...prev, errorMsg]);
    } finally {
      setStreamingMsgId(null);
      setChatLoading(false);
    }
  };

  const getUrgentMeds = () => {
    return user.medications.slice(0, 3);
  };

  const getUpcomingAppointments = () => {
    return user.appointments.filter(a => a.status === "Upcoming").slice(0, 2);
  };

  return (
    <div id="patient-dashboard" className="space-y-6 font-sans">
      {/* Welcome Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#121214] p-6 rounded-2xl border border-zinc-800">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">Welcome back, {user.fullName}</h1>
          <p className="text-sm text-zinc-400">Your health portal is synced. Connected devices are broadcasting live metrics.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate("emergency")}
            className="px-4 py-2 bg-rose-950/40 border border-rose-900/50 text-rose-400 rounded-xl text-xs font-semibold flex items-center gap-2 hover:bg-rose-900/30 transition animate-pulse cursor-pointer"
          >
            <span className="w-2 h-2 bg-rose-500 rounded-full" />
            SOS Emergency Desk
          </button>
          <div className="text-[11px] font-mono text-indigo-400 bg-indigo-500/10 px-3 py-1.5 rounded-xl border border-indigo-500/20 flex items-center gap-1.5 font-semibold">
            <span className="w-2 h-2 bg-indigo-500 rounded-full animate-ping" />
            HIPAA-Encrypted
          </div>
        </div>
      </div>

      {/* Vitals Dashboard Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Vital 1: Heart Rate */}
        <div className="p-5 bg-zinc-900/50 rounded-2xl border border-zinc-800 shadow-sm relative overflow-hidden flex flex-col justify-between h-40">
          <div className="flex justify-between items-center text-zinc-400 text-xs font-semibold">
            <span>Heart Rate</span>
            <Heart className="w-5 h-5 text-rose-500 animate-heart-beat" />
          </div>
          <div>
            <div className="text-4xl font-display font-semibold text-white flex items-baseline gap-1">
              {user.vitals.heartRate} <span className="text-sm text-zinc-500 font-normal">BPM</span>
            </div>
            <div className="text-[10px] text-emerald-400 mt-1 flex items-center gap-1 font-semibold">
              <Activity className="w-3.5 h-3.5" /> Synchronized 3s ago
            </div>
          </div>
          <div className="absolute bottom-0 inset-x-0 h-10 bg-gradient-to-t from-rose-950/10 to-transparent flex items-end">
            <div className="w-full flex justify-between px-4 pb-2">
              <span className="text-[9px] text-zinc-500 font-mono">Min: 60</span>
              <span className="text-[9px] text-zinc-500 font-mono">Max: 105</span>
            </div>
          </div>
        </div>

        {/* Vital 2: Blood Pressure */}
        <div className="p-5 bg-zinc-900/50 rounded-2xl border border-zinc-800 shadow-sm relative overflow-hidden flex flex-col justify-between h-40">
          <div className="flex justify-between items-center text-zinc-400 text-xs font-semibold">
            <span>Blood Pressure</span>
            <Activity className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <div className="text-4xl font-display font-semibold text-white flex items-baseline gap-1">
              {user.vitals.bpSystolic}/{user.vitals.bpDiastolic} <span className="text-sm text-zinc-500 font-normal">mmHg</span>
            </div>
            <div className="text-[10px] text-emerald-400 mt-1 flex items-center gap-1 font-semibold">
              <CheckCircle className="w-3.5 h-3.5" /> Optimal Range (Sys &lt; 125)
            </div>
          </div>
          <div className="absolute bottom-0 inset-x-0 h-10 bg-gradient-to-t from-emerald-950/10 to-transparent flex items-end">
            <div className="w-full flex justify-between px-4 pb-2">
              <span className="text-[9px] text-zinc-500 font-mono">Recent: 118/79</span>
              <span className="text-[9px] text-zinc-500 font-mono">Type: Systolic</span>
            </div>
          </div>
        </div>

        {/* Vital 3: Oxygen SpO2 */}
        <div className="p-5 bg-zinc-900/50 rounded-2xl border border-zinc-800 shadow-sm relative overflow-hidden flex flex-col justify-between h-40">
          <div className="flex justify-between items-center text-zinc-400 text-xs font-semibold">
            <span>Oxygen Levels</span>
            <span className="text-sky-400 font-bold text-xs">SpO2</span>
          </div>
          <div>
            <div className="text-4xl font-display font-semibold text-white flex items-baseline gap-1">
              {user.vitals.spo2} <span className="text-sm text-zinc-500 font-normal">%</span>
            </div>
            <div className="text-[10px] text-emerald-400 mt-1 flex items-center gap-1 font-semibold">
              <CheckCircle className="w-3.5 h-3.5" /> Highly Saturated
            </div>
          </div>
          <div className="absolute bottom-0 inset-x-0 h-10 bg-gradient-to-t from-sky-950/10 to-transparent flex items-end">
            <div className="w-full flex justify-between px-4 pb-2">
              <span className="text-[9px] text-zinc-500 font-mono">Pulse Oximeter Connected</span>
            </div>
          </div>
        </div>

        {/* Vital 4: Sleep Quality */}
        <div className="p-5 bg-zinc-900/50 rounded-2xl border border-zinc-800 shadow-sm relative overflow-hidden flex flex-col justify-between h-40">
          <div className="flex justify-between items-center text-zinc-400 text-xs font-semibold">
            <span>Sleep Quality</span>
            <Moon className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <div className="text-4xl font-display font-semibold text-white flex items-baseline gap-1">
              {user.vitals.sleepQuality} <span className="text-sm text-zinc-500 font-normal">%</span>
            </div>
            <div className="text-[10px] text-indigo-400 mt-1 flex items-center gap-1 font-semibold">
              <Moon className="w-3.5 h-3.5" /> 7h 42m Deep Rest Recorded
            </div>
          </div>
          <div className="absolute bottom-0 inset-x-0 h-10 bg-gradient-to-t from-indigo-950/10 to-transparent flex items-end">
            <div className="w-full flex justify-between px-4 pb-2">
              <span className="text-[9px] text-zinc-500 font-mono">Restfulness Index: High</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Core Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left 8 Columns: Medicine Alerts, Appointments & Shortcut */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Medication Compliance Section */}
          <div className="bg-[#121214] p-6 rounded-2xl border border-zinc-800 shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold text-white font-display">Medication Compliance</h3>
                <p className="text-xs text-zinc-400">Track and log your schedule requirements.</p>
              </div>
              <button
                onClick={() => onNavigate("meds")}
                className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 inline-flex items-center gap-1 cursor-pointer"
              >
                Manage Panel <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="divide-y divide-zinc-800">
              {getUrgentMeds().length === 0 ? (
                <div className="py-6 text-center text-sm text-zinc-500">No active medications registered. Add some in Medication tab!</div>
              ) : (
                getUrgentMeds().map((m) => (
                  <div key={m.id} className="py-3.5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-2.5 h-2.5 rounded-full ${m.takenToday ? "bg-emerald-500 animate-pulse" : "bg-amber-500"}`} />
                      <div>
                        <div className="text-sm font-semibold text-white">{m.name}</div>
                        <div className="text-[11px] text-zinc-400">{m.dosage} • {m.frequency}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[11px] text-zinc-500 font-mono">{m.time}</span>
                      <span className={`text-[11px] px-2.5 py-1 rounded-lg font-semibold border ${
                        m.takenToday 
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                          : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                      }`}>
                        {m.takenToday ? "Taken" : "Pending"}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Scheduled Appointments Panel */}
          <div className="bg-[#121214] p-6 rounded-2xl border border-zinc-800 shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold text-white font-display">Scheduled Consultations</h3>
                <p className="text-xs text-zinc-400">Upcoming clinical reviews or teleconference calls.</p>
              </div>
              <button
                onClick={() => onNavigate("appointments")}
                className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 inline-flex items-center gap-1 cursor-pointer"
              >
                Schedule Console <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {getUpcomingAppointments().length === 0 ? (
                <div className="col-span-2 py-6 text-center text-sm text-zinc-500">No upcoming consultations booked.</div>
              ) : (
                getUpcomingAppointments().map((app) => (
                  <div key={app.id} className="p-4 bg-zinc-950/40 rounded-xl border border-zinc-800 flex flex-col justify-between space-y-3">
                    <div className="space-y-1.5">
                      <div className="text-xs text-indigo-400 font-bold tracking-wider uppercase font-mono">{app.specialty}</div>
                      <div className="text-sm font-bold text-white">{app.doctorName}</div>
                      <p className="text-[11px] text-zinc-400 leading-normal">{app.notes}</p>
                    </div>
                    <div className="pt-2 border-t border-zinc-800/60 flex justify-between items-center text-[10px] font-semibold text-zinc-400">
                      <span>{app.date}</span>
                      <span className="bg-zinc-800 text-zinc-300 px-2 py-0.5 rounded-full">{app.time}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

        {/* Right 5 Columns: HIPAA AI chatbot support Console */}
        <div className="lg:col-span-5">
          <div className="bg-[#121214] text-zinc-300 rounded-2xl border border-zinc-800 shadow-xl overflow-hidden flex flex-col h-[400px]">
            {/* Chat Header */}
            <div className="p-4 bg-zinc-900/30 border-b border-zinc-800 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h4 className="text-xs font-bold leading-tight text-white">Clinical AI Triage</h4>
                  <span className="text-[9px] text-indigo-400 font-mono">● ENCRYPTED SSL</span>
                </div>
              </div>
              <div className="text-[10px] bg-white/5 border border-zinc-800 px-2 py-1 rounded-lg text-zinc-400 flex items-center gap-1">
                <Bell className="w-3 h-3 text-indigo-400 animate-pulse" />
                HIPAA compliant
              </div>
            </div>

            {/* Chat Log Window */}
            <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 space-y-3 font-sans text-xs scroll-smooth">
              {chatLog.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col max-w-[85%] ${
                    msg.sender === "user" 
                      ? "ml-auto items-end" 
                      : msg.sender === "system"
                        ? "mx-auto w-full max-w-full text-center"
                        : "mr-auto items-start"
                  }`}
                >
                  {msg.sender === "system" ? (
                    <div className="bg-zinc-800/40 text-zinc-400 p-2.5 rounded-lg border border-zinc-800 w-full text-[10px]">
                      {msg.text}
                    </div>
                  ) : (
                    <>
                      <div className={`p-3 rounded-2xl whitespace-pre-wrap leading-relaxed ${
                        msg.sender === "user"
                          ? "bg-indigo-600 text-white rounded-tr-none shadow-lg shadow-indigo-600/10"
                          : "bg-zinc-800/50 text-zinc-200 rounded-tl-none border border-zinc-800/50"
                      }`}>
                        {msg.text}
                        {msg.id === streamingMsgId && (
                          <span className="inline-block w-1.5 h-3.5 bg-indigo-400 ml-1 align-middle animate-pulse rounded-sm" />
                        )}
                      </div>
                      <span className="text-[8px] text-zinc-500 mt-1 px-1 font-mono">{msg.timestamp}</span>
                    </>
                  )}
                </div>
              ))}
              {chatLoading && (!streamingMsgId || !chatLog.some((m) => m.id === streamingMsgId)) && (
                <div className="mr-auto flex items-center gap-2 text-[10px] text-zinc-400 bg-zinc-800/40 p-2.5 rounded-xl border border-zinc-850">
                  <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                  <span>Analyzing vitals & triage profile...</span>
                </div>
              )}
            </div>

            {/* Chat Input */}
            <form onSubmit={handleSendMessage} className="p-3 bg-zinc-900/50 border-t border-zinc-800 flex gap-2">
              <input
                type="text"
                placeholder="Ask Aura about vitals, remedies, or asthma..."
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                disabled={chatLoading}
                className="flex-1 bg-zinc-900 border border-zinc-800 focus:border-indigo-500 text-xs text-white rounded-xl px-3 py-2 outline-none transition"
              />
              <button
                type="submit"
                disabled={chatLoading || !chatMessage.trim()}
                className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-500 transition cursor-pointer disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}
