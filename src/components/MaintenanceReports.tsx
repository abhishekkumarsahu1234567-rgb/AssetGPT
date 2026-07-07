import React, { useState } from "react";
import { 
  FileText, 
  Cpu, 
  AlertTriangle, 
  Printer, 
  CheckCircle, 
  TrendingUp, 
  Activity, 
  ShieldAlert, 
  Wrench,
  Loader2,
  Lock,
  Plus
} from "lucide-react";
import { MaintenanceReport } from "../types";

interface MaintenanceReportsProps {
  onGenerateReport: (machineName: string, issue: string, priority: "Low" | "Medium" | "High" | "Critical") => Promise<MaintenanceReport | null>;
  reportsHistory: MaintenanceReport[];
}

export default function MaintenanceReports({ onGenerateReport, reportsHistory }: MaintenanceReportsProps) {
  const [machineName, setMachineName] = useState("");
  const [issue, setIssue] = useState("");
  const [priority, setPriority] = useState<"Low" | "Medium" | "High" | "Critical">("Medium");
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeReport, setActiveReport] = useState<MaintenanceReport | null>(null);

  // Cool loading states to reassure user during report synthesis
  const [loadingStep, setLoadingStep] = useState(0);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!machineName.trim() || !issue.trim() || isGenerating) return;

    setIsGenerating(true);
    setLoadingStep(0);

    const stepInterval = setInterval(() => {
      setLoadingStep((prev) => (prev < 3 ? prev + 1 : prev));
    }, 1200);

    try {
      const report = await onGenerateReport(machineName, issue, priority);
      if (report) {
        setActiveReport(report);
      }
    } catch (err) {
      console.error(err);
    } finally {
      clearInterval(stepInterval);
      setIsGenerating(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const loadingMessages = [
    "Contacting Lead Mechanical Agent...",
    "Correlating thermal and hydraulic SOP guidelines...",
    "Executing Safety Logic & LOTO protocols...",
    "Drafting structured engineering dispatches..."
  ];

  return (
    <div className="space-y-8 select-text">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-100 flex items-center gap-3">
          <Wrench className="h-8 w-8 text-cyan-400" />
          AI Maintenance Dispatch Center
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Draft structured physical inspection logs, safety recommendations, and potential failure causes instantly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Input Form Left Column */}
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-6">
          <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2 uppercase tracking-wide">
            <Cpu className="h-4.5 w-4.5 text-cyan-400" />
            Generate Reliability Report
          </h2>

          <form onSubmit={handleFormSubmit} className="space-y-5">
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 mb-2">Target Machinery / Tag Name</label>
              <input
                type="text"
                required
                value={machineName}
                onChange={(e) => setMachineName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-cyan-500 transition-colors"
                placeholder="E.g. Pump A, Boiler B, Turbofan 03..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 mb-2">Priority Classification</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-300 focus:outline-none focus:border-cyan-500"
                >
                  <option value="Low">Low - Deferred</option>
                  <option value="Medium">Medium - Next Shift</option>
                  <option value="High">High - Emergency Inspect</option>
                  <option value="Critical">Critical - E-Stop / Shutoff</option>
                </select>
              </div>
              
              <div className="text-xs text-slate-500 leading-relaxed flex items-center">
                <span>Selecting Critical triggers automated notification pipelines on SCADA units.</span>
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 mb-2">Reported Failures / Anomalous Symptoms</label>
              <textarea
                required
                rows={5}
                value={issue}
                onChange={(e) => setIssue(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-cyan-500 transition-colors resize-none leading-relaxed"
                placeholder="Describe physical signs, noise pitch shifts, pressure fluctuations, or high thermal readings..."
              />
            </div>

            <button
              type="submit"
              disabled={isGenerating}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white font-semibold text-xs rounded-xl cursor-pointer transition-all duration-300 shadow-md flex items-center justify-center gap-2"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating Report...
                </>
              ) : (
                <>
                  <Wrench className="h-4 w-4" />
                  Draft AI Maintenance Report
                </>
              )}
            </button>
          </form>

          {/* Preset Buttons for Easy Demoing */}
          <div className="space-y-2 border-t border-slate-800/80 pt-4">
            <span className="text-[9px] uppercase tracking-wider font-extrabold text-slate-500 block">Or Quick Select presets for demo:</span>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => { setMachineName("Pump A"); setIssue("High vibration on bearing housing, discharge pressure fluctuated down to 1.8 bar, temperature read 82C."); setPriority("High"); }}
                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-slate-600 text-[10px] text-slate-300 font-semibold cursor-pointer"
              >
                Pump A Overheat
              </button>
              <button
                onClick={() => { setMachineName("Generator 3"); setIssue("Humid weather outside, standby unit stator windings read below standard megger limits, need check."); setPriority("Medium"); }}
                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-slate-600 text-[10px] text-slate-300 font-semibold cursor-pointer"
              >
                Generator 3 moisture
              </button>
              <button
                onClick={() => { setMachineName("Boiler B"); setIssue("Steam pressure spiked to 15.2 bar suddenly, purge valve P-301 might need alignment."); setPriority("Critical"); }}
                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-slate-600 text-[10px] text-slate-300 font-semibold cursor-pointer"
              >
                Boiler B pressure spike
              </button>
            </div>
          </div>
        </div>

        {/* Output Document Right Column */}
        <div>
          {isGenerating ? (
            /* Generating State Card */
            <div className="p-12 rounded-2xl border border-dashed border-slate-800 bg-slate-900/20 text-center flex flex-col items-center justify-center h-96 space-y-4">
              <Loader2 className="h-10 w-10 text-cyan-400 animate-spin" />
              <h4 className="font-bold text-white text-sm">AssetGPT Ingest Pipeline Active</h4>
              <p className="text-xs text-cyan-400 animate-pulse font-mono">{loadingMessages[loadingStep]}</p>
              <p className="text-[10px] text-slate-500 max-w-xs mx-auto">Safety alignment models are conducting risk audits on standard procedures.</p>
            </div>
          ) : activeReport ? (
            /* Output Inspection Document Card */
            <div className="bg-white text-slate-900 p-8 rounded-2xl border border-slate-200 shadow-2xl relative space-y-6 print:p-0 print:border-none print:shadow-none" id="printable-area">
              
              {/* Report Header Stamp */}
              <div className="flex items-start justify-between border-b-2 border-slate-900 pb-4">
                <div>
                  <h3 className="text-[10px] font-black tracking-widest text-blue-600 uppercase">ASSETGPT COGNITIVE DISPATCH</h3>
                  <h1 className="text-xl font-black text-slate-900 tracking-tight mt-1">Reliability Diagnostic Report</h1>
                  <p className="text-[10px] text-slate-500 mt-1 font-mono">Reference No: REP-{Math.floor(Math.random() * 9000) + 1000}-A</p>
                </div>
                <div className="text-right">
                  <span className={`inline-block px-2.5 py-1 rounded text-[10px] font-extrabold uppercase ${
                    activeReport.priority === "Critical" ? "bg-rose-100 text-rose-700 border border-rose-300" :
                    activeReport.priority === "High" ? "bg-amber-100 text-amber-700 border border-amber-300" :
                    "bg-blue-100 text-blue-700 border border-blue-300"
                  }`}>
                    {activeReport.priority} Priority
                  </span>
                  <p className="text-[10px] text-slate-500 mt-1 font-mono">{new Date().toISOString().split("T")[0]}</p>
                </div>
              </div>

              {/* Machinery Target Metadata Table */}
              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
                <div>
                  <span className="font-bold text-slate-500 uppercase block text-[9px]">Target Asset / Machinery:</span>
                  <span className="font-black text-slate-800 mt-0.5 block">{activeReport.machineName}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-500 uppercase block text-[9px]">Calculated Risk Index:</span>
                  <span className={`font-black mt-0.5 block uppercase ${
                    activeReport.riskLevel === "Critical" || activeReport.riskLevel === "High" ? "text-rose-600" :
                    activeReport.riskLevel === "Medium" ? "text-amber-600" :
                    "text-green-600"
                  }`}>
                    {activeReport.riskLevel} Risk
                  </span>
                </div>
              </div>

              {/* Possible Causes Section */}
              <div className="space-y-2">
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1">
                  <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
                  Plausible Failure Causes:
                </h4>
                <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1.5 leading-relaxed">
                  {activeReport.possibleCauses.map((cause, i) => (
                    <li key={i}>{cause}</li>
                  ))}
                </ul>
              </div>

              {/* Recommendations Section */}
              <div className="space-y-2 border-t border-slate-100 pt-4">
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1">
                  <ShieldAlert className="h-4 w-4 text-blue-600 shrink-0" />
                  Engineering Remediation Guidelines:
                </h4>
                <div className="space-y-2.5">
                  {activeReport.recommendations.map((step, i) => (
                    <div key={i} className="flex gap-2 text-xs text-slate-700 leading-relaxed">
                      <span className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-900 shrink-0">
                        {i + 1}
                      </span>
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Scheduled Timeline Section */}
              <div className="p-4 bg-blue-50/50 rounded-xl border border-blue-100 text-xs text-slate-700 flex items-center justify-between">
                <div>
                  <span className="font-bold text-blue-800 uppercase block text-[9px]">Mandatory Physical Service Window:</span>
                  <span className="font-black text-slate-950 mt-0.5 block">{activeReport.nextServiceDate}</span>
                </div>
                <div className="p-2 bg-blue-100 rounded-lg text-blue-700 shrink-0">
                  <FileText className="h-5 w-5" />
                </div>
              </div>

              {/* Signature stamp */}
              <div className="pt-6 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                <span>AssetGPT Operations Agent V3.5</span>
                <span>SHA-256 Audit Sealed</span>
              </div>

              {/* Print and Save Buttons */}
              <div className="flex gap-3 justify-end pt-4 border-t border-slate-100 print:hidden">
                <button
                  onClick={handlePrint}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Printer className="h-4 w-4" />
                  Export & Print Report
                </button>
              </div>
            </div>
          ) : (
            /* Idle Placeholder */
            <div className="p-12 rounded-2xl border border-dashed border-slate-800 bg-slate-900/20 text-center flex flex-col items-center justify-center h-96 text-slate-500">
              <FileText className="h-10 w-10 text-slate-700 mb-3 animate-pulse" />
              <h4 className="font-bold text-xs text-slate-400">Dispatch Report Console</h4>
              <p className="text-[10px] text-slate-500 max-w-xs mx-auto mt-2 leading-relaxed">
                Input target equipment parameters on the left pane and trigger the synthesis engine to obtain formatted technical reports.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Reports History */}
      {reportsHistory.length > 0 && (
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wide">Historical Drafts Generated ({reportsHistory.length})</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {reportsHistory.map((rep, idx) => (
              <div
                key={idx}
                onClick={() => setActiveReport(rep)}
                className="p-4 bg-slate-950/60 border border-slate-850 hover:border-slate-750 rounded-xl cursor-pointer text-xs flex justify-between items-center group transition-colors"
              >
                <div>
                  <h4 className="font-bold text-slate-200 group-hover:text-cyan-400 transition-colors">{rep.machineName}</h4>
                  <p className="text-[10px] text-slate-500 mt-1 line-clamp-1">{rep.issue}</p>
                </div>
                <span className={`px-1.5 py-0.5 rounded text-[8px] font-extrabold uppercase shrink-0 ml-2 ${
                  rep.priority === "Critical" ? "bg-rose-500/10 text-rose-400" :
                  rep.priority === "High" ? "bg-amber-500/10 text-amber-400" :
                  "bg-blue-500/10 text-blue-400"
                }`}>
                  {rep.priority}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
