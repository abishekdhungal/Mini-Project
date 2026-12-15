import React, { useState } from "react";
import { PlusCircle, CheckCircle, Bell, ArrowRight, ShieldCheck, MapPin, Sparkles, Coffee, AlertTriangle } from "lucide-react";
import { UserData, Medication } from "../types";

interface MedicineManagerProps {
  user: UserData;
  onAddMedication: (med: any) => void;
  onToggleMedication: (id: string) => void;
}

export default function MedicineManager({ user, onAddMedication, onToggleMedication }: MedicineManagerProps) {
  // Add state
  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [frequency, setFrequency] = useState("Once daily");
  const [time, setTime] = useState("08:00 AM");
  const [totalPills, setTotalPills] = useState<number>(30);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Pharmacy simulation
  const [selectedPharmacy, setSelectedPharmacy] = useState<number>(0);
  const pharmacies = [
    { name: "CVS Pharmacy Express", address: "1482 Pine Blvd, Medical District", distance: "0.4 miles", phone: "(555) 123-9988", hours: "Open 24 Hours", lat: "37.78", lng: "-122.41" },
    { name: "Walgreens Clinical Pharmacy", address: "893 Oak Ave, Lower Heights", distance: "0.9 miles", phone: "(555) 456-1122", hours: "08:00 AM - 10:00 PM", lat: "37.79", lng: "-122.40" },
    { name: "Aura Community Pharmacy", address: "202 Sutter St, Central plaza", distance: "1.2 miles", phone: "(555) 987-3344", hours: "09:00 AM - 07:00 PM", lat: "37.77", lng: "-122.42" }
  ];

  const handleAddMed = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name.trim() || !dosage.trim() || !frequency.trim()) {
      setError("Please fill out Name, Dosage, and Frequency.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/medications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.id}`
        },
        body: JSON.stringify({ name, dosage, frequency, time, totalPills })
      });

      const data = await response.json();
      if (response.ok) {
        onAddMedication(data);
        setName("");
        setDosage("");
        setFrequency("Once daily");
        setTime("08:00 AM");
        setTotalPills(30);
      } else {
        setError(data.error || "Failed to add medication.");
      }
    } catch (err) {
      setError("Connection failure. Check dev server.");
    } finally {
      setLoading(false);
    }
  };

  const calculateOverallProgress = () => {
    if (user.medications.length === 0) return 0;
    const taken = user.medications.filter(m => m.takenToday).length;
    return Math.round((taken / user.medications.length) * 100);
  };

  return (
    <div id="medicine-panel" className="space-y-6 font-sans">
      
      {/* Overview stats header */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Adherence Progress Bar Card */}
        <div className="bg-[#121214] p-5 rounded-2xl border border-zinc-800 shadow-sm md:col-span-2 flex flex-col justify-between space-y-4">
          <div>
            <h2 className="text-lg font-semibold font-display text-white">Today's Medication Progress</h2>
            <p className="text-xs text-zinc-400">Track doses successfully completed throughout the day.</p>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold text-zinc-350">
              <span>Overall Adherence Rate</span>
              <span className="text-indigo-400 font-mono font-bold">{calculateOverallProgress()}%</span>
            </div>
            {/* Real Progress Bar */}
            <div className="w-full h-3 bg-zinc-950 rounded-full overflow-hidden">
              <div 
                className="h-full bg-indigo-650 rounded-full transition-all duration-500" 
                style={{ width: `${calculateOverallProgress()}%` }}
              />
            </div>
          </div>
          <div className="text-[10px] text-zinc-500 flex items-center gap-1.5">
            <CheckCircle className="w-3.5 h-3.5 text-indigo-400" />
            Adhering to medical regimens reduces Asthma event risks by up to 85%.
          </div>
        </div>

        {/* AI Health Tip Box */}
        <div className="bg-zinc-900 text-white p-5 rounded-2xl border border-zinc-800 shadow-lg flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-2 right-2 opacity-5">
            <Sparkles className="w-24 h-24 text-indigo-400" />
          </div>
          <div className="flex items-center gap-1.5 text-indigo-400 font-bold font-mono text-[9px] uppercase pb-2">
            <Sparkles className="w-3.5 h-3.5" /> AI Health Tip
          </div>
          <div className="space-y-1.5 my-auto">
            <h4 className="text-xs font-bold text-white">Loratadine Intake Guide</h4>
            <p className="text-[11px] text-zinc-300 leading-normal">
              Take seasonal antihistamines 30 minutes before outdoor exposure during peak pollen counts (10 AM - 4 PM) for maximum asthma prevention.
            </p>
          </div>
          <div className="pt-2 text-[8px] text-zinc-500 font-mono">
            AURA CLINICAL KNOWLEDGE CORE v2.1
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column (7 cols): Schedule and Pharmacy Map */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Upcoming Doses checklist */}
          <div className="bg-[#121214] p-6 rounded-2xl border border-zinc-800 shadow-sm space-y-4">
            <h3 className="text-base font-semibold font-display text-white">Today's Dose Schedule</h3>
            <div className="divide-y divide-zinc-800">
              {user.medications.length === 0 ? (
                <div className="py-8 text-center text-xs text-zinc-500">No active medications logged in scheduler.</div>
              ) : (
                user.medications.map((med) => (
                  <div key={med.id} className="py-3.5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onToggleMedication(med.id)}
                        className={`w-6 h-6 rounded-lg border flex items-center justify-center transition cursor-pointer ${
                          med.takenToday 
                            ? "bg-indigo-600 border-indigo-600 text-white" 
                            : "border-zinc-700 hover:border-zinc-600 bg-zinc-950"
                        }`}
                      >
                        {med.takenToday && <span className="text-[10px] font-bold">✓</span>}
                      </button>
                      <div>
                        <div className="text-xs font-bold text-white flex items-center gap-2">
                          <span>{med.name}</span>
                          {med.refillAlert && (
                            <span className="text-[8px] bg-amber-500/10 text-amber-450 border border-amber-500/20 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider animate-pulse">
                              Refill Alert
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-zinc-400">
                          {med.dosage} • {med.frequency} • {med.remaining} pills left
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] text-zinc-400 font-mono bg-zinc-950 px-2 py-0.5 rounded border border-zinc-800">
                        {med.time}
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleMedication(med.id)}
                        className={`text-[10px] font-semibold px-2.5 py-1 rounded-lg border transition cursor-pointer ${
                          med.takenToday 
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                            : "bg-zinc-900 text-zinc-300 hover:bg-zinc-800 border-zinc-800"
                        }`}
                      >
                        {med.takenToday ? "Completed" : "Mark Taken"}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Nearest Pharmacy Locator with styled map simulation */}
          <div className="bg-[#121214] p-6 rounded-2xl border border-zinc-800 shadow-sm space-y-4">
            <div>
              <h3 className="text-base font-semibold font-display text-white">Affiliated Care Pharmacies</h3>
              <p className="text-xs text-zinc-400">Secure digital prescription sharing is active with selected pharmacies.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              {/* Pharmacy list */}
              <div className="md:col-span-5 space-y-2.5">
                {pharmacies.map((ph, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedPharmacy(idx)}
                    className={`w-full text-left p-3 rounded-xl border transition flex flex-col justify-between text-xs cursor-pointer ${
                      selectedPharmacy === idx
                        ? "bg-indigo-500/10 border-indigo-500/20 text-indigo-300"
                        : "bg-zinc-950 hover:bg-zinc-900 border-zinc-850 text-zinc-450"
                    }`}
                  >
                    <div>
                      <div className="font-bold flex items-center gap-1 text-white">
                        <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                        <span className="truncate">{ph.name}</span>
                      </div>
                      <div className="text-[10px] text-zinc-450 mt-0.5 truncate">{ph.address}</div>
                    </div>
                    <div className="flex justify-between items-center mt-2 pt-1.5 border-t border-zinc-800/40 text-[9px] text-zinc-500 font-semibold">
                      <span>{ph.hours}</span>
                      <span className="text-indigo-400 font-bold">{ph.distance}</span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Styled map container */}
              <div className="md:col-span-7 bg-zinc-950 rounded-2xl border border-zinc-800 p-4 relative overflow-hidden min-h-[180px] flex items-center justify-center">
                {/* Simulated Grid Streets Vector Drawing */}
                <div className="absolute inset-0 bg-[#0d0d0f] pointer-events-none">
                  {/* Grid lines simulating streets */}
                  <div className="absolute inset-0 bg-grid-zinc-900" style={{ backgroundImage: "radial-gradient(#27272a 1px, transparent 1px)", backgroundSize: "20px 20px" }} />
                  <div className="absolute h-4 w-full bg-zinc-900/60 top-1/3 rotate-2" />
                  <div className="absolute h-full w-4 bg-zinc-900/60 left-1/3 -rotate-6" />
                  <div className="absolute h-5 w-full bg-zinc-900/60 bottom-1/4 -rotate-1" />
                  <div className="absolute h-full w-5 bg-zinc-900/60 right-1/4 rotate-12" />
                </div>

                {/* Markers on the map */}
                {pharmacies.map((ph, idx) => (
                  <div
                    key={idx}
                    className="absolute transition-transform duration-300"
                    style={{
                      top: idx === 0 ? "35%" : idx === 1 ? "65%" : "20%",
                      left: idx === 0 ? "40%" : idx === 1 ? "25%" : "75%",
                    }}
                  >
                    <div className="relative group">
                      <div className={`p-1.5 rounded-full shadow-lg border transition ${
                        selectedPharmacy === idx 
                          ? "bg-indigo-650 text-white scale-125 border-white" 
                          : "bg-zinc-900 text-zinc-350 border-zinc-700 scale-100 hover:scale-110"
                      }`}>
                        <MapPin className="w-4.5 h-4.5" />
                      </div>
                      <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap bg-zinc-900 text-white px-1.5 py-0.5 rounded text-[8px] font-semibold opacity-0 group-hover:opacity-100 transition">
                        {ph.name}
                      </div>
                    </div>
                  </div>
                ))}

                {/* Floating GPS Target overlay */}
                <div className="absolute bottom-3 left-3 bg-zinc-900 px-2.5 py-1 rounded-lg border border-zinc-850 text-[9px] font-bold text-zinc-400 shadow-sm flex items-center gap-1 pointer-events-none">
                  <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-ping" />
                  GPS Calibrated
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (5 cols): Add Medication Quick Action Card */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#121214] p-6 rounded-2xl border border-zinc-800 shadow-sm space-y-4">
            <div>
              <h3 className="text-base font-semibold font-display text-white">Add Medication Schedule</h3>
              <p className="text-xs text-zinc-400">Register new medical schedules or prescriptions.</p>
            </div>

            {error && (
              <div className="p-3 bg-rose-950/40 text-rose-400 text-xs rounded-xl border border-rose-900/40 flex gap-2 items-center">
                <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleAddMed} className="space-y-4 text-xs font-semibold text-zinc-400">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-zinc-400">Medication Name</label>
                <input
                  type="text"
                  placeholder="e.g. Ventolin HFA Inhaler"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-2.5 bg-zinc-950 border border-zinc-850 text-white rounded-xl outline-none focus:border-indigo-500 focus:bg-zinc-950 transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-zinc-400">Dosage</label>
                  <input
                    type="text"
                    placeholder="e.g. 100 mcg (1 puff)"
                    required
                    value={dosage}
                    onChange={(e) => setDosage(e.target.value)}
                    className="w-full p-2.5 bg-zinc-950 border border-zinc-850 text-white rounded-xl outline-none focus:border-indigo-500 focus:bg-zinc-950 transition"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-zinc-400">Total Pills / Doses</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={totalPills}
                    onChange={(e) => setTotalPills(Number(e.target.value))}
                    className="w-full p-2.5 bg-zinc-950 border border-zinc-850 text-white rounded-xl outline-none focus:border-indigo-500 focus:bg-zinc-950 transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-zinc-400">Frequency</label>
                  <select
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value)}
                    className="w-full p-2.5 bg-zinc-950 border border-zinc-850 text-white rounded-xl outline-none focus:border-indigo-500 focus:bg-zinc-950 transition"
                  >
                    <option>Once daily</option>
                    <option>Twice daily</option>
                    <option>As needed (PRN)</option>
                    <option>Three times daily</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-zinc-400">Time</label>
                  <input
                    type="text"
                    placeholder="e.g. 08:30 AM"
                    required
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full p-2.5 bg-zinc-950 border border-zinc-850 text-white rounded-xl outline-none focus:border-indigo-500 focus:bg-zinc-950 transition"
                  />
                </div>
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
                    <PlusCircle className="w-4.5 h-4.5" /> Save Medication Schedule
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}
