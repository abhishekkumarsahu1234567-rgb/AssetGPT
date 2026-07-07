import React, { useState } from "react";
import { 
  Search, 
  FileText, 
  Layers, 
  Activity, 
  TrendingUp, 
  HelpCircle, 
  FolderOpen, 
  Eye, 
  Calendar,
  X,
  Compass,
  ArrowRight
} from "lucide-react";
import { Document } from "../types";

interface KnowledgeBaseProps {
  documents: Document[];
  onNavigateToChat: (preMessage: string) => void;
}

export default function KnowledgeBase({ documents, onNavigateToChat }: KnowledgeBaseProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  
  // State for active preview document
  const [activeDoc, setActiveDoc] = useState<Document | null>(null);

  const categories = ["All", "Pumps", "Motors", "Boilers", "Compressors", "Generators"];

  // Category statistics helper
  const getDocCount = (cat: string) => {
    if (cat === "All") return documents.length;
    return documents.filter((d) => d.category === cat).length;
  };

  // Filter documents based on Category and Search Term
  const filteredDocs = documents.filter((doc) => {
    const matchesCategory = selectedCategory === "All" || doc.category === selectedCategory;
    const matchesSearch = 
      doc.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      doc.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.machineName.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-100 flex items-center gap-3">
          <FolderOpen className="h-8 w-8 text-cyan-400" />
          Reliability Knowledge Base
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Search, categorize, and cross-reference active operating manuals and maintenance archives.
        </p>
      </div>

      {/* Search and Filters bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-center bg-slate-900/60 p-5 rounded-2xl border border-slate-800">
        <div className="md:col-span-2 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none transition-colors placeholder-slate-500"
            placeholder="Search documents by keywords, machine names, codes..."
          />
        </div>
        
        <div className="md:col-span-2 flex items-center justify-end text-xs text-slate-400">
          <span>Displaying {filteredDocs.length} of {documents.length} ingested SOPs</span>
        </div>
      </div>

      {/* Category Grid Section */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {categories.map((cat) => {
          const isActive = selectedCategory === cat;
          const count = getDocCount(cat);
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`p-4 rounded-xl border text-left cursor-pointer transition-all ${
                isActive
                  ? "bg-blue-600/15 border-cyan-500/50 text-cyan-400 font-bold"
                  : "bg-slate-900/40 border-slate-850 text-slate-400 hover:border-slate-800 hover:text-slate-200 hover:bg-slate-900/60"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-wider font-extrabold">{cat === "All" ? "ALL FILES" : cat}</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  isActive ? "bg-cyan-500/20 text-cyan-300" : "bg-slate-950/40 text-slate-500"
                }`}>
                  {count}
                </span>
              </div>
              <p className="text-[10px] text-slate-500 mt-2 leading-relaxed">
                {cat === "All" && "Universal catalog"}
                {cat === "Pumps" && "Flow & coolant SOPs"}
                {cat === "Motors" && "Drives & alignments"}
                {cat === "Boilers" && "Thermodynamic cycles"}
                {cat === "Compressors" && "Pneumatic dispatches"}
                {cat === "Generators" && "Power generation limits"}
              </p>
            </button>
          );
        })}
      </div>

      {/* Main Results Split Screen or Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Document Grid - Left Area */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wide">
            {selectedCategory === "All" ? "All" : selectedCategory} Catalog Listings
          </h3>

          {filteredDocs.length === 0 ? (
            <div className="p-10 text-center rounded-2xl bg-slate-900/20 border border-slate-800">
              <Compass className="h-8 w-8 text-slate-600 mx-auto mb-3" />
              <p className="text-xs text-slate-500 font-semibold">No matching documents found</p>
              <p className="text-[11px] text-slate-600 mt-1">Try widening your query term or selecting another class folder.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredDocs.map((doc) => (
                <div
                  key={doc.id}
                  onClick={() => setActiveDoc(doc)}
                  className={`p-4 rounded-xl border text-left transition-all cursor-pointer group flex flex-col justify-between h-44 ${
                    activeDoc?.id === doc.id
                      ? "bg-blue-600/10 border-cyan-500/50"
                      : "bg-slate-900/60 border-slate-850 hover:border-slate-800"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2 py-0.5 rounded bg-blue-500/10 text-cyan-400 text-[8px] font-extrabold uppercase">
                        {doc.category}
                      </span>
                      <span className="text-[9px] text-slate-500 font-mono">{doc.size}</span>
                    </div>

                    <h4 className="text-xs font-bold text-slate-200 group-hover:text-cyan-400 transition-colors line-clamp-1">
                      {doc.name}
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-1">Asset Target: {doc.machineName}</p>
                    <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed mt-2 italic">
                      "{doc.content.substring(0, 100)}..."
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-850 text-[10px] text-slate-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {doc.uploadDate}
                    </span>
                    <span className="text-cyan-400 font-bold group-hover:translate-x-1 transition-transform flex items-center gap-1">
                      Inspect SOP
                      <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Dynamic Reader Panel - Right Area */}
        <div className="lg:col-span-1">
          <div className="sticky top-6 p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-6 h-[calc(100vh-180px)] flex flex-col justify-between overflow-hidden">
            {activeDoc ? (
              <div className="flex-1 flex flex-col justify-between overflow-hidden">
                <div className="flex-1 overflow-hidden flex flex-col">
                  {/* Reader header */}
                  <div className="flex items-start justify-between border-b border-slate-800 pb-3 mb-3">
                    <div>
                      <span className="px-1.5 py-0.5 rounded bg-blue-500/10 text-cyan-400 text-[9px] font-extrabold uppercase">
                        {activeDoc.category}
                      </span>
                      <h4 className="text-sm font-bold text-white mt-1.5 truncate max-w-[200px]">{activeDoc.name}</h4>
                      <p className="text-[10px] text-slate-400 mt-0.5">Assigned Target: {activeDoc.machineName}</p>
                    </div>
                    <button
                      onClick={() => setActiveDoc(null)}
                      className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Document Body */}
                  <div className="flex-1 overflow-y-auto bg-slate-950 p-4 rounded-xl font-mono text-[11px] text-slate-300 leading-relaxed whitespace-pre-wrap select-text">
                    {activeDoc.content}
                  </div>
                </div>

                {/* Copilot redirect buttons */}
                <div className="pt-4 mt-4 border-t border-slate-800 space-y-2">
                  <button
                    onClick={() => onNavigateToChat(`According to the document "${activeDoc.name}", what are the critical safety thresholds and step-by-step troubleshooting procedures?`)}
                    className="w-full py-2 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white text-xs font-bold rounded-xl cursor-pointer transition-all text-center flex items-center justify-center gap-2"
                  >
                    <Eye className="h-4 w-4" />
                    Analyze with Copilot
                  </button>
                  <button
                    onClick={() => onNavigateToChat(`Summarize the safety rules and PPE requirements described in the document "${activeDoc.name}".`)}
                    className="w-full py-2 bg-slate-800 hover:bg-slate-700 border border-slate-750 text-slate-300 text-xs font-bold rounded-xl cursor-pointer transition-all text-center"
                  >
                    Generate Safety Checklist
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-slate-500">
                <FileText className="h-10 w-10 text-slate-700 mb-3 animate-pulse" />
                <h4 className="font-bold text-xs text-slate-400">AssetGPT Reader Active</h4>
                <p className="text-[10px] text-slate-500 max-w-xs mx-auto mt-2 leading-relaxed">
                  Select any document from the catalog to open the real-time reader, perform deep semantic parsing, or execute copilot prompts.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
