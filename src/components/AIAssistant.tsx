import React, { useState, useRef, useEffect } from "react";
import { 
  Send, 
  Cpu, 
  User, 
  HelpCircle, 
  FileText, 
  Activity, 
  History, 
  Trash2, 
  Compass, 
  ShieldAlert, 
  Sparkles,
  Search,
  MessageSquare,
  AlertCircle
} from "lucide-react";
import { Document, ChatMessage } from "../types";

interface AIAssistantProps {
  documents: Document[];
  history: ChatMessage[];
  onSendMessage: (text: string) => Promise<void>;
  onClearHistory: () => void;
  isGenerating: boolean;
  queriesCount: number;
}

export default function AIAssistant({
  documents,
  history,
  onSendMessage,
  onClearHistory,
  isGenerating,
  queriesCount
}: AIAssistantProps) {
  const [inputText, setInputText] = useState("");
  const [activeTab, setActiveTab] = useState<"docs" | "machines" | "history">("docs");
  const [selectedContext, setSelectedContext] = useState<{ type: "doc" | "machine" | "none"; name: string }>({ type: "none", name: "" });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history, isGenerating]);

  // Unique machines list derived from documents
  const machines = Array.from(new Set(documents.map((d) => d.machineName))).filter(Boolean);

  const sampleQuestions = [
    { text: "Why is Pump A overheating?", label: "Pump A SOP" },
    { text: "How often should Generator 3 be serviced?", label: "Generator 3 Service" },
    { text: "Show preventive maintenance checklist.", label: "SOP Checklists" },
    { text: "Explain SOP-709 emergency boiler protocols.", label: "Boiler B Trip" },
  ];

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || isGenerating) return;

    let fullPrompt = inputText;
    // Inject active context nicely into prompt if selected
    if (selectedContext.type !== "none") {
      fullPrompt = `[Context Target: ${selectedContext.name}] ${inputText}`;
    }

    setInputText("");
    await onSendMessage(fullPrompt);
  };

  const handleQuickQuestion = async (question: string) => {
    if (isGenerating) return;
    await onSendMessage(question);
  };

  const selectContext = (type: "doc" | "machine", name: string) => {
    if (selectedContext.type === type && selectedContext.name === name) {
      setSelectedContext({ type: "none", name: "" }); // toggle off
    } else {
      setSelectedContext({ type, name });
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-140px)]">
      {/* Left Sidebar Pane */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl flex flex-col overflow-hidden h-full lg:col-span-1">
        {/* Sidebar Nav Buttons */}
        <div className="flex border-b border-slate-800/80 p-2 gap-1 bg-slate-950/40">
          <button
            onClick={() => setActiveTab("docs")}
            className={`flex-1 py-2 text-[11px] font-bold uppercase rounded-lg tracking-wider transition-colors cursor-pointer ${
              activeTab === "docs" ? "bg-blue-600/15 text-cyan-400 border border-cyan-500/30" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            SOP Docs
          </button>
          <button
            onClick={() => setActiveTab("machines")}
            className={`flex-1 py-2 text-[11px] font-bold uppercase rounded-lg tracking-wider transition-colors cursor-pointer ${
              activeTab === "machines" ? "bg-blue-600/15 text-cyan-400 border border-cyan-500/30" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Assets
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`flex-1 py-2 text-[11px] font-bold uppercase rounded-lg tracking-wider transition-colors cursor-pointer ${
              activeTab === "history" ? "bg-blue-600/15 text-cyan-400 border border-cyan-500/30" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Logs ({history.length})
          </button>
        </div>

        {/* Sidebar Content Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {activeTab === "docs" && (
            <div className="space-y-2">
              <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider block mb-1">
                Pin Document to Chat Context
              </span>
              {documents.length === 0 ? (
                <div className="p-4 rounded-xl bg-slate-950/40 text-center border border-dashed border-slate-800">
                  <span className="text-xs text-slate-500">No documents indexed</span>
                </div>
              ) : (
                documents.map((doc) => {
                  const isSelected = selectedContext.type === "doc" && selectedContext.name === doc.name;
                  return (
                    <div
                      key={doc.id}
                      onClick={() => selectContext("doc", doc.name)}
                      className={`p-3 rounded-xl border transition-all cursor-pointer text-xs text-left group flex items-center gap-2.5 ${
                        isSelected
                          ? "bg-blue-600/20 border-cyan-500/50 text-cyan-400"
                          : "bg-slate-950/40 border-slate-850 text-slate-300 hover:border-slate-700 hover:bg-slate-950/60"
                      }`}
                    >
                      <FileText className={`h-4 w-4 shrink-0 ${isSelected ? "text-cyan-400" : "text-slate-500"}`} />
                      <div className="truncate flex-1">
                        <span className="font-bold block truncate">{doc.name}</span>
                        <span className="text-[9px] text-slate-500 mt-0.5 font-semibold block">{doc.category}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {activeTab === "machines" && (
            <div className="space-y-2">
              <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider block mb-1">
                Filter Chat by Machine Name
              </span>
              {machines.length === 0 ? (
                <div className="p-4 rounded-xl bg-slate-950/40 text-center border border-dashed border-slate-800">
                  <span className="text-xs text-slate-500">No assets detected</span>
                </div>
              ) : (
                machines.map((machine, idx) => {
                  const isSelected = selectedContext.type === "machine" && selectedContext.name === machine;
                  return (
                    <div
                      key={idx}
                      onClick={() => selectContext("machine", machine)}
                      className={`p-3 rounded-xl border transition-all cursor-pointer text-xs text-left flex items-center gap-2.5 ${
                        isSelected
                          ? "bg-cyan-500/10 border-cyan-500/50 text-cyan-400 font-bold"
                          : "bg-slate-950/40 border-slate-850 text-slate-300 hover:border-slate-700 hover:bg-slate-950/60"
                      }`}
                    >
                      <Activity className={`h-4 w-4 shrink-0 ${isSelected ? "text-cyan-400 animate-pulse" : "text-slate-500"}`} />
                      <span className="truncate flex-1">{machine}</span>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {activeTab === "history" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider block">
                  Session Log History
                </span>
                {history.length > 0 && (
                  <button
                    onClick={onClearHistory}
                    className="p-1 rounded text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 cursor-pointer"
                    title="Reset Conversational Log"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {history.length === 0 ? (
                <div className="p-4 rounded-xl bg-slate-950/40 text-center border border-dashed border-slate-800 text-xs text-slate-500">
                  No previous conversations in this session.
                </div>
              ) : (
                <div className="space-y-2">
                  {history.map((msg) => (
                    <div
                      key={msg.id}
                      className={`p-3 rounded-xl text-xs flex flex-col gap-1 border border-slate-850 ${
                        msg.role === "user" ? "bg-slate-950/40 text-slate-300" : "bg-blue-600/5 text-cyan-400"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold uppercase text-[9px] tracking-wider text-slate-500">
                          {msg.role === "user" ? "USER" : "AssetGPT"}
                        </span>
                        <span className="text-[9px] text-slate-600">{msg.timestamp}</span>
                      </div>
                      <p className="line-clamp-2 leading-relaxed text-slate-300">{msg.text}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sidebar Info Footer */}
        <div className="p-4 bg-slate-950/60 border-t border-slate-800 text-xs text-slate-400 flex items-center gap-2.5">
          <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-ping" />
          <div className="flex-1 truncate">
            <span className="font-semibold block text-slate-200">Gemini-3.5-Flash</span>
            <span className="text-[10px] text-slate-500 block">SOP Grounding Matrix active</span>
          </div>
        </div>
      </div>

      {/* Main Area ChatGPT View */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl flex flex-col overflow-hidden h-full lg:col-span-3">
        {/* Chat Window Frame Header */}
        <div className="px-6 py-4 border-b border-slate-800/80 bg-slate-950/40 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-tr from-blue-600 to-cyan-500 rounded-xl text-white">
              <Cpu className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                AssetGPT Core Copilot
                <span className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 text-[9px] font-extrabold uppercase">
                  ACTIVE
                </span>
              </h2>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Analyzes industrial manuals & checklists with safety-first logic.
              </p>
            </div>
          </div>

          {selectedContext.type !== "none" && (
            <div className="px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 rounded-full text-[10px] text-cyan-400 flex items-center gap-1.5 animate-pulse">
              <Sparkles className="h-3 w-3" />
              <span>Target: {selectedContext.name}</span>
              <button
                onClick={() => setSelectedContext({ type: "none", name: "" })}
                className="hover:text-rose-400 ml-1 font-bold"
              >
                ×
              </button>
            </div>
          )}
        </div>

        {/* Messages Logger Box */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {history.length === 0 ? (
            /* Welcome Area */
            <div className="max-w-xl mx-auto text-center py-12 space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-blue-600/10 border border-blue-500/30 flex items-center justify-center mx-auto text-cyan-400 shadow-xl shadow-blue-600/5">
                <Compass className="h-8 w-8" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Ask anything about your equipment SOPs</h3>
                <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                  AssetGPT reads documents in your knowledge base (Pumps, Generators, Boilers, Compressors) and provides grounded safety and technical answers.
                </p>
              </div>

              {/* Sample Questions Box */}
              <div className="pt-4 space-y-3">
                <span className="text-[10px] uppercase text-slate-500 font-extrabold tracking-wider block text-left">
                  Sample Quick Queries:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                  {sampleQuestions.map((q, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleQuickQuestion(q.text)}
                      className="p-3 bg-slate-950/40 border border-slate-850 hover:border-slate-700 rounded-xl text-xs text-slate-300 hover:text-white transition-all hover:translate-y-[-1px] flex flex-col gap-1 text-left group cursor-pointer"
                    >
                      <span className="text-[10px] font-bold text-cyan-400/80 group-hover:text-cyan-400 uppercase tracking-wide">
                        {q.label}
                      </span>
                      <span className="text-slate-300 group-hover:text-slate-100">{q.text}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* Message Feed */
            <div className="space-y-6 max-w-4xl mx-auto">
              {history.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-4 p-4 rounded-2xl text-left border ${
                    msg.role === "user"
                      ? "bg-slate-950/20 border-slate-850"
                      : "bg-blue-600/5 border-blue-500/10"
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                      msg.role === "user"
                        ? "bg-slate-800 border-slate-700 text-slate-300"
                        : "bg-gradient-to-tr from-blue-600 to-cyan-500 border-cyan-500/30 text-white"
                    }`}
                  >
                    {msg.role === "user" ? <User className="h-4 w-4" /> : <Cpu className="h-4 w-4" />}
                  </div>

                  <div className="flex-1 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-200">
                        {msg.role === "user" ? "Operator Inquiry" : "AssetGPT Intelligence"}
                      </span>
                      <span className="text-[10px] text-slate-500">{msg.timestamp}</span>
                    </div>
                    
                    {/* Render message output */}
                    <div className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap select-text markdown-body">
                      {msg.text}
                    </div>
                  </div>
                </div>
              ))}

              {/* Generating Loader */}
              {isGenerating && (
                <div className="flex gap-4 p-4 rounded-2xl bg-blue-600/5 border border-blue-500/10 text-left animate-pulse">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-cyan-500 border border-cyan-500/30 text-white flex items-center justify-center shrink-0">
                    <Cpu className="h-4 w-4 animate-spin" />
                  </div>
                  <div className="flex-1 space-y-2 py-1">
                    <span className="text-xs font-bold text-cyan-400">AssetGPT is processing documents...</span>
                    <div className="space-y-1.5">
                      <div className="h-2 bg-slate-800 rounded w-3/4" />
                      <div className="h-2 bg-slate-800 rounded w-5/6" />
                      <div className="h-2 bg-slate-800 rounded w-2/3" />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Text Tray */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/40">
          <form onSubmit={handleSend} className="relative flex items-center gap-2 max-w-4xl mx-auto">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={isGenerating}
              className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 text-sm text-white rounded-xl pl-4 pr-12 py-3.5 focus:outline-none transition-colors placeholder-slate-500 disabled:opacity-50 resize-none"
              placeholder={
                selectedContext.type !== "none"
                  ? `Ask a question targeting context: ${selectedContext.name}...`
                  : "Ask about boiler pressure limits, turbine checklists, pump SOP-042..."
              }
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isGenerating}
              className="absolute right-2 px-3 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 text-white disabled:opacity-40 transition-opacity hover:from-blue-700 hover:to-cyan-600 cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-2 text-center text-[10px] text-slate-500 flex items-center justify-center gap-4 max-w-4xl mx-auto">
            <span className="flex items-center gap-1">
              <ShieldAlert className="h-3 w-3 text-cyan-500" /> Always follow Lock-Out Tag-Out (LOTO) protocols first.
            </span>
            <span className="hidden sm:inline">•</span>
            <span className="hidden sm:inline">Answers are compiled dynamically from corporate SOP databases.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
