import React, { useState } from "react";
import { CalendarDays, Video, Users, CheckCircle2, ChevronLeft, ChevronRight, X, Mic, MicOff, VideoOff, PhoneOff, Send, MessageSquare, Sparkles } from "lucide-react";
import { UserData, Appointment } from "../types";

interface AppointmentsManagerProps {
  user: UserData;
  onBookAppointment: (app: any) => void;
}

export default function AppointmentsManager({ user, onBookAppointment }: AppointmentsManagerProps) {
  // Booking Form State
  const [doctorName, setDoctorName] = useState("");
  const [specialty, setSpecialty] = useState("Primary Care Physician");
  const [date, setDate] = useState("2026-07-16");
  const [time, setTime] = useState("09:00 AM");
  const [notes, setNotes] = useState("");
  const [type, setType] = useState<"Video Consultation" | "In-Person Visit">("Video Consultation");
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Video call simulator states
  const [activeCall, setActiveCall] = useState<Appointment | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [callChatText, setCallChatText] = useState("");
  const [callChatLogs, setCallChatLogs] = useState<Array<{ sender: string; text: string; time: string }>>([
    { sender: "Doctor", text: "Hello! Thank you for connecting. I am reviewing your recent spirometry pulmonary function results.", time: "10:30 AM" },
    { sender: "System", text: "Encryption: Connected to HIPAA Secure Telehealth Tunnel.", time: "10:31 AM" }
  ]);

  // Mini-Calendar simulation states
  const [currentMonth, setCurrentMonth] = useState("July 2026");
  const daysInJuly = Array.from({ length: 31 }, (_, i) => i + 1);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!doctorName.trim() || !date || !time) {
      setError("Please input Doctor Name, Date, and Time.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.id}`
        },
        body: JSON.stringify({ doctorName, specialty, date, time, notes, type })
      });

      const data = await response.json();
      if (response.ok) {
        onBookAppointment(data);
        setDoctorName("");
        setNotes("");
        // Reset to default
        setSpecialty("Primary Care Physician");
        setType("Video Consultation");
      } else {
        setError(data.error || "Failed to book appointment.");
      }
    } catch (err) {
      setError("Connection failure.");
    } finally {
      setLoading(false);
    }
  };

  const triggerVideoCall = (app: Appointment) => {
    setActiveCall(app);
    // Initialize session logs with doctor specific welcome
    setCallChatLogs([
      { sender: "Doctor", text: `Hello Alex! Thanks for connecting. Let's review your details regarding: ${app.notes || "general asthma concerns"}.`, time: app.time },
      { sender: "System", text: "Encryption active: HIPAA/PHIPA Session ID #AH-9921", time: app.time }
    ]);
  };

  const handleSendCallChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!callChatText.trim()) return;
    const txt = callChatText;
    setCallChatText("");

    const newLogs = [...callChatLogs, { sender: "You", text: txt, time: "Just Now" }];
    setCallChatLogs(newLogs);

    // Simulate doctor response after 1.5s
    setTimeout(() => {
      setCallChatLogs(prev => [
        ...prev,
        { sender: "Doctor", text: "Perfect. I see that Loratadine compliance is steady. Let's continue that dosage and schedule our next spirometry assessment.", time: "Just Now" }
      ]);
    }, 1500);
  };

  const getAppointmentsCount = () => {
    return user.appointments.filter(a => a.status === "Upcoming").length;
  };

  return (
    <div id="appointments-panel" className="space-y-6 font-sans">
      
      {/* Calendar & Stats row */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Left Side: Stats and form (7 cols) */}
        <div className="md:col-span-7 space-y-6">
          
          {/* Appointment Stats Card */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-[#121214] rounded-2xl border border-zinc-800 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-450">
                <CalendarDays className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-display font-bold text-white">{getAppointmentsCount()}</div>
                <div className="text-[10px] text-zinc-500 font-semibold uppercase">Upcoming Visits</div>
              </div>
            </div>
            <div className="p-4 bg-[#121214] rounded-2xl border border-zinc-800 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-450">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-display font-bold text-white">
                  {user.appointments.filter(a => a.status === "Completed").length}
                </div>
                <div className="text-[10px] text-zinc-500 font-semibold uppercase">Visits Completed</div>
              </div>
            </div>
          </div>

          {/* Booking form */}
          <div className="bg-[#121214] p-6 rounded-2xl border border-zinc-800 shadow-sm space-y-4">
            <div>
              <h3 className="text-base font-semibold font-display text-white">Book Telehealth consultation</h3>
              <p className="text-xs text-zinc-400">Request consultation with our clinical team or search for specialized physicians.</p>
            </div>

            {error && (
              <div className="p-3 bg-rose-950/40 text-rose-400 text-xs rounded-xl border border-rose-900/40">
                {error}
              </div>
            )}

            <form onSubmit={handleBook} className="space-y-4 text-xs font-semibold text-zinc-400">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-zinc-400">Doctor Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dr. Helen Rostova"
                    value={doctorName}
                    onChange={(e) => setDoctorName(e.target.value)}
                    className="w-full p-2.5 bg-zinc-950 border border-zinc-850 rounded-xl text-white outline-none focus:border-indigo-500 focus:bg-zinc-950 transition"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-zinc-400">Specialty Department</label>
                  <select
                    value={specialty}
                    onChange={(e) => setSpecialty(e.target.value)}
                    className="w-full p-2.5 bg-zinc-950 border border-zinc-850 rounded-xl text-white outline-none focus:border-indigo-500 focus:bg-zinc-950 transition"
                  >
                    <option>Pulmonology Department</option>
                    <option>Primary Care Physician</option>
                    <option>Allergies & Immunology</option>
                    <option>Cardiology Unit</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="block text-zinc-400">Date</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full p-2.5 bg-zinc-950 border border-zinc-850 rounded-xl text-white outline-none focus:border-indigo-500 focus:bg-zinc-950 transition"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-zinc-400">Time</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 10:30 AM"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full p-2.5 bg-zinc-950 border border-zinc-850 text-white rounded-xl outline-none focus:border-indigo-500 focus:bg-zinc-950 transition"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-zinc-400">Consultation Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as any)}
                    className="w-full p-2.5 bg-zinc-950 border border-zinc-850 rounded-xl text-white outline-none focus:border-indigo-500 focus:bg-zinc-950 transition"
                  >
                    <option>Video Consultation</option>
                    <option>In-Person Visit</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-zinc-400">Reason / Symptoms Notes</label>
                <textarea
                  placeholder="e.g. Asthma review and medication adjustments..."
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full p-2.5 bg-zinc-950 border border-zinc-850 text-white rounded-xl outline-none focus:border-indigo-500 focus:bg-zinc-950 transition resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/20 transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {loading ? (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <CheckCircle2 className="w-4.5 h-4.5" /> Book Consultation Session
                  </>
                )}
              </button>
            </form>
          </div>

        </div>

        {/* Right Side: Mini Calendar and Consultations list (5 cols) */}
        <div className="md:col-span-5 space-y-6">
          
          {/* Mini Calendar View */}
          <div className="bg-[#121214] p-5 rounded-2xl border border-zinc-800 shadow-sm space-y-3.5">
            <div className="flex justify-between items-center text-xs">
              <h4 className="font-bold text-white font-display">{currentMonth}</h4>
              <div className="flex items-center gap-1.5">
                <button className="p-1 hover:bg-zinc-900 rounded border border-zinc-800 text-zinc-300 cursor-pointer"><ChevronLeft className="w-3.5 h-3.5" /></button>
                <button className="p-1 hover:bg-zinc-900 rounded border border-zinc-800 text-zinc-300 cursor-pointer"><ChevronRight className="w-3.5 h-3.5" /></button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-zinc-500">
              <span>S</span><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-xs">
              {/* Offset for Thursday (July 2026 starts on Thursday) */}
              <span className="text-zinc-800 font-normal">28</span>
              <span className="text-zinc-800 font-normal">29</span>
              <span className="text-zinc-800 font-normal">30</span>
              
              {daysInJuly.map((day) => {
                const isBooked = day === 15 || day === 28;
                return (
                  <span
                    key={day}
                    className={`py-1 rounded-lg font-semibold flex items-center justify-center relative ${
                      isBooked 
                        ? "bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-bold" 
                        : "hover:bg-zinc-900 text-zinc-300 cursor-pointer"
                    }`}
                  >
                    {day}
                    {isBooked && <span className="absolute bottom-0.5 w-1 h-1 bg-indigo-500 rounded-full animate-pulse" />}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Consultations List with visual Video consultation buttons */}
          <div className="bg-[#121214] p-5 rounded-2xl border border-zinc-800 shadow-sm space-y-4">
            <h3 className="text-sm font-semibold font-display text-white">Upcoming Visit Schedule</h3>
            <div className="space-y-3">
              {user.appointments.filter(a => a.status === "Upcoming").length === 0 ? (
                <div className="py-6 text-center text-xs text-zinc-500">No upcoming consultations.</div>
              ) : (
                user.appointments.filter(a => a.status === "Upcoming").map((app) => (
                  <div key={app.id} className="p-4 bg-zinc-950/40 rounded-xl border border-zinc-850 flex flex-col justify-between space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">{app.specialty}</div>
                        <h4 className="text-xs font-bold text-white">{app.doctorName}</h4>
                        <div className="text-[10px] text-zinc-400 mt-1">Reason: {app.notes}</div>
                      </div>
                      <span className="text-[9px] font-mono font-bold bg-zinc-900 text-zinc-300 px-2 py-0.5 rounded-full border border-zinc-800">{app.time}</span>
                    </div>

                    <div className="flex justify-between items-center pt-2.5 border-t border-zinc-800/50">
                      <span className="text-[10px] text-zinc-500 font-semibold">{app.date}</span>
                      
                      {app.type === "Video Consultation" ? (
                        <button
                          type="button"
                          onClick={() => triggerVideoCall(app)}
                          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer transition shadow-sm"
                        >
                          <Video className="w-3.5 h-3.5" /> Start Telehealth
                        </button>
                      ) : (
                        <span className="text-[10px] font-bold text-zinc-400 bg-zinc-900 border border-zinc-850 px-2.5 py-1 rounded-lg">
                          In-Person Visit
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>

      {/* HIPAA teleconference Call Simulation Overlay modal */}
      {activeCall && (
        <div className="fixed inset-0 bg-zinc-950/95 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#09090b] w-full max-w-5xl rounded-3xl overflow-hidden border border-zinc-800 shadow-2xl grid grid-cols-1 lg:grid-cols-12 h-[550px]">
            
            {/* Left side (8 cols): Simulated Camera feed layout */}
            <div className="lg:col-span-8 bg-zinc-950 p-6 flex flex-col justify-between relative overflow-hidden h-full">
              
              {/* Header overlay */}
              <div className="relative z-10 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 bg-rose-500 rounded-full animate-ping" />
                  <div className="text-xs text-zinc-300 font-semibold">
                    Telehealth consultation with <span className="text-white font-bold">{activeCall.doctorName}</span>
                  </div>
                </div>
                <div className="text-[10px] bg-indigo-500/10 text-indigo-400 px-2.5 py-1 rounded-full font-mono font-bold border border-indigo-500/20">
                  HIPAA-SECURE CHANNEL
                </div>
              </div>

              {/* Centered video panels */}
              <div className="my-auto grid grid-cols-1 md:grid-cols-2 gap-4 h-[350px] items-center relative z-10">
                
                {/* Panel 1: Doctor Camera simulated feed */}
                <div className="bg-zinc-900 rounded-2xl border border-zinc-800 h-full relative overflow-hidden flex flex-col justify-between p-4">
                  {!isVideoOff ? (
                    <div className="absolute inset-0 bg-gradient-to-tr from-zinc-950 to-zinc-900/20 pointer-events-none" />
                  ) : null}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <img
                      src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=300"
                      alt="Doctor camera stream"
                      className="w-32 h-32 rounded-full border-4 border-indigo-500/30 object-cover"
                    />
                  </div>
                  <div className="relative z-10 self-start text-[10px] bg-zinc-950/80 text-zinc-300 px-2 py-0.5 rounded">
                    {activeCall.doctorName} (Host)
                  </div>
                  <div className="relative z-10 self-end text-[10px] bg-indigo-600 text-white font-bold px-2 py-0.5 rounded">
                    Audio Linked
                  </div>
                </div>

                {/* Panel 2: Patient camera simulated feed */}
                <div className="bg-zinc-900 rounded-2xl border border-zinc-800 h-full relative overflow-hidden flex flex-col justify-between p-4">
                  <div className="absolute inset-0 flex items-center justify-center">
                    {isVideoOff ? (
                      <div className="text-xs text-zinc-500 font-mono">Camera Feed Muted</div>
                    ) : (
                      <div className="w-24 h-24 rounded-full bg-zinc-850 flex items-center justify-center border-2 border-zinc-750 overflow-hidden text-white font-bold font-display text-2xl">
                        AJ
                      </div>
                    )}
                  </div>
                  <div className="relative z-10 self-start text-[10px] bg-zinc-950/80 text-zinc-300 px-2 py-0.5 rounded">
                    Alex Johnson (You)
                  </div>
                  <div className="relative z-10 self-end flex gap-1.5">
                    {isMuted && <span className="text-[8px] bg-rose-500/25 text-rose-400 px-1.5 py-0.5 rounded">Muted</span>}
                  </div>
                </div>
              </div>

              {/* Call Controls Bar */}
              <div className="relative z-10 bg-zinc-900/90 p-3 rounded-2xl border border-zinc-800 flex justify-center items-center gap-4 max-w-sm mx-auto w-full">
                <button
                  type="button"
                  onClick={() => setIsMuted(!isMuted)}
                  className={`p-2.5 rounded-xl transition cursor-pointer ${isMuted ? "bg-rose-500 text-white" : "bg-zinc-800 hover:bg-zinc-750 text-zinc-300"}`}
                >
                  <MicOff className="w-4.5 h-4.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsVideoOff(!isVideoOff)}
                  className={`p-2.5 rounded-xl transition cursor-pointer ${isVideoOff ? "bg-rose-500 text-white" : "bg-zinc-800 hover:bg-zinc-750 text-zinc-300"}`}
                >
                  <VideoOff className="w-4.5 h-4.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCall(null)}
                  className="p-2.5 rounded-xl bg-rose-650 hover:bg-rose-700 text-white transition animate-pulse cursor-pointer"
                >
                  <PhoneOff className="w-4.5 h-4.5" />
                </button>
              </div>
            </div>

            {/* Right side (4 cols): Chat Panel */}
            <div className="lg:col-span-4 bg-zinc-900 border-l border-zinc-800 h-full flex flex-col justify-between">
              
              {/* Header */}
              <div className="p-4 bg-zinc-950/80 border-b border-zinc-800/80 flex justify-between items-center">
                <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-indigo-400" />
                  Live Session Chat
                </h4>
                <button
                  onClick={() => setActiveCall(null)}
                  className="p-1 text-zinc-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Logs */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-[11px]">
                {callChatLogs.map((log, idx) => (
                  <div
                    key={idx}
                    className={`flex flex-col ${
                      log.sender === "You" 
                        ? "items-end text-right" 
                        : log.sender === "System"
                          ? "items-center text-center opacity-65"
                          : "items-start text-left"
                    }`}
                  >
                    <div className={`p-2.5 rounded-xl max-w-[90%] ${
                      log.sender === "You"
                        ? "bg-indigo-650 text-white rounded-tr-none"
                        : log.sender === "System"
                          ? "bg-zinc-950 border border-zinc-850 text-zinc-500 font-mono text-[9px] w-full"
                          : "bg-zinc-850 text-zinc-200 rounded-tl-none border border-zinc-800"
                    }`}>
                      {log.text}
                    </div>
                    <span className="text-[8px] text-zinc-500 mt-0.5 px-0.5">{log.sender}</span>
                  </div>
                ))}
              </div>

              {/* Input form */}
              <form onSubmit={handleSendCallChat} className="p-3 bg-zinc-950/60 border-t border-zinc-800 flex gap-2">
                <input
                  type="text"
                  placeholder="Type session query..."
                  value={callChatText}
                  onChange={(e) => setCallChatText(e.target.value)}
                  className="flex-1 bg-zinc-900 border border-zinc-800 focus:border-indigo-500 rounded-xl px-3 py-1.5 text-xs text-white outline-none"
                />
                <button
                  type="submit"
                  className="p-1.5 bg-indigo-600 rounded-xl text-white hover:bg-indigo-500 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
