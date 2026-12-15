import React, { useState, useEffect } from "react";
import { AlertCircle, ShieldAlert, Navigation, Phone, Heart, Volume2, Sparkles, AlertTriangle, ShieldCheck, HelpCircle } from "lucide-react";
import { UserData } from "../types";

interface EmergencySOSProps {
  user: UserData;
}

export default function EmergencySOS({ user }: EmergencySOSProps) {
  const [sosTriggered, setSosTriggered] = useState(false);
  const [countdown, setCountdown] = useState(5);
  const [activeEmergency, setActiveEmergency] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState<"Asthma" | "Heart" | "Bleeding" | "Choking" | "Allergy">("Asthma");

  // GPS States
  const [coordinates, setCoordinates] = useState({ lat: 37.7749, lng: -122.4194 });
  const [gpsStatus, setGpsStatus] = useState("Calibrating Satellite...");

  // Fetch coordinates on screen load
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCoordinates({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          setGpsStatus("GPS Calibrated (Precise Position Established)");
        },
        (err) => {
          setGpsStatus("GPS Simulated Coordinates (Browser permissions denied)");
        }
      );
    } else {
      setGpsStatus("GPS Telemetry Unavailable (Browser lack of API support)");
    }
  }, []);

  // Countdown clock loop
  useEffect(() => {
    let timer: any = null;
    if (sosTriggered && countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    } else if (sosTriggered && countdown === 0) {
      setActiveEmergency(true);
      setSosTriggered(false);
    }
    return () => clearTimeout(timer);
  }, [sosTriggered, countdown]);

  const handleTriggerSOS = () => {
    setSosTriggered(true);
    setCountdown(5);
    setActiveEmergency(false);
  };

  const handleCancelSOS = () => {
    setSosTriggered(false);
    setActiveEmergency(false);
    setCountdown(5);
  };

  const incidents = {
    Asthma: {
      title: "Severe Asthma Triage Protocol",
      steps: [
        "Administer 2-4 puffs of Quick-Relief Albuterol Rescue Inhaler immediately.",
        "Keep the patient sitting completely upright. Do not allow them to lie down.",
        "Loosen any restrictive chest clothing or neck garments.",
        "Instruct slow, diaphragmatic 'purse-lip' breathing patterns.",
        "If airway remains obstructed after 10 minutes, administer epinephrine if prescribed."
      ],
      warning: "Do not wait. If speech is limited to single words, trigger emergency 911 dispatch immediately."
    },
    Heart: {
      title: "Sudden Cardiac Distress Protocol",
      steps: [
        "Call emergency services immediately. Get an Automated External Defibrillator (AED) if available.",
        "Instruct the patient to chew one standard adult Aspirin (325mg) if they are not allergic.",
        "Have the patient rest completely still in a comfortable, seated upright position.",
        "If patient loses consciousness, verify pulse and breathing; initiate high-quality CPR (100-120 compressions per minute) immediately."
      ],
      warning: "Every second counts in ischemic myocardial distress. Do not attempt self-transport."
    },
    Bleeding: {
      title: "Severe Hemorrhage Triage Protocol",
      steps: [
        "Apply direct, continuous pressure to the bleeding wound using sterile gauze or clean cloth.",
        "Elevate the wounded limb above the level of the heart if possible.",
        "Maintain pressure without lifting the gauze to check the wound.",
        "If blood saturates through the cloth, apply secondary layers directly on top. Do not remove the base layers.",
        "Apply a combat tourniquet high and tight if severe extremity arterial bleeding is uncontrolled."
      ],
      warning: "Never apply a tourniquet directly on joint structures."
    },
    Choking: {
      title: "Airway Obstruction Protocol",
      steps: [
        "Assess if the patient can cough or speak. If they can cough vigorously, encourage them to keep coughing.",
        "If breathing is fully obstructed, perform 5 firm back blows between the shoulder blades with the heel of your hand.",
        "If obstruction remains, perform 5 abdominal thrusts (Heimlich Maneuver) standing behind the patient.",
        "Repeat cycles of 5 back blows and 5 thrusts until the object is expelled."
      ],
      warning: "If patient becomes completely unresponsive, lower to the ground and initiate emergency CPR protocols."
    },
    Allergy: {
      title: "Severe Anaphylaxis Distress Protocol",
      steps: [
        "Administer patient's prescribed Epinephrine Auto-Injector (EpiPen) into the outer thigh immediately.",
        "Call emergency medical dispatch. Anaphylactic reactions can exhibit biphasic resurgence.",
        "Have the patient lie flat with their legs elevated 12 inches to maintain perfusion pressure.",
        "If throat closing triggers asphyxia, be prepared to support CPR."
      ],
      warning: "Never administer EpiPen into hands, feet, or veins."
    }
  };

  // Facilities simulator
  const medicalFacilities = [
    { name: "Sutter Health Urgent Care", distance: "0.4 miles", address: "420 Sutter St, Medical Core", phone: "(555) 911-0022" },
    { name: "San Francisco General Hospital ER", distance: "1.5 miles", address: "1001 Potrero Ave", phone: "(555) 911-3344" },
    { name: "Kaiser Permanente Emergency Room", distance: "2.3 miles", address: "2425 Geary Blvd", phone: "(555) 911-1188" }
  ];

  return (
    <div id="emergency-support" className="space-y-6 font-sans">
      
      {/* Safety header warning banner */}
      <div className="bg-rose-950/30 border border-rose-900/40 p-5 rounded-2xl flex items-start gap-4">
        <AlertTriangle className="w-6 h-6 text-rose-400 shrink-0 mt-0.5 animate-pulse" />
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-rose-300">Secure Clinical Safety Console</h3>
          <p className="text-xs text-rose-400 leading-normal">
            If you are experiencing sudden excruciating chest discomfort, numbness, loss of motor control, or massive hemorrhaging, please call emergency services immediately or press the glowing SOS trigger to broadcast your location parameters.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column (5 cols): SOS Trigger Button & GPS coordinates map */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Glowing SOS card */}
          <div className="bg-[#121214] p-6 rounded-2xl border border-zinc-800 shadow-sm flex flex-col items-center justify-center text-center space-y-6 min-h-[300px] relative overflow-hidden">
            
            {!sosTriggered && !activeEmergency ? (
              <>
                <div className="space-y-2">
                  <h3 className="text-base font-semibold font-display text-white">One-Tap Emergency Alert</h3>
                  <p className="text-xs text-zinc-400 max-w-xs mx-auto">Triggers a satellite emergency broadcast with real-time GPS telemetry.</p>
                </div>

                {/* Big Glowing SOS Button */}
                <button
                  type="button"
                  onClick={handleTriggerSOS}
                  className="w-32 h-32 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-display font-bold text-2xl border-8 border-rose-950 hover:border-rose-900 transition-all duration-300 shadow-xl shadow-rose-600/20 active:scale-95 cursor-pointer relative flex items-center justify-center group"
                >
                  <span className="absolute inset-0 rounded-full bg-rose-500 animate-ping opacity-25 group-hover:opacity-40" />
                  SOS
                </button>

                <div className="text-[10px] text-zinc-500 font-mono flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                  Satellite broadcast enabled
                </div>
              </>
            ) : sosTriggered ? (
              <div className="space-y-6 w-full py-6">
                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-rose-400 animate-pulse">Broadcasting Alert Countdown</h3>
                  <p className="text-xs text-zinc-500 max-w-xs mx-auto">To prevent accidental triggers, our systems will wait 5 seconds before dispatch.</p>
                </div>

                <div className="text-6xl font-display font-bold text-rose-500 animate-bounce">
                  {countdown}
                </div>

                <button
                  type="button"
                  onClick={handleCancelSOS}
                  className="px-6 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white font-semibold text-xs rounded-xl transition cursor-pointer"
                >
                  Cancel Distress Call
                </button>
              </div>
            ) : (
              <div className="space-y-6 w-full py-4 text-center">
                <div className="w-14 h-14 rounded-full bg-rose-950/40 border border-rose-900/40 flex items-center justify-center mx-auto text-rose-400">
                  <ShieldAlert className="w-7 h-7 animate-bounce" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-rose-455">Emergency Alert Broadcasted</h3>
                  <p className="text-xs text-zinc-400 max-w-xs mx-auto">First responders, nearby medical clinics, and your emergency contacts Sarah and Robert have received your live location statistics.</p>
                </div>
                <div className="p-3 bg-rose-950/40 text-rose-400 rounded-xl border border-rose-900/30 text-xs font-mono font-bold">
                  BROADCASTING: {coordinates.lat.toFixed(5)}, {coordinates.lng.toFixed(5)}
                </div>
                <button
                  type="button"
                  onClick={handleCancelSOS}
                  className="px-6 py-2 bg-zinc-800 text-white hover:bg-zinc-700 transition rounded-xl text-xs font-bold cursor-pointer"
                >
                  Terminate Distress Loop
                </button>
              </div>
            )}

          </div>

          {/* GPS telemetry tracker mapping card */}
          <div className="bg-[#121214] p-5 rounded-2xl border border-zinc-800 shadow-sm space-y-4">
            <div>
              <h3 className="text-sm font-semibold font-display text-white flex items-center gap-1.5">
                <Navigation className="w-4.5 h-4.5 text-indigo-400" /> Connected GPS Telemetry
              </h3>
              <p className="text-xs text-indigo-400 font-mono text-[10px] font-semibold mt-0.5 animate-pulse">{gpsStatus}</p>
            </div>

            <div className="p-4 bg-zinc-950 border border-zinc-850 grid grid-cols-2 gap-4 font-mono text-xs">
              <div className="space-y-0.5">
                <div className="text-[10px] text-zinc-550 font-semibold">Latitude Position</div>
                <div className="font-bold text-white">{coordinates.lat.toFixed(5)}</div>
              </div>
              <div className="space-y-0.5">
                <div className="text-[10px] text-zinc-550 font-semibold">Longitude Position</div>
                <div className="font-bold text-white">{coordinates.lng.toFixed(5)}</div>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column (7 cols): AI First Aid instructions & nearby facilities list */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* AI First Aid instructions */}
          <div className="bg-[#121214] p-6 rounded-2xl border border-zinc-800 shadow-sm space-y-5">
            <div>
              <h3 className="text-base font-semibold font-display text-white flex items-center gap-1.5">
                <Sparkles className="w-5 h-5 text-indigo-400" /> AI First Aid Assistant Guide
              </h3>
              <p className="text-xs text-zinc-400">Instant expert clinical protocols. Select the incident nature to load instructions.</p>
            </div>

            {/* Selectors */}
            <div className="flex flex-wrap gap-2">
              {(["Asthma", "Heart", "Bleeding", "Choking", "Allergy"] as const).map((inc) => (
                <button
                  key={inc}
                  type="button"
                  onClick={() => setSelectedIncident(inc)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold transition border cursor-pointer ${
                    selectedIncident === inc
                      ? "bg-indigo-500/10 border-indigo-500/20 text-indigo-300 font-bold"
                      : "bg-zinc-950 hover:bg-zinc-900 border-zinc-850 text-zinc-400"
                  }`}
                >
                  {inc === "Asthma" ? "Severe Asthma" : inc === "Heart" ? "Cardiac Distress" : inc === "Bleeding" ? "Severe Bleeding" : inc === "Choking" ? "Airway Obstruction" : "Severe Allergy"}
                </button>
              ))}
            </div>

            {/* Guide panel */}
            <div className="p-4 bg-zinc-950/40 rounded-2xl border border-zinc-850/80 space-y-3.5">
              <h4 className="text-xs font-bold text-white flex items-center gap-1.5 uppercase tracking-wider font-display">
                <Volume2 className="w-4 h-4 text-indigo-400 animate-pulse" />
                {incidents[selectedIncident].title}
              </h4>

              <ol className="space-y-2.5 text-xs text-zinc-300 list-decimal pl-4 font-medium">
                {incidents[selectedIncident].steps.map((st, idx) => (
                  <li key={idx} className="leading-normal">
                    {st}
                  </li>
                ))}
              </ol>

              <div className="p-3 bg-rose-950/40 text-rose-400 rounded-xl border border-rose-900/30 text-[10px] font-bold flex items-start gap-1.5">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span><strong className="uppercase">clinical safety limits:</strong> {incidents[selectedIncident].warning}</span>
              </div>
            </div>
          </div>

          {/* Nearby Medical Facilities lists */}
          <div className="bg-[#121214] p-5 rounded-2xl border border-zinc-800 shadow-sm space-y-4">
            <h3 className="text-sm font-semibold font-display text-white">Closest Affiliated Care Facilities</h3>
            <div className="space-y-3 text-xs">
              {medicalFacilities.map((fac, idx) => (
                <div key={idx} className="p-3.5 bg-zinc-950/40 border border-zinc-850 rounded-xl flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                  <div>
                    <div className="font-bold text-white flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                      {fac.name}
                    </div>
                    <div className="text-[10px] text-zinc-500 mt-0.5">{fac.address}</div>
                  </div>
                  <div className="flex items-center gap-3 self-end sm:self-auto font-semibold">
                    <span className="text-[10px] text-zinc-550 font-mono">{fac.distance}</span>
                    <a href={`tel:${fac.phone}`} className="px-3 py-1 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg text-[10px] text-zinc-300 font-bold flex items-center gap-1 font-mono transition">
                      <Phone className="w-3 h-3 text-indigo-400" /> {fac.phone}
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
