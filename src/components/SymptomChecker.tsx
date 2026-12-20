import React, { useState } from "react";
import { ShieldCheck, User, Sparkles, Activity, PlusCircle, Trash, UploadCloud, AlertTriangle } from "lucide-react";
import { UserData } from "../types";

interface SymptomCheckerProps {
  user: UserData;
}

function parsePartialJson(raw: string): any | null {
  const s = raw.trim();
  if (!s.startsWith("{")) return null;

  const tryClose = (str: string) => {
    let inStr = false;
    let esc = false;
    const stack: string[] = [];
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (inStr) {
        if (esc) esc = false;
        else if (ch === "\\") esc = true;
        else if (ch === '"') inStr = false;
      } else {
        if (ch === '"') inStr = true;
        else if (ch === "{") stack.push("}");
        else if (ch === "[") stack.push("]");
        else if (ch === "}" || ch === "]") stack.pop();
      }
    }
    let candidate = str;
    if (inStr) {
      if (esc) candidate = candidate.slice(0, -1);
      candidate += '"';
    }
    candidate = candidate.replace(/,\s*$/, "");
    while (stack.length > 0) {
      candidate += stack.pop();
    }
    return JSON.parse(candidate);
  };

  try {
    return tryClose(s);
  } catch {
    for (let end = s.length - 1; end > 0; end--) {
      if (s[end] === "," || s[end] === "{" || s[end] === "[") {
        const slice = s[end] === "," ? s.slice(0, end) : s.slice(0, end + 1);
        try {
          return tryClose(slice);
        } catch {
          // continue stepping back
        }
      }
    }
    return null;
  }
}

