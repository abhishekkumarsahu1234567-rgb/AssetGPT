import React, { useState, useEffect } from "react";
import { 
  Building2, 
  LayoutDashboard, 
  MessageSquare, 
  Upload, 
  FolderOpen, 
  Wrench, 
  Menu, 
  X, 
  Bell, 
  User, 
  Sun, 
  Moon, 
  ExternalLink, 
  AlertTriangle,
  LogOut,
  HelpCircle,
  Clock,
  Sparkles,
  Cpu
} from "lucide-react";
import { Document, ChatMessage, MaintenanceReport } from "./types";
import LandingPage from "./components/LandingPage";
import Dashboard from "./components/Dashboard";
import AIAssistant from "./components/AIAssistant";
import UploadCenter from "./components/UploadCenter";
import KnowledgeBase from "./components/KnowledgeBase";
import MaintenanceReports from "./components/MaintenanceReports";

export default function App() {
  const [activePage, setActivePage] = useState<"landing" | "dashboard" | "assistant" | "upload" | "kb" | "reports">("landing");
  const [documents, setDocuments] = useState<Document[]>([]);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [queriesCount, setQueriesCount] = useState(16);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  
  // Historical report logs
  const [reportsHistory, setReportsHistory] = useState<MaintenanceReport[]>([
    {
      machineName: "Compressor C",
      issue: "High structural vibration reading on mounting rails, oil sight-glass level noted at 55%.",
      priority: "Medium",
      possibleCauses: [
        "Vibration isolation dampening pads completely worn or compressed.",
        "Oil level fell below 60% standard limit, leading to dynamic rod imbalance."
      ],
      riskLevel: "Medium",
      recommendations: [
        "Complete LOTO electrical isolation on main feed.",
        "Refill synthetic oil pool with Synthetic-68 to 70% level.",
        "Replace elastomer vibration bushings on primary anchor bolts."
      ],
      nextServiceDate: "July 12, 2026"
    },
    {
      machineName: "Generator 3",
      issue: "Standby engine failed to turn over during routine Monday weekly grid disengage test.",
      priority: "High",
      possibleCauses: [
        "Moisture condensation shorting the main glow starter plug leads.",
        "Water separator trap in fuel feed manifold completely full of condensate."
      ],
      riskLevel: "High",
      recommendations: [
        "Conduct stator insulation megger verification test (must yield >100 MOhm).",
        "Drain the primary diesel fuel water separators.",
        "Inspect spark plug condition and test solenoid starter relays."
      ],
      nextServiceDate: "July 9, 2026"
    }
  ]);

  // Notifications
  const alerts = [
    { id: "1", text: "Coolant level on Pump A approaching lower warning limit.", priority: "High", time: "10m ago" },
    { id: "2", text: "Emergency E-Stop triggered on Boiler B console.", priority: "Critical", time: "4h ago" },
    { id: "3", text: "Generator 3 megger dielectric resistance is low.", priority: "Medium", time: "1d ago" }
  ];

  // Fetch documents on load
  const fetchDocuments = async () => {
    try {
      const res = await fetch("/api/documents");
      if (res.ok) {
        const data = await res.json();
        setDocuments(data);
      }
    } catch (err) {
      console.error("Error connecting to Express server, falling back to local simulation.", err);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  // Post new document to server
  const handleUploadDocument = async (name: string, content: string, category: "Pumps" | "Motors" | "Boilers" | "Compressors" | "Generators", machineName: string) => {
    try {
      const res = await fetch("/api/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, content, category, machineName })
      });
      if (res.ok) {
        const newDoc = await res.json();
        setDocuments(prev => [newDoc, ...prev]);
      }
    } catch (err) {
      console.error("Error saving document server-side:", err);
      // Fallback local append
      const fallbackDoc: Document = {
        id: "fallback-" + Date.now(),
        name,
        content,
        category,
        machineName,
        uploadDate: new Date().toISOString().split("T")[0],
        size: "1.5 KB"
      };
      setDocuments(prev => [fallbackDoc, ...prev]);
    }
  };

  // Delete document
  const handleDeleteDocument = async (id: string) => {
    try {
      const res = await fetch(`/api/documents/${id}`, { method: "DELETE" });
      if (res.ok) {
        setDocuments(prev => prev.filter(d => d.id !== id));
      }
    } catch (err) {
      console.error("Error deleting document server-side:", err);
      // Fallback local delete
      setDocuments(prev => prev.filter(d => d.id !== id));
    }
  };

  // Post AI Chat Prompt
  const handleSendMessage = async (text: string) => {
    const userMsg: ChatMessage = {
      id: "msg-user-" + Date.now(),
      role: "user",
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };

    setChatHistory(prev => [...prev, userMsg]);
    setIsGenerating(true);
    setQueriesCount(prev => prev + 1);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history: chatHistory })
      });
      
      if (res.ok) {
        const data = await res.json();
        const aiMsg: ChatMessage = {
          id: "msg-ai-" + Date.now(),
          role: "model",
          text: data.text,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        };
        setChatHistory(prev => [...prev, aiMsg]);
      } else {
        throw new Error("Failed to reach chat server.");
      }
    } catch (err) {
      console.error("Chat fetch failed, compiling simulated response:", err);
      // Simulate offline backup response
      setTimeout(() => {
        const aiMsg: ChatMessage = {
          id: "msg-ai-" + Date.now(),
          role: "model",
          text: `### Simulated Operational Diagnostic

I am currently running in Offline Backup Mode.

1. **System Check**: Connected to local industrial diagnostic cache.
2. **Analysis**: Based on standard operational guidelines, please isolate machinery power feeds (LOTO) prior to physical disassembles. Check sensor logs for calibration errors.
3. **Safety Guidelines**: Wear safety protective equipment and double-check high-voltage breakers.`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        };
        setChatHistory(prev => [...prev, aiMsg]);
      }, 1000);
    } finally {
      setIsGenerating(false);
    }
  };

  // Post AI Maintenance Report
  const handleGenerateReport = async (machineName: string, issue: string, priority: "Low" | "Medium" | "High" | "Critical") => {
    try {
      const res = await fetch("/api/generate-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ machineName, issue, priority })
      });
      if (res.ok) {
        const data = await res.json();
        const newReport: MaintenanceReport = {
          machineName,
          issue,
          priority,
          possibleCauses: data.possibleCauses || ["Unspecified coupling shaft imbalance."],
          riskLevel: data.riskLevel || "Low",
          recommendations: data.recommendations || ["Check oil filter and alignment."],
          nextServiceDate: data.nextServiceDate || "Immediate"
        };
        setReportsHistory(prev => [newReport, ...prev]);
        return newReport;
      }
    } catch (err) {
      console.error("Error generating report server-side:", err);
    }
    return null;
  };

  const handleClearChatHistory = () => {
    setChatHistory([]);
  };

  // Pre-baked list of dynamic active conversations for dashboard
  const recentConversations = [
    { 
      id: "c-1", 
      title: "Pump A Overheating Diagnostics", 
      time: "1 hour ago", 
      snippet: "Checks V-102 coolant intake stroke and cleans suction strainer S-101 immediately." 
    },
    { 
      id: "c-2", 
      title: "Generator 3 Service Intervals", 
      time: "Yesterday", 
      snippet: "Inspect diesel separators and perform stator megger dielectric insulation check (>100 MΩ)." 
    }
  ];

  const sidebarLinks = [
    { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard className="h-5 w-5" /> },
    { id: "assistant", label: "AI Copilot", icon: <MessageSquare className="h-5 w-5" /> },
    { id: "upload", label: "Upload Center", icon: <Upload className="h-5 w-5" /> },
    { id: "kb", label: "Knowledge Base", icon: <FolderOpen className="h-5 w-5" /> },
    { id: "reports", label: "Maintenance Reports", icon: <Wrench className="h-5 w-5" /> }
  ];

  if (activePage === "landing") {
    return <LandingPage onGetStarted={() => setActivePage("dashboard")} />;
  }

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-100 flex font-sans overflow-hidden select-text">
      {/* SIDEBAR FOR DESKTOP */}
      <aside className="hidden lg:flex flex-col w-64 bg-slate-950 border-r border-slate-800/80 shrink-0">
        {/* Sidebar Header */}
        <div className="p-6 border-b border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-blue-600 text-cyan-300">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <span className="font-extrabold text-sm tracking-wider text-white">Asset<span className="text-cyan-400">GPT</span></span>
              <span className="text-[9px] text-slate-500 font-semibold uppercase tracking-wider block">Enterprise Hub</span>
            </div>
          </div>
          <button
            onClick={() => setActivePage("landing")}
            className="p-1.5 rounded-md hover:bg-slate-900 text-slate-400 hover:text-white transition-colors cursor-pointer"
            title="Return to Landing Page"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 p-4 space-y-1.5">
          {sidebarLinks.map((link) => {
            const isActive = activePage === link.id;
            return (
              <button
                key={link.id}
                onClick={() => setActivePage(link.id as any)}
                className={`w-full px-4 py-3 rounded-xl text-xs font-bold flex items-center gap-3.5 transition-all cursor-pointer ${
                  isActive
                    ? "bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-lg shadow-blue-500/15"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/60"
                }`}
              >
                {link.icon}
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer Info */}
        <div className="p-4 border-t border-slate-900 bg-slate-950/40 text-[10px] text-slate-500 flex flex-col gap-1">
          <div className="flex items-center gap-2 text-cyan-400 font-bold">
            <Cpu className="h-3.5 w-3.5" />
            <span>AI Grounding Active</span>
          </div>
          <span>Refinery Safety Compliance standard V2.6.</span>
        </div>
      </aside>

      {/* MOBILE COLLAPSED SIDEBAR */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-64 bg-slate-950 border-r border-slate-800 flex flex-col p-6 animate-slideRight">
            <div className="flex items-center justify-between pb-6 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <Building2 className="h-5 w-5 text-cyan-400" />
                <span className="font-extrabold text-white text-sm">Asset<span className="text-cyan-400">GPT</span></span>
              </div>
              <button
                onClick={() => setIsMobileSidebarOpen(false)}
                className="p-1.5 rounded bg-slate-900 text-slate-400 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav className="flex-1 py-6 space-y-2">
              {sidebarLinks.map((link) => {
                const isActive = activePage === link.id;
                return (
                  <button
                    key={link.id}
                    onClick={() => {
                      setActivePage(link.id as any);
                      setIsMobileSidebarOpen(false);
                    }}
                    className={`w-full px-4 py-3 rounded-xl text-xs font-bold flex items-center gap-3.5 transition-all cursor-pointer ${
                      isActive
                        ? "bg-gradient-to-r from-blue-600 to-cyan-500 text-white"
                        : "text-slate-400 hover:text-slate-200 hover:bg-slate-900"
                    }`}
                  >
                    {link.icon}
                    {link.label}
                  </button>
                );
              })}
            </nav>

            <button
              onClick={() => {
                setActivePage("landing");
                setIsMobileSidebarOpen(false);
              }}
              className="w-full py-3 border border-slate-800 rounded-xl text-xs font-bold text-slate-400 hover:text-white hover:bg-slate-900 flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              Return to Home
            </button>
          </div>
        </div>
      )}

      {/* MAIN CONTENT WORKSPACE */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* TOP BAR / HEADER NAVIGATION */}
        <header className="px-6 py-4 bg-slate-950/80 border-b border-slate-800/80 backdrop-blur flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="p-2 rounded bg-slate-900 text-slate-400 hover:text-white lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            
            <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-slate-400">
              <Clock className="h-4 w-4 text-cyan-400" />
              <span>Shift-B Operator Panel</span>
              <span>•</span>
              <span className="text-cyan-400 font-bold uppercase tracking-wider">PLC Grid: ONLINE</span>
            </div>
          </div>

          <div className="flex items-center gap-3 relative">
            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => {
                  setIsNotificationOpen(!isNotificationOpen);
                  setIsProfileOpen(false);
                }}
                className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 transition-colors cursor-pointer relative"
              >
                <Bell className="h-4.5 w-4.5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
              </button>

              {/* Notification Dropdown Panel */}
              {isNotificationOpen && (
                <div className="absolute right-0 mt-3 w-80 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-4 space-y-3 z-50 animate-fadeIn text-left">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-1">
                    <span className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                      <AlertTriangle className="h-4 w-4 text-amber-500" />
                      Critical Alerts
                    </span>
                    <span className="text-[10px] text-slate-500 font-semibold">{alerts.length} Warnings</span>
                  </div>
                  <div className="space-y-2.5">
                    {alerts.map((alt) => (
                      <div key={alt.id} className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-850 hover:border-slate-800 transition-colors text-xs">
                        <div className="flex items-center justify-between mb-1">
                          <span className={`px-1.5 py-0.5 rounded text-[8px] font-extrabold uppercase ${
                            alt.priority === "Critical" ? "bg-rose-500/15 text-rose-400" : "bg-amber-500/15 text-amber-400"
                          }`}>
                            {alt.priority}
                          </span>
                          <span className="text-[9px] text-slate-600 font-mono">{alt.time}</span>
                        </div>
                        <p className="text-slate-300 text-[11px] leading-relaxed">{alt.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown Menu */}
            <div className="relative">
              <button
                onClick={() => {
                  setIsProfileOpen(!isProfileOpen);
                  setIsNotificationOpen(false);
                }}
                className="flex items-center gap-2 p-1.5 pl-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-colors cursor-pointer"
              >
                <div className="text-right hidden sm:block">
                  <span className="text-[10px] text-slate-400 font-bold block leading-none">Abhishek Sahu</span>
                  <span className="text-[9px] text-slate-500 font-semibold mt-1 block uppercase tracking-wider leading-none">Reliability Eng.</span>
                </div>
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xs border border-blue-500">
                  AS
                </div>
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 mt-3 w-56 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-4 z-50 animate-fadeIn text-left">
                  <div className="border-b border-slate-800 pb-2 mb-2">
                    <span className="text-xs font-bold text-white block">Operator #7423</span>
                    <span className="text-[10px] text-slate-500 block">abhishek@globalrefinery.com</span>
                  </div>
                  <div className="space-y-1">
                    <button
                      onClick={() => {
                        setActivePage("landing");
                        setIsProfileOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer flex items-center gap-2"
                    >
                      <LogOut className="h-4 w-4 text-slate-500" />
                      Sign Out / Return Home
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* WORKSPACE CONTAINER */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full">
          {activePage === "dashboard" && (
            <Dashboard 
              documents={documents} 
              onNavigate={(page) => setActivePage(page as any)}
              queriesCount={queriesCount}
              recentConversations={recentConversations}
              recentReports={reportsHistory}
            />
          )}

          {activePage === "assistant" && (
            <AIAssistant 
              documents={documents}
              history={chatHistory}
              onSendMessage={handleSendMessage}
              onClearHistory={handleClearChatHistory}
              isGenerating={isGenerating}
              queriesCount={queriesCount}
            />
          )}

          {activePage === "upload" && (
            <UploadCenter 
              documents={documents}
              onUploadDocument={handleUploadDocument}
              onDeleteDocument={handleDeleteDocument}
            />
          )}

          {activePage === "kb" && (
            <KnowledgeBase 
              documents={documents}
              onNavigateToChat={(msg) => {
                setActivePage("assistant");
                handleSendMessage(msg);
              }}
            />
          )}

          {activePage === "reports" && (
            <MaintenanceReports 
              onGenerateReport={handleGenerateReport}
              reportsHistory={reportsHistory}
            />
          )}
        </main>
      </div>
    </div>
  );
}
