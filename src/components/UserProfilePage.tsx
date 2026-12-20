import React, { useState } from "react";
import { User, ShieldCheck, Heart, Award, CreditCard, Watch, Phone, Save, Plus, Trash, ToggleLeft, ToggleRight } from "lucide-react";
import { UserData } from "../types";

interface UserProfilePageProps {
  user: UserData;
  onUpdateProfile: (updatedProfile: any) => void;
}

export default function UserProfilePage({ user, onUpdateProfile }: UserProfilePageProps) {
  // Local profile states
  const [age, setAge] = useState(user.profile.age);
  const [gender, setGender] = useState(user.profile.gender);
  const [height, setHeight] = useState(user.profile.height);
  const [weight, setWeight] = useState(user.profile.weight);

  // Lists
  const [chronicConditions, setChronicConditions] = useState<string[]>(user.profile.chronicConditions);
  const [newCondition, setNewCondition] = useState("");

  const [allergies, setAllergies] = useState<string[]>(user.profile.allergies);
  const [newAllergy, setNewAllergy] = useState("");

  // Insurance
  const [insuranceProvider, setInsuranceProvider] = useState(user.profile.insurancePolicy.provider);
  const [policyNumber, setPolicyNumber] = useState(user.profile.insurancePolicy.policyNumber);
  const [coverageType, setCoverageType] = useState(user.profile.insurancePolicy.coverageType);

  // Security Toggles Simulation
  const [twoFactor, setTwoFactor] = useState(true);
  const [deviceSync, setDeviceSync] = useState(true);
  const [biometricAuth, setBiometricAuth] = useState(false);
  const [dataSharing, setDataSharing] = useState(true);

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);

    try {
      const response = await fetch("/api/patient/profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.id}`
        },
        body: JSON.stringify({
          age,
          gender,
          height,
          weight,
          chronicConditions,
          allergies,
          insurancePolicy: {
            provider: insuranceProvider,
            policyNumber: policyNumber,
            coverageType: coverageType
          }
        })
      });

      const data = await response.json();
      if (response.ok) {
        onUpdateProfile(data);
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const addCondition = () => {
    if (newCondition.trim() && !chronicConditions.includes(newCondition.trim())) {
      setChronicConditions([...chronicConditions, newCondition.trim()]);
      setNewCondition("");
    }
  };

  const removeCondition = (cond: string) => {
    setChronicConditions(chronicConditions.filter(c => c !== cond));
  };

  const addAllergy = () => {
    if (newAllergy.trim() && !allergies.includes(newAllergy.trim())) {
      setAllergies([...allergies, newAllergy.trim()]);
      setNewAllergy("");
    }
  };

  const removeAllergy = (allg: string) => {
    setAllergies(allergies.filter(a => a !== allg));
  };

  return (
    <div id="user-profile-page" className="space-y-6 font-sans">
      
      {/* Top Welcome Card */}
      <div className="bg-[#121214] p-6 rounded-2xl border border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm">
        <div className="flex items-center gap-4">
          <img 
            src={user.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200"} 
            alt="Alex Johnson" 
            className="w-16 h-16 rounded-full object-cover border-4 border-zinc-800 shadow-md"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-display font-bold text-white">{user.fullName}</h1>
              <span className="px-2.5 py-0.5 bg-indigo-500/10 text-indigo-400 text-[10px] font-bold rounded-full border border-indigo-500/20 flex items-center gap-1 animate-pulse">
                <Award className="w-3 h-3 text-indigo-455" /> Premium Member
              </span>
            </div>
            <p className="text-xs text-zinc-500 font-medium">Registered email: {user.username}</p>
          </div>
        </div>

        <div className="text-[10px] bg-zinc-950 text-zinc-400 px-3.5 py-1.5 rounded-xl border border-zinc-800 flex items-center gap-1.5 font-mono">
          <ShieldCheck className="w-4 h-4 text-indigo-400" />
          HIPAA Policy ID: 091-AHX-993
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left column (7 cols): Main Forms & conditions */}
        <div className="lg:col-span-7 bg-[#121214] p-6 rounded-2xl border border-zinc-800 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
            <h3 className="text-base font-semibold font-display text-white">Clinical Bio-data & Personal Details</h3>
            <span className="text-[10px] font-semibold text-zinc-500">ID: {user.id}</span>
          </div>

          <form onSubmit={handleSave} className="space-y-6">
            
            {/* Bio grid inputs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-semibold text-zinc-400">
              <div className="space-y-1">
                <label>Age (years)</label>
                <input 
                  type="number" 
                  value={age} 
                  onChange={(e) => setAge(Number(e.target.value))}
                  className="w-full p-2.5 bg-zinc-950 border border-zinc-850 rounded-xl text-white outline-none focus:border-indigo-500 focus:bg-zinc-950 transition"
                />
              </div>
              <div className="space-y-1">
                <label>Biological Sex</label>
                <select 
                  value={gender} 
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full p-2.5 bg-zinc-950 border border-zinc-850 rounded-xl text-white outline-none focus:border-indigo-500 focus:bg-zinc-950 transition"
                >
                  <option>Male</option>
                  <option>Female</option>
                  <option>Non-Binary</option>
                  <option>Prefer not to state</option>
                </select>
              </div>
              <div className="space-y-1">
                <label>Height (cm/in)</label>
                <input 
                  type="text" 
                  value={height} 
                  onChange={(e) => setHeight(e.target.value)}
                  className="w-full p-2.5 bg-zinc-950 border border-zinc-850 rounded-xl text-white outline-none focus:border-indigo-500 focus:bg-zinc-950 transition"
                />
              </div>
              <div className="space-y-1">
                <label>Weight (kg/lbs)</label>
                <input 
                  type="text" 
                  value={weight} 
                  onChange={(e) => setWeight(e.target.value)}
                  className="w-full p-2.5 bg-zinc-950 border border-zinc-850 rounded-xl text-white outline-none focus:border-indigo-500 focus:bg-zinc-950 transition"
                />
              </div>
            </div>

            {/* Chronic Conditions Checker lists */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
              
              {/* Chronic conditions */}
              <div className="space-y-2">
                <label className="block font-bold text-zinc-300">Chronic Care Tracking</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. Mild Asthma"
                    value={newCondition}
                    onChange={(e) => setNewCondition(e.target.value)}
                    className="flex-1 p-2 bg-zinc-950 border border-zinc-850 text-white rounded-xl outline-none focus:border-indigo-500 focus:bg-zinc-950 text-xs"
                  />
                  <button 
                    type="button" 
                    onClick={addCondition}
                    className="p-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 rounded-xl transition border border-zinc-800 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {chronicConditions.map((cond, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded text-[10px] font-semibold">
                      {cond}
                      <button type="button" onClick={() => removeCondition(cond)} className="hover:text-rose-400 font-bold ml-1 cursor-pointer">×</button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Allergies list */}
              <div className="space-y-2">
                <label className="block font-bold text-zinc-300">Known Clinical Allergies</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. Penicillin"
                    value={newAllergy}
                    onChange={(e) => setNewAllergy(e.target.value)}
                    className="flex-1 p-2 bg-zinc-950 border border-zinc-850 text-white rounded-xl outline-none focus:border-indigo-500 focus:bg-zinc-950 text-xs"
                  />
                  <button 
                    type="button" 
                    onClick={addAllergy}
                    className="p-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 rounded-xl transition border border-zinc-800 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {allergies.map((allg, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1 bg-rose-950/40 border border-rose-900/30 text-rose-400 px-2 py-0.5 rounded text-[10px] font-semibold">
                      {allg}
                      <button type="button" onClick={() => removeAllergy(allg)} className="hover:text-rose-500 font-bold ml-1 cursor-pointer">×</button>
                    </span>
                  ))}
                </div>
              </div>

            </div>

            {/* Insurance Policy Visual card input fields */}
            <div className="space-y-3.5 bg-zinc-950/40 p-4 rounded-2xl border border-zinc-850">
              <label className="block font-bold text-zinc-300 text-xs flex items-center gap-1.5">
                <CreditCard className="w-4.5 h-4.5 text-indigo-400" /> Insurance Coverage details
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-semibold text-zinc-400">
                <div className="space-y-1">
                  <label>Provider Company</label>
                  <input 
                    type="text" 
                    value={insuranceProvider} 
                    onChange={(e) => setInsuranceProvider(e.target.value)}
                    className="w-full p-2.5 bg-zinc-900 border border-zinc-800 text-white rounded-xl outline-none focus:border-indigo-500 transition"
                  />
                </div>
                <div className="space-y-1">
                  <label>Policy Number</label>
                  <input 
                    type="text" 
                    value={policyNumber} 
                    onChange={(e) => setPolicyNumber(e.target.value)}
                    className="w-full p-2.5 bg-zinc-900 border border-zinc-800 text-white rounded-xl outline-none focus:border-indigo-500 transition"
                  />
                </div>
                <div className="space-y-1">
                  <label>Coverage Plan Type</label>
                  <input 
                    type="text" 
                    value={coverageType} 
                    onChange={(e) => setCoverageType(e.target.value)}
                    className="w-full p-2.5 bg-zinc-900 border border-zinc-800 text-white rounded-xl outline-none focus:border-indigo-500 transition"
                  />
                </div>
              </div>
            </div>

            {/* Save Buttons */}
            <div className="pt-2 flex items-center gap-3">
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/20 transition flex items-center gap-1.5 cursor-pointer"
              >
                {loading ? (
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Save className="w-4 h-4" /> Save Patient dossier
                  </>
                )}
              </button>
              {success && (
                <span className="text-xs text-indigo-400 font-semibold animate-pulse">✔ Profile database updated successfully.</span>
              )}
            </div>

          </form>
        </div>

        {/* Right column (5 cols): Connected devices, emergency contacts, security settings with toggles */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Connected wearable devices */}
          <div className="bg-[#121214] p-5 rounded-2xl border border-zinc-800 shadow-sm space-y-4">
            <h3 className="text-sm font-semibold font-display text-white flex items-center gap-1.5">
              <Watch className="w-4.5 h-4.5 text-indigo-400" /> Active connected hardware
            </h3>
            <div className="space-y-2 text-xs">
              <div className="p-3 bg-zinc-950/40 rounded-xl border border-zinc-850/60 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
                  <div>
                    <div className="font-bold text-white">Apple Watch Series 9</div>
                    <div className="text-[10px] text-zinc-500">Telemetry: Continuous Heart Rate</div>
                  </div>
                </div>
                <span className="text-[9px] font-mono text-zinc-400 bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded font-bold">Bluetooth Connected</span>
              </div>

              <div className="p-3 bg-zinc-950/40 rounded-xl border border-zinc-850/60 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
                  <div>
                    <div className="font-bold text-white">Withings Blood Pressure Cuff</div>
                    <div className="text-[10px] text-zinc-500">Telemetry: Systolic/Diastolic logs</div>
                  </div>
                </div>
                <span className="text-[9px] font-mono text-zinc-400 bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded font-bold">Bluetooth Connected</span>
              </div>
            </div>
          </div>

          {/* Emergency contacts list */}
          <div className="bg-[#121214] p-5 rounded-2xl border border-zinc-800 shadow-sm space-y-4">
            <h3 className="text-sm font-semibold font-display text-white flex items-center gap-1.5">
              <Phone className="w-4.5 h-4.5 text-indigo-400" /> Emergency care contacts
            </h3>
            <div className="space-y-2 text-xs">
              {user.profile.emergencyContacts.map((contact, idx) => (
                <div key={idx} className="p-3 bg-zinc-950/40 rounded-xl border border-zinc-850/60 flex justify-between items-center">
                  <div>
                    <div className="font-bold text-white">{contact.name}</div>
                    <div className="text-[10px] text-zinc-500">{contact.relationship}</div>
                  </div>
                  <a href={`tel:${contact.phone}`} className="text-[11px] text-indigo-400 hover:text-indigo-300 font-bold font-mono">
                    {contact.phone}
                  </a>
                </div>
              ))}
            </div>
          </div>

          {/* Account Settings & Security with interactive toggles */}
          <div className="bg-[#121214] p-5 rounded-2xl border border-zinc-800 shadow-sm space-y-4">
            <h3 className="text-sm font-semibold font-display text-white">Account Access & privacy security</h3>
            
            <div className="space-y-3.5 text-xs">
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-bold text-white">Two-Factor Authentication (2FA)</div>
                  <div className="text-[10px] text-zinc-500">Protects records login audits.</div>
                </div>
                <button type="button" onClick={() => setTwoFactor(!twoFactor)} className="cursor-pointer">
                  {twoFactor ? <ToggleRight className="w-8.5 h-8.5 text-indigo-500" /> : <ToggleLeft className="w-8.5 h-8.5 text-zinc-700" />}
                </button>
              </div>

              <div className="flex justify-between items-center">
                <div>
                  <div className="font-bold text-white">Background Wearable Sync</div>
                  <div className="text-[10px] text-zinc-500">Simulate real-time physical vitals changes.</div>
                </div>
                <button type="button" onClick={() => setDeviceSync(!deviceSync)} className="cursor-pointer">
                  {deviceSync ? <ToggleRight className="w-8.5 h-8.5 text-indigo-500" /> : <ToggleLeft className="w-8.5 h-8.5 text-zinc-700" />}
                </button>
              </div>

              <div className="flex justify-between items-center">
                <div>
                  <div className="font-bold text-white">Biometric Sign-on (FaceID)</div>
                  <div className="text-[10px] text-zinc-500">Enables high speed secure browser unlocks.</div>
                </div>
                <button type="button" onClick={() => setBiometricAuth(!biometricAuth)} className="cursor-pointer">
                  {biometricAuth ? <ToggleRight className="w-8.5 h-8.5 text-indigo-500" /> : <ToggleLeft className="w-8.5 h-8.5 text-zinc-700" />}
                </button>
              </div>

              <div className="flex justify-between items-center">
                <div>
                  <div className="font-bold text-white">Encrypted Cloud Backups</div>
                  <div className="text-[10px] text-zinc-500">Backup laboratory profiles safely.</div>
                </div>
                <button type="button" onClick={() => setDataSharing(!dataSharing)} className="cursor-pointer">
                  {dataSharing ? <ToggleRight className="w-8.5 h-8.5 text-indigo-500" /> : <ToggleLeft className="w-8.5 h-8.5 text-zinc-700" />}
                </button>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