export default function SymptomChecker({ user }: SymptomCheckerProps) {
  const [symptomsText, setSymptomsText] = useState("");
  const [selectedRegion, setSelectedRegion] = useState<"Head" | "Chest" | "Abdomen" | "Back" | "Limbs">("Chest");
  const [intensity, setIntensity] = useState<number>(5);
  
  // Image attachments simulation
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [uploadedName, setUploadedName] = useState<string>("");
  
  // AI Results
  const [loading, setLoading] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [diagnosisResult, setDiagnosisResult] = useState<any | null>(null);
  const [error, setError] = useState("");

  const handleRegionClick = (region: "Head" | "Chest" | "Abdomen" | "Back" | "Limbs") => {
    setSelectedRegion(region);
  };

  const handleMockImageUpload = (preset: "rash" | "spirometry" | "prescription") => {
    if (preset === "rash") {
      setUploadedImage("https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=300");
      setUploadedName("epidermal_rash_macro.png");
    } else if (preset === "spirometry") {
      setUploadedImage("https://images.unsplash.com/photo-1530026405186-ed1ea0ac7a63?auto=format&fit=crop&q=80&w=300");
      setUploadedName("spirometry_report_scan.pdf");
    } else {
      setUploadedImage("https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=300");
      setUploadedName("blood_count_metrics.jpg");
    }
  };

  const handleRunDiagnosis = async () => {
    if (!symptomsText.trim()) {
      setError("Please describe your symptoms first.");
      return;
    }
    setLoading(true);
    setStreaming(true);
    setError("");
    setDiagnosisResult(null);

    try {
      const response = await fetch("/api/symptom-check/stream", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.id}`,
        },
        body: JSON.stringify({
          symptoms: symptomsText,
          region: selectedRegion,
          intensity: intensity,
        }),
      });

      if (!response.ok || !response.body) {
        const errData = await response.json().catch(() => ({}));
        setError(errData.error || "Failed to process symptoms.");
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let sseBuffer = "";
      let jsonBuffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        sseBuffer += decoder.decode(value, { stream: true });

        const events = sseBuffer.split("\n\n");
        sseBuffer = events.pop() || "";

        for (const event of events) {
          const line = event
            .split("\n")
            .find((l) => l.startsWith("data: "));
          if (!line) continue;

          try {
            const payload = JSON.parse(line.slice(6));
            if (payload.type === "chunk" && payload.text) {
              jsonBuffer += payload.text;
              const partial = parsePartialJson(jsonBuffer);
              if (partial && Object.keys(partial).length > 0) {
                setDiagnosisResult(partial);
              }
            } else if (payload.type === "done" && payload.result) {
              setDiagnosisResult(payload.result);
            } else if (payload.type === "error") {
              setError(payload.error || "Failed to process symptoms.");
            }
          } catch {
            // Ignore partial SSE chunk
          }
        }
      }
    } catch (err) {
      setError("Communication failed. Ensure backend server is booted.");
    } finally {
      setLoading(false);
      setStreaming(false);
    }
  };

  // Render SVG Sparkline
  const renderSparkline = (points: number[]) => {
    if (!points || points.length === 0) return null;
    const validPoints = points.filter((n) => typeof n === "number" && !Number.isNaN(n));
    if (validPoints.length === 0) return null;

    const width = 160;
    const height = 40;
    const padding = 5;
    const maxVal = Math.max(...validPoints, 10);
    const minVal = 0;

    const coordinates = validPoints.map((val, idx) => {
      const x =
        validPoints.length === 1
          ? width / 2
          : padding + (idx / (validPoints.length - 1)) * (width - padding * 2);
      const y = height - padding - ((val - minVal) / (maxVal - minVal)) * (height - padding * 2);
      return `${x},${y}`;
    });

    const dStr = `M ${coordinates.join(" L ")}`;

    return (
      <svg width={width} height={height} className="overflow-visible">
        {validPoints.length >= 2 && (
          <path
            d={dStr}
            fill="none"
            stroke="#6366f1"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {validPoints.map((val, idx) => {
          const [cx, cy] = coordinates[idx].split(",");
          return (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r="3.5"
              className={idx === validPoints.length - 1 ? "fill-indigo-500 animate-ping" : "fill-indigo-600"}
            />
          );
        })}
      </svg>
    );
  };

  return (
    <div id="ai-symptom-checker" className="space-y-6 font-sans">
      
      {/* Welcome Top Banner */}
      <div className="bg-[#121214] p-6 rounded-2xl border border-zinc-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-white">AI-Powered Symptom Analyst</h2>
          <p className="text-xs text-zinc-400">Interactive physiological model tracking hot-spots with expert diagnostic triage.</p>
        </div>
        <div className="flex gap-2 text-[10px] bg-indigo-500/10 text-indigo-400 px-3 py-1.5 rounded-full border border-indigo-500/20 font-semibold font-mono">
          <ShieldCheck className="w-4.5 h-4.5 text-indigo-400" />
          HIPAA & PIPEDA Safe Evaluation
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left column (7 cols): Input and interactive map */}
        <div className="lg:col-span-7 bg-[#121214] p-6 rounded-2xl border border-zinc-800 shadow-sm space-y-6">
          
          {/* Main Symptom Text Area */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-zinc-300">1. Describe what you are feeling</label>
            <textarea
              placeholder="e.g. Wheezing chest cough, sudden tightness in airway triggered by dust, slight headache..."
              rows={3}
              value={symptomsText}
              onChange={(e) => setSymptomsText(e.target.value)}
              className="w-full p-4 bg-zinc-950 border border-zinc-850 focus:border-indigo-500 focus:bg-zinc-950 rounded-xl text-xs text-white transition outline-none resize-none"
            />
          </div>

          {/* Interactive click hotspot region and Body map dual layout */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-2">
            
            {/* Click selectors */}
            <div className="md:col-span-5 space-y-3">
              <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider">2. Select Body Region</label>
              <div className="space-y-2">
                {(["Head", "Chest", "Abdomen", "Back", "Limbs"] as const).map((reg) => (
                  <button
                    key={reg}
                    type="button"
                    onClick={() => handleRegionClick(reg)}
                    className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-medium flex items-center justify-between border transition cursor-pointer ${
                      selectedRegion === reg
                        ? "bg-indigo-500/10 border-indigo-500/30 text-indigo-300 font-semibold"
                        : "bg-zinc-950 hover:bg-zinc-900 border-zinc-850 text-zinc-450"
                    }`}
                  >
                    <span>{reg} Area</span>
                    <span className={`w-2.5 h-2.5 rounded-full ${
                      selectedRegion === reg ? "bg-indigo-500 animate-pulse" : "bg-zinc-700"
                    }`} />
                  </button>
                ))}
              </div>

              {/* Intensity Slider */}
              <div className="pt-4 space-y-2">
                <div className="flex justify-between text-xs font-semibold text-zinc-300">
                  <span>Symptom Intensity</span>
                  <span className="text-indigo-450">{intensity} / 10</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={intensity}
                  onChange={(e) => setIntensity(Number(e.target.value))}
                  className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
              </div>
            </div>

            {/* Simulated Interactive SVG Body Silhouette */}
            <div className="md:col-span-7 bg-zinc-950 rounded-2xl border border-zinc-850 flex items-center justify-center p-4 relative min-h-[260px]">
              {/* Silhouette Vector Overlay */}
              <svg viewBox="0 0 100 200" className="w-28 h-56 text-zinc-800 fill-current opacity-80">
                {/* Silhouette paths representing Head, Torso, Limbs */}
                {/* Head */}
                <circle cx="50" cy="22" r="14" className={selectedRegion === "Head" ? "text-indigo-500" : ""} />
                {/* Neck */}
                <rect x="47" y="34" width="6" height="8" />
                {/* Torso/Chest */}
                <path d="M32,42 L68,42 L62,105 L38,105 Z" className={
                  selectedRegion === "Chest" || selectedRegion === "Abdomen" || selectedRegion === "Back" 
                    ? "text-indigo-500" 
                    : ""
                } />
                {/* Left Arm */}
                <path d="M28,42 C20,50 14,80 20,95 C23,98 27,90 29,80 C31,70 32,50 32,42 Z" />
                {/* Right Arm */}
                <path d="M72,42 C80,50 86,80 80,95 C77,98 73,90 71,80 C69,70 68,50 68,42 Z" />
                {/* Left Leg */}
                <path d="M38,105 C38,125 42,165 42,190 C45,190 47,190 47,165 L46,105 Z" className={selectedRegion === "Limbs" ? "text-indigo-500" : ""} />
                {/* Right Leg */}
                <path d="M62,105 C62,125 58,165 58,190 C55,190 53,190 53,165 L54,105 Z" className={selectedRegion === "Limbs" ? "text-indigo-500" : ""} />
              </svg>

              {/* Glowing hot-spot markers based on selectedRegion */}
              {selectedRegion === "Head" && (
                <div className="absolute top-[34px] left-[50%] -translate-x-1/2 w-4 h-4 bg-indigo-500 rounded-full animate-ping pointer-events-none" />
              )}
              {selectedRegion === "Chest" && (
                <div className="absolute top-[75px] left-[50%] -translate-x-1/2 w-4 h-4 bg-indigo-500 rounded-full animate-ping pointer-events-none" />
              )}
              {selectedRegion === "Abdomen" && (
                <div className="absolute top-[105px] left-[50%] -translate-x-1/2 w-4 h-4 bg-indigo-500 rounded-full animate-ping pointer-events-none" />
              )}
              {selectedRegion === "Back" && (
                <div className="absolute top-[90px] left-[45%] w-4 h-4 bg-indigo-500 rounded-full animate-ping pointer-events-none" />
              )}
              {selectedRegion === "Limbs" && (
                <>
                  <div className="absolute top-[110px] left-[26%] w-3 h-3 bg-indigo-500 rounded-full animate-ping pointer-events-none" />
                  <div className="absolute top-[150px] left-[61%] w-3 h-3 bg-indigo-500 rounded-full animate-ping pointer-events-none" />
                </>
              )}

              <span className="absolute bottom-3 right-3 text-[10px] font-semibold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-full uppercase">
                {selectedRegion} hot-spot active
              </span>
            </div>
          </div>

          {/* Upload simulation preset buttons */}
          <div className="border-t border-zinc-800 pt-5 space-y-3">
            <label className="block text-xs font-semibold text-zinc-300">3. Attach Medical Records / Images (Optional)</label>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => handleMockImageUpload("rash")}
                className="px-3 py-1.5 bg-zinc-900/50 hover:bg-zinc-900 border border-zinc-800 rounded-lg text-[10px] font-semibold flex items-center gap-1.5 text-zinc-300 hover:text-white transition cursor-pointer"
              >
                <UploadCloud className="w-3.5 h-3.5 text-indigo-400" /> Presets: Irritation Rash
              </button>
              <button
                type="button"
                onClick={() => handleMockImageUpload("spirometry")}
                className="px-3 py-1.5 bg-zinc-900/50 hover:bg-zinc-900 border border-zinc-800 rounded-lg text-[10px] font-semibold flex items-center gap-1.5 text-zinc-300 hover:text-white transition cursor-pointer"
              >
                <UploadCloud className="w-3.5 h-3.5 text-indigo-400" /> Presets: Spirometry Scan
              </button>
              <button
                type="button"
                onClick={() => handleMockImageUpload("prescription")}
                className="px-3 py-1.5 bg-zinc-900/50 hover:bg-zinc-900 border border-zinc-800 rounded-lg text-[10px] font-semibold flex items-center gap-1.5 text-zinc-300 hover:text-white transition cursor-pointer"
              >
                <UploadCloud className="w-3.5 h-3.5 text-indigo-400" /> Presets: Lab panel report
              </button>
            </div>

            {uploadedImage && (
              <div className="flex items-center justify-between p-3 bg-zinc-950/40 rounded-xl border border-zinc-800 mt-2">
                <div className="flex items-center gap-3">
                  <img src={uploadedImage} alt="Clinical assessment attachment" className="w-10 h-10 rounded-lg object-cover border border-zinc-700" />
                  <div>
                    <div className="text-[11px] font-semibold text-white">{uploadedName}</div>
                    <div className="text-[9px] text-zinc-400">1.4 MB • Complete Diagnostic Upload</div>
                  </div>
                </div>
                <button
                  onClick={() => { setUploadedImage(null); setUploadedName(""); }}
                  className="text-xs font-semibold text-rose-400 hover:text-rose-300 bg-rose-950/30 border border-rose-900/30 px-2.5 py-1 rounded-lg cursor-pointer"
                >
                  Remove File
                </button>
              </div>
            )}
          </div>

          {/* Run Action Button */}
          <div className="pt-4 border-t border-zinc-800">
            {error && (
              <div className="p-3 mb-3 bg-rose-950/40 border border-rose-900/40 text-rose-400 text-xs rounded-xl flex items-center gap-1.5 font-semibold">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500" />
                {error}
              </div>
            )}
            <button
              onClick={handleRunDiagnosis}
              disabled={loading || !symptomsText.trim()}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold rounded-xl text-xs shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/20 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Analyzing anatomical region via Gemini model...
                </>
              ) : (
                <>
                  <Sparkles className="w-4.5 h-4.5" /> Run Clinical AI Diagnostic Analysis
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right column (5 cols): AI Diagnosis Suggestions */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#121214] text-zinc-300 p-6 rounded-2xl border border-zinc-800 shadow-xl min-h-[400px] flex flex-col justify-between">
            {diagnosisResult ? (
              <div className="space-y-5">
                <div className="flex justify-between items-center pb-3 border-b border-zinc-800">
                  <div className="flex items-center gap-1.5 text-indigo-400 font-mono text-[10px] font-bold uppercase">
                    <Activity className="w-4 h-4" />
                    {streaming ? "Streaming Live Analysis" : "Assessment metrics"}
                  </div>
                  <span className="text-[9px] bg-indigo-500/15 border border-indigo-500/20 text-indigo-400 px-2.5 py-0.5 rounded-full font-bold">
                    Confidence: {diagnosisResult.confidence || "..."}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="text-[10px] text-zinc-500 uppercase font-mono">Suggested diagnosis</div>
                  <h3 className="text-xl font-display font-bold text-white">
                    {diagnosisResult.diagnosis || "..."}
                    {streaming && !diagnosisResult.summary && (
                      <span className="inline-block w-1.5 h-4 bg-indigo-400 ml-1 align-middle animate-pulse rounded-sm" />
                    )}
                  </h3>
                  {diagnosisResult.summary && (
                    <p className="text-xs text-zinc-400 leading-relaxed pt-1">
                      {diagnosisResult.summary}
                      {streaming && (!diagnosisResult.advice || diagnosisResult.advice.length === 0) && (
                        <span className="inline-block w-1.5 h-3.5 bg-indigo-400 ml-1 align-middle animate-pulse rounded-sm" />
                      )}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  <div className="p-3 bg-zinc-950/40 rounded-xl border border-zinc-800 space-y-0.5">
                    <div className="text-[9px] text-zinc-500">Clinical Urgency</div>
                    <div className={`text-xs font-bold ${
                      diagnosisResult.urgency?.toLowerCase().includes("urgent") || diagnosisResult.urgency?.toLowerCase().includes("high")
                        ? "text-rose-400 animate-pulse" 
                        : "text-emerald-400"
                    }`}>
                      {diagnosisResult.urgency || "..."}
                    </div>
                  </div>
                  <div className="p-3 bg-zinc-950/40 rounded-xl border border-zinc-800 space-y-0.5">
                    <div className="text-[9px] text-zinc-500">Specialist Recommended</div>
                    <div className="text-xs font-bold text-indigo-400 truncate">
                      {diagnosisResult.specialist || "..."}
                    </div>
                  </div>
                </div>

                {/* Symptom Intensity Sparkline Spark Panel */}
                <div className="p-4 bg-zinc-950/40 rounded-xl border border-zinc-800 space-y-3">
                  <div className="flex justify-between items-center">
                    <div className="text-[9px] text-zinc-500 uppercase font-mono">Symptom Intensity Sparkline</div>
                    <span className="text-[9px] text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded">Progression Trend</span>
                  </div>
                  <div className="flex justify-center py-2 min-h-[56px] items-center">
                    {diagnosisResult.intensityTrend?.length > 0 ? (
                      renderSparkline(diagnosisResult.intensityTrend)
                    ) : (
                      <span className="text-[11px] text-zinc-500 animate-pulse">Calculating trend...</span>
                    )}
                  </div>
                </div>

                {/* Specific Care Protocols */}
                <div className="space-y-2">
                  <div className="text-[10px] text-zinc-500 uppercase font-mono">Clinical Recommendations</div>
                  {diagnosisResult.advice?.length > 0 ? (
                    <ul className="space-y-1.5">
                      {diagnosisResult.advice.map((pt: string, idx: number) => (
                        <li key={idx} className="text-xs text-zinc-300 flex items-start gap-2">
                          <span className="text-indigo-400 mt-0.5 shrink-0">✔</span>
                          <span>
                            {pt}
                            {streaming && idx === diagnosisResult.advice.length - 1 && (
                              <span className="inline-block w-1.5 h-3.5 bg-indigo-400 ml-1 align-middle animate-pulse rounded-sm" />
                            )}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="text-xs text-zinc-500 animate-pulse">Generating recommendations...</div>
                  )}
                </div>
              </div>
            ) : loading ? (
              <div className="my-auto text-center space-y-3 py-12">
                <div className="w-12 h-12 rounded-xl bg-zinc-950 border border-zinc-850 flex items-center justify-center mx-auto text-indigo-400">
                  <Sparkles className="w-6 h-6 animate-spin" />
                </div>
                <div className="space-y-1 max-w-xs mx-auto">
                  <h4 className="text-sm font-semibold text-white">Connecting to Live Triage Stream</h4>
                  <p className="text-xs text-zinc-500">Preparing real-time physiological assessment...</p>
                </div>
              </div>
            ) : (
              <div className="my-auto text-center space-y-3 py-12">
                <div className="w-12 h-12 rounded-xl bg-zinc-950 border border-zinc-850 flex items-center justify-center mx-auto text-zinc-500">
                  <Sparkles className="w-6 h-6 animate-pulse text-indigo-400" />
                </div>
                <div className="space-y-1 max-w-xs mx-auto">
                  <h4 className="text-sm font-semibold text-white">Triage Suggestions Waiting</h4>
                  <p className="text-xs text-zinc-500">Provide symptoms on the interactive form and trigger evaluation to load medical assessments.</p>
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-zinc-800 text-[10px] text-zinc-500 text-center flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
              Triage AI models serve as preliminary advice. Seek professional advice.
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
