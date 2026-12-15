import React, { useState } from "react";
import { Calendar, Download, ShieldCheck, FileText, CheckCircle2, TrendingUp, Filter } from "lucide-react";
import { UserData, MedicalReport, LabResult, Vaccination } from "../types";

interface PatientRecordsProps {
  user: UserData;
}

export default function PatientRecords({ user }: PatientRecordsProps) {
  const [selectedReport, setSelectedReport] = useState<MedicalReport | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const simulateDownload = (reportId: string) => {
    setDownloadingId(reportId);
    setTimeout(() => {
      setDownloadingId(null);
      alert("HIPAA Secure Download: File 'medical_record_report_sealed.pdf' downloaded successfully to your local cache.");
    }, 1200);
  };

  // Render a beautiful interactive Blood Pressure Trend Chart
  const renderBPTrendChart = () => {
    const history = user.vitals.history;
    if (!history || history.length === 0) return null;

    const width = 450;
    const height = 180;
    const padding = 30;

    // Systolic range: 90 - 150. Diastolic range: 50 - 100.
    const maxVal = 150;
    const minVal = 50;

    const pointsSys = history.map((pt, idx) => {
      const x = padding + (idx / (history.length - 1)) * (width - padding * 2);
      const y = height - padding - ((pt.bpSystolic - minVal) / (maxVal - minVal)) * (height - padding * 2);
      return { x, y };
    });

    const pointsDia = history.map((pt, idx) => {
      const x = padding + (idx / (history.length - 1)) * (width - padding * 2);
      const y = height - padding - ((pt.bpDiastolic - minVal) / (maxVal - minVal)) * (height - padding * 2);
      return { x, y };
    });

    const dSys = `M ${pointsSys.map(p => `${p.x},${p.y}`).join(" L ")}`;
    const dDia = `M ${pointsDia.map(p => `${p.x},${p.y}`).join(" L ")}`;

    return (
      <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} className="overflow-visible font-mono">
        {/* Grid lines */}
        <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="#1e1e24" strokeWidth="1" />
        <line x1={padding} y1={height / 2} x2={width - padding} y2={height / 2} stroke="#1e1e24" strokeWidth="1" />
        <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#27272a" strokeWidth="1.5" />

        {/* Labels */}
        <text x={padding - 5} y={padding + 4} textAnchor="end" className="fill-zinc-500 text-[9px] font-semibold">150</text>
        <text x={padding - 5} y={height / 2 + 4} textAnchor="end" className="fill-zinc-500 text-[9px] font-semibold">100</text>
        <text x={padding - 5} y={height - padding + 4} textAnchor="end" className="fill-zinc-500 text-[9px] font-semibold">50</text>

        {/* Systolic Line (Rose) */}
        <path d={dSys} fill="none" stroke="#f43f5e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {pointsSys.map((p, idx) => (
          <circle key={idx} cx={p.x} cy={p.y} r="3.5" className="fill-rose-500 hover:scale-125 transition duration-200" />
        ))}

        {/* Diastolic Line (Sky) */}
        <path d={dDia} fill="none" stroke="#0ea5e9" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {pointsDia.map((p, idx) => (
          <circle key={idx} cx={p.x} cy={p.y} r="3.5" className="fill-sky-500 hover:scale-125 transition duration-200" />
        ))}

        {/* X axis labels (timestamps) */}
        {history.map((pt, idx) => {
          const x = padding + (idx / (history.length - 1)) * (width - padding * 2);
          return (
            <text key={idx} x={x} y={height - 10} textAnchor="middle" className="fill-zinc-500 text-[8px] font-semibold">
              {pt.timestamp}
            </text>
          );
        })}
      </svg>
    );
  };

  return (
    <div id="health-records" className="space-y-6 font-sans">
      
      {/* Banner */}
      <div className="bg-[#121214] p-6 rounded-2xl border border-zinc-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-white">Patient Clinical Dossier</h2>
          <p className="text-xs text-zinc-400">Official encrypted database holding historical diagnostics, laboratory metrics, and prescriptions.</p>
        </div>
        <div className="text-[10px] font-bold font-mono text-indigo-400 bg-indigo-500/10 px-3 py-1.5 rounded-full border border-indigo-500/20 flex items-center gap-1.5 animate-pulse">
          <ShieldCheck className="w-4 h-4 text-indigo-450" />
          End-to-End Cryptography Active
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Section: Timeline and Trends (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* BP Trend Chart card */}
          <div className="bg-[#121214] p-5 rounded-2xl border border-zinc-800 shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-sm font-semibold font-display text-white">Vitals Fluctuations Trend Chart</h3>
                <p className="text-xs text-zinc-550">Cardiovascular synchronization telemetry readings.</p>
              </div>
              <div className="flex gap-3 text-[9px] font-bold">
                <span className="flex items-center gap-1 text-zinc-400"><span className="w-2 h-2 rounded-full bg-rose-500" /> Systolic</span>
                <span className="flex items-center gap-1 text-zinc-400"><span className="w-2 h-2 rounded-full bg-sky-500" /> Diastolic</span>
              </div>
            </div>
            
            <div className="h-48 flex items-center justify-center p-2">
              {renderBPTrendChart()}
            </div>
          </div>

          {/* Recent Lab Results */}
          <div className="bg-[#121214] p-5 rounded-2xl border border-zinc-800 shadow-sm space-y-4">
            <div>
              <h3 className="text-sm font-semibold font-display text-white">Laboratory Panels</h3>
              <p className="text-xs text-zinc-450">Recent bio-marker assessments from accredited laboratories.</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left text-zinc-300">
                <thead className="text-[10px] uppercase text-zinc-500 font-bold border-b border-zinc-800">
                  <tr>
                    <th className="py-2.5">Bio-marker</th>
                    <th className="py-2.5 text-center">Value</th>
                    <th className="py-2.5 text-center">Status</th>
                    <th className="py-2.5 text-right">Standard Range</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60 font-medium">
                  {user.labResults.map((lab) => (
                    <tr key={lab.id} className="hover:bg-zinc-900/40">
                      <td className="py-3 font-semibold text-white">{lab.name}</td>
                      <td className="py-3 text-center font-mono text-zinc-100">{lab.value} <span className="text-[10px] text-zinc-500">{lab.unit}</span></td>
                      <td className="py-3 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                          lab.status === "Normal" 
                            ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20" 
                            : lab.status === "High" 
                              ? "bg-rose-950/40 text-rose-400 border border-rose-900/30" 
                              : "bg-zinc-900 text-zinc-400 border border-zinc-800"
                        }`}>
                          {lab.status}
                        </span>
                      </td>
                      <td className="py-3 text-right font-mono text-zinc-500">{lab.range}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>

        {/* Right Section: Reports list & Vaccinations (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Medical Reports with Downloaders */}
          <div className="bg-[#121214] p-5 rounded-2xl border border-zinc-800 shadow-sm space-y-4">
            <h3 className="text-sm font-semibold font-display text-white">Signed Medical Reports</h3>
            <div className="space-y-3">
              {user.reports.map((rep) => (
                <div key={rep.id} className="p-3.5 bg-zinc-950/40 rounded-xl border border-zinc-850 space-y-2.5">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-450 shrink-0">
                        <FileText className="w-4.5 h-4.5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white truncate max-w-[160px]">{rep.title}</h4>
                        <span className="text-[9px] text-zinc-500">{rep.category} • {rep.date}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={downloadingId === rep.id}
                      onClick={() => simulateDownload(rep.id)}
                      className="p-1.5 hover:bg-zinc-900 text-indigo-400 hover:text-indigo-300 rounded-lg border border-zinc-800 hover:border-indigo-500/30 transition cursor-pointer"
                    >
                      {downloadingId === rep.id ? (
                        <span className="w-3.5 h-3.5 border border-indigo-500 border-t-transparent rounded-full animate-spin block" />
                      ) : (
                        <Download className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  <p className="text-[10px] text-zinc-400 leading-normal">{rep.summary}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Vaccination Card */}
          <div className="bg-[#121214] p-5 rounded-2xl border border-zinc-800 shadow-sm space-y-4">
            <h3 className="text-sm font-semibold font-display text-white">Immunization Registry</h3>
            <div className="space-y-3 text-xs">
              {user.vaccinations.map((vac) => (
                <div key={vac.id} className="flex items-center justify-between p-2.5 bg-zinc-950/40 rounded-xl border border-zinc-850/60">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0" />
                    <div>
                      <div className="font-semibold text-white">{vac.name}</div>
                      <div className="text-[9px] text-zinc-500">{vac.dose}</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-zinc-400 font-mono">{vac.date}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
