import React from "react";
import { 
  FileText, 
  Cpu, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  MessageSquare, 
  Plus, 
  Settings, 
  ShieldAlert,
  ArrowUpRight,
  TrendingUp,
  Activity,
  Layers,
  Wrench
} from "lucide-react";
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  BarChart, 
  Bar, 
  Cell 
} from "recharts";
import { Document, ChatMessage, MaintenanceReport } from "../types";

interface DashboardProps {
  documents: Document[];
  onNavigate: (page: string) => void;
  queriesCount: number;
  recentConversations: { id: string; title: string; time: string; snippet: string }[];
  recentReports: MaintenanceReport[];
}

export default function Dashboard({ 
  documents, 
  onNavigate, 
  queriesCount, 
  recentConversations,
  recentReports 
}: DashboardProps) {
  
  // Dynamic stats calculation
  const totalDocs = documents.length;
  const uniqueMachines = Array.from(new Set(documents.map(d => d.machineName))).length;
  
  // Pre-bake active alerts based on standard assets
  const activeAlerts = [
    { id: "alt-1", asset: "Pump A", title: "Clog Alert - Suction S-101", priority: "High", time: "2 hours ago" },
    { id: "alt-2", asset: "Generator 3", title: "Humidity Threshold Breach (>85%)", priority: "Critical", time: "5 hours ago" },
    { id: "alt-3", asset: "Boiler B", title: "Routine Megger Insulation Check Due", priority: "Medium", time: "1 day ago" }
  ];

  // Recharts Data for "AI Operations / Day"
  const chartData = [
    { name: "Mon", queries: 14, reports: 3 },
    { name: "Tue", queries: 25, reports: 5 },
    { name: "Wed", queries: 32, reports: 8 },
    { name: "Thu", queries: 40, reports: 12 },
    { name: "Fri", queries: 38, reports: 9 },
    { name: "Sat", queries: 18, reports: 4 },
    { name: "Sun", queries: 22, reports: 6 }
  ];

  // Document category breakdown data
  const categories = ["Pumps", "Motors", "Boilers", "Compressors", "Generators"];
  const catColors = ["#2563EB", "#3B82F6", "#06B6D4", "#10B981", "#F59E0B"];
  
  const categoryData = categories.map((cat, i) => {
    const count = documents.filter(d => d.category === cat).length;
    return { name: cat, count, color: catColors[i] };
  });

  return (
    <div className="space-y-8">
      {/* Upper Title Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-100 flex items-center gap-3">
            <Layers className="h-8 w-8 text-cyan-400" />
            Reliability Control Dashboard
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Real-time status of ingested industrial manuals, system telemetry, and safety-focused AI insight modules.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate("upload")}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white text-xs font-semibold flex items-center gap-2 shadow-lg shadow-blue-500/15 cursor-pointer transition-all hover:scale-[1.02]"
          >
            <Plus className="h-4 w-4" />
            Ingest Document
          </button>
          <button
            onClick={() => onNavigate("reports")}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-slate-600 text-slate-200 text-xs font-semibold flex items-center gap-2 cursor-pointer transition-all hover:scale-[1.02]"
          >
            <Wrench className="h-4 w-4" />
            Draft Diagnostic Report
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Documents Card */}
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center justify-between hover:border-blue-500/30 transition-all duration-300 group">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Total Ingested SOPs</span>
            <span className="text-3xl font-black text-white mt-1 block">{totalDocs}</span>
            <span className="text-xs text-cyan-400 mt-2 flex items-center gap-1">
              <TrendingUp className="h-3 w-3" />
              Dynamic search active
            </span>
          </div>
          <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 group-hover:bg-blue-500/20 transition-all duration-300">
            <FileText className="h-6 w-6" />
          </div>
        </div>

        {/* Active Machines Card */}
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center justify-between hover:border-blue-500/30 transition-all duration-300 group">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Monitored Assets</span>
            <span className="text-3xl font-black text-white mt-1 block">{Math.max(4, uniqueMachines)}</span>
            <span className="text-xs text-green-400 mt-2 flex items-center gap-1">
              <CheckCircle className="h-3 w-3" />
              All units indexed
            </span>
          </div>
          <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 group-hover:bg-green-500/20 transition-all duration-300">
            <Activity className="h-6 w-6" />
          </div>
        </div>

        {/* AI Queries Card */}
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center justify-between hover:border-blue-500/30 transition-all duration-300 group">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">AI Conversations</span>
            <span className="text-3xl font-black text-white mt-1 block">{queriesCount}</span>
            <span className="text-xs text-cyan-400 mt-2 flex items-center gap-1">
              <Cpu className="h-3 w-3 animate-pulse" />
              Gemini model ready
            </span>
          </div>
          <div className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 group-hover:bg-cyan-500/20 transition-all duration-300">
            <Cpu className="h-6 w-6" />
          </div>
        </div>

        {/* Active Maintenance Alerts Card */}
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center justify-between hover:border-blue-500/30 transition-all duration-300 group">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Maintenance Alerts</span>
            <span className="text-3xl font-black text-amber-500 mt-1 block">{activeAlerts.length}</span>
            <span className="text-xs text-amber-500 mt-2 flex items-center gap-1">
              <AlertTriangle className="h-3 w-3" />
              {activeAlerts.filter(a => a.priority === "Critical" || a.priority === "High").length} Critical priority
            </span>
          </div>
          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 group-hover:bg-amber-500/20 transition-all duration-300">
            <ShieldAlert className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Visual Charts Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Core AI operations line chart */}
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-bold text-slate-100">AssetGPT Activity Analytics</h3>
              <p className="text-xs text-slate-400 mt-0.5">Frequency of technical queries & maintenance drafts</p>
            </div>
            <div className="flex gap-4 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-cyan-400">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 inline-block" />
                AI Chats
              </span>
              <span className="flex items-center gap-1.5 text-blue-500">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block" />
                Draft Reports
              </span>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorQueries" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#06B6D4" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorReports" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#1E293B", border: "1px solid #475569", borderRadius: "12px", color: "#fff", fontSize: "12px" }}
                />
                <Area type="monotone" dataKey="queries" stroke="#06B6D4" strokeWidth={2} fillOpacity={1} fill="url(#colorQueries)" name="AI Chats" />
                <Area type="monotone" dataKey="reports" stroke="#2563EB" strokeWidth={2} fillOpacity={1} fill="url(#colorReports)" name="Reports Generated" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category bar chart */}
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800">
          <div className="mb-6">
            <h3 className="text-base font-bold text-slate-100">Ingested SOP Categories</h3>
            <p className="text-xs text-slate-400 mt-0.5">Documents filtered by primary machine class</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} layout="vertical" margin={{ top: 0, right: 10, left: 10, bottom: 0 }}>
                <XAxis type="number" stroke="#64748B" fontSize={10} tickLine={false} axisLine={false} hide />
                <YAxis dataKey="name" type="category" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#1E293B", border: "1px solid #475569", borderRadius: "12px", color: "#fff", fontSize: "11px" }}
                />
                <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={12}>
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Lists Layout (Recent Conversations, Reports, Alerts) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Ingests */}
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <FileText className="h-4 w-4 text-cyan-400" />
                Recent Manuals Ingested
              </h3>
              <button 
                onClick={() => onNavigate("upload")}
                className="text-xs text-cyan-400 font-semibold flex items-center gap-1 hover:underline cursor-pointer"
              >
                Go to Center
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {documents.slice(0, 3).map((doc) => (
                <div key={doc.id} className="p-3 bg-slate-950/60 border border-slate-800/80 rounded-xl flex items-center justify-between text-xs hover:border-slate-700/80 transition-colors">
                  <div className="flex items-center gap-2.5 max-w-[70%]">
                    <div className="p-2 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-lg">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div className="truncate">
                      <h4 className="font-bold text-slate-200 truncate">{doc.name}</h4>
                      <p className="text-[10px] text-slate-500 mt-0.5">{doc.category} • {doc.machineName}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block font-semibold">{doc.size}</span>
                    <span className="text-[9px] text-slate-600 block mt-0.5">{doc.uploadDate}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="border-t border-slate-800/80 pt-4 mt-4 text-center">
            <span className="text-xs text-slate-500">
              Ingestion processes are encrypted under SHA-256 standard.
            </span>
          </div>
        </div>

        {/* Recent Chats */}
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-cyan-400" />
                Active Copilot Queries
              </h3>
              <button 
                onClick={() => onNavigate("assistant")}
                className="text-xs text-cyan-400 font-semibold flex items-center gap-1 hover:underline cursor-pointer"
              >
                Open Assistant
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {recentConversations.map((chat) => (
                <div 
                  key={chat.id} 
                  onClick={() => onNavigate("assistant")}
                  className="p-3 bg-slate-950/60 border border-slate-800/80 rounded-xl hover:border-slate-700/80 transition-colors cursor-pointer text-xs group"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-bold text-slate-200 group-hover:text-cyan-400 transition-colors truncate max-w-[80%]">{chat.title}</span>
                    <span className="text-[9px] text-slate-600 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {chat.time}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-1">{chat.snippet}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-800/80 pt-4 mt-4 text-center">
            <span className="text-xs text-slate-500">
              AI recommendations match OSHA & ISO standards.
            </span>
          </div>
        </div>

        {/* Live Alerts */}
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-amber-500" />
                Active Safety Alerts
              </h3>
              <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 text-[10px] font-bold">LIVE</span>
            </div>

            <div className="space-y-3">
              {activeAlerts.map((alt) => (
                <div key={alt.id} className="p-3 bg-slate-950/60 border border-slate-850 rounded-xl text-xs">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-slate-300">{alt.asset}</span>
                    <span className={`px-1.5 py-0.5 rounded text-[8px] font-extrabold uppercase ${
                      alt.priority === "Critical" ? "bg-rose-500/10 text-rose-400" :
                      alt.priority === "High" ? "bg-amber-500/10 text-amber-400" :
                      "bg-blue-500/10 text-blue-400"
                    }`}>
                      {alt.priority}
                    </span>
                  </div>
                  <p className="text-slate-400 text-[11px] leading-relaxed">{alt.title}</p>
                  <p className="text-[9px] text-slate-600 mt-1 flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {alt.time}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-800/80 pt-4 mt-4 text-center">
            <span className="text-xs text-slate-500">
              Connect PLC systems for automated warning routing.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
