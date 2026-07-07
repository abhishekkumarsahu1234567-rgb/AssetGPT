import React, { useState } from "react";
import { 
  Cpu, 
  ShieldCheck, 
  Zap, 
  FileText, 
  HelpCircle, 
  MessageSquare, 
  ArrowRight, 
  Database, 
  Users, 
  Briefcase, 
  Factory, 
  Flame, 
  Truck, 
  HardHat, 
  ChevronDown, 
  ChevronUp, 
  Mail, 
  Building2, 
  CheckCircle2, 
  Activity 
} from "lucide-react";

interface LandingPageProps {
  onGetStarted: () => void;
}

export default function LandingPage({ onGetStarted }: LandingPageProps) {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [contactForm, setContactForm] = useState({ name: "", email: "", company: "", message: "" });
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactSubmitted(true);
    setTimeout(() => {
      setContactForm({ name: "", email: "", company: "", message: "" });
      setContactSubmitted(false);
    }, 4000);
  };

  const features = [
    {
      icon: <Database className="h-6 w-6 text-cyan-400" />,
      title: "Knowledge Base Integration",
      description: "Ingest PDFs, TXT, and DOCX files. AssetGPT parses complex schemas, tables, and operating procedures effortlessly."
    },
    {
      icon: <Cpu className="h-6 w-6 text-cyan-400" />,
      title: "Gemini Intelligence Engine",
      description: "Powered by Gemini models for highly specific semantic search, structural diagnostics, and safety-first SOP analysis."
    },
    {
      icon: <ShieldCheck className="h-6 w-6 text-cyan-400" />,
      title: "Enterprise Safety Alignment",
      description: "Understands and prioritizes Lock-Out Tag-Out (LOTO) protocols, PPE requisites, and rigorous chemical/electrical isolation."
    },
    {
      icon: <Zap className="h-6 w-6 text-cyan-400" />,
      title: "Real-Time AI Reporting",
      description: "Instantly draft engineering maintenance reports, potential cause analyses, risk levels, and physical inspection schedules."
    },
    {
      icon: <Activity className="h-6 w-6 text-cyan-400" />,
      title: "Predictive Diagnosis",
      description: "Ask why components like Pump A are overheating, and let AI correlate active sensor guidelines with technical documents."
    },
    {
      icon: <Users className="h-6 w-6 text-cyan-400" />,
      title: "Built for Operations Teams",
      description: "Empower front-line field operators, control room engineers, and safety technicians with instant knowledge access."
    }
  ];

  const faqs = [
    {
      question: "What file formats does AssetGPT support?",
      answer: "AssetGPT supports structural documents such as PDF manuals, DOCX checklists, and TXT SOPs. The platform parses text content and correlates specific asset keywords with knowledge modules."
    },
    {
      question: "Is there a size or document limit?",
      answer: "In this Demo / Hackathon build, documents up to 5MB can be uploaded. These files are processed securely server-side and mapped directly into the dynamic Gemini-grounding context."
    },
    {
      question: "How does the AI ensure industrial safety requirements?",
      answer: "Our Gemini agent is custom-trained and guided by systemic instructions that prioritize standard industrial safety workflows, emphasizing Lock-Out Tag-Out (LOTO), physical isolation, ventilation, and proper PPE selection (face shields, high-temp gloves) before suggesting physical touch."
    },
    {
      question: "Can I generate a formatted Maintenance Report?",
      answer: "Yes, the Maintenance Reports tab allows you to feed in an asset name, specific failure symptoms, and urgency level. The AI performs structured logic to render possible causes, risk assessments, and step-by-step resolution checklists, which can be printed or exported."
    }
  ];

  const industries = [
    { icon: <Factory className="h-8 w-8 text-cyan-400" />, name: "Manufacturing", desc: "SOP parsing for CNC machinery, hydraulic systems, and robotic assembly cells." },
    { icon: <Zap className="h-8 w-8 text-cyan-400" />, name: "Energy & Grid", desc: "Turbine maintenance, transformer thermal diagnostics, and electrical safety guides." },
    { icon: <Flame className="h-8 w-8 text-cyan-400" />, name: "Oil & Gas", desc: "Rig operations checklists, pipe integrity specs, and refinery pressure relief SOPs." },
    { icon: <Truck className="h-8 w-8 text-cyan-400" />, name: "Automotive", desc: "Powertrain diagnostics, automated tooling manuals, and paint-shop safety compliance." },
    { icon: <HardHat className="h-8 w-8 text-cyan-400" />, name: "Mining & Heavy Industry", desc: "Ventilation shaft criteria, excavator hydraulics, and milling circuit emergency logs." }
  ];

  return (
    <div className="bg-[#0F172A] text-white min-h-screen font-sans">
      {/* Hero Section */}
      <section className="relative pt-24 pb-20 px-4 md:px-8 max-w-7xl mx-auto overflow-hidden">
        {/* Subtle decorative background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-1/3 left-1/3 w-[300px] h-[300px] bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="text-center relative z-10 max-w-4xl mx-auto">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-6">
            <Cpu className="h-3.5 w-3.5 animate-pulse" />
            Empowering Field Operations with Generative AI
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-white mb-6">
            Asset<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">GPT</span>
          </h1>

          <p className="text-xl md:text-2xl font-medium text-slate-300 mb-4 tracking-tight">
            AI-Powered Industrial Knowledge Intelligence Platform
          </p>

          <p className="text-base md:text-lg text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Upload industrial manuals, SOPs, maintenance checklists, and machine logs. 
            Query documents in natural language to instantly receive safety-first answers, 
            precision mechanical troubleshooting, and step-by-step diagnostic reports.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={onGetStarted}
              id="hero-get-started-btn"
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white font-semibold transition-all duration-300 shadow-lg shadow-blue-500/20 hover:scale-[1.02] flex items-center justify-center gap-2 group cursor-pointer"
            >
              Get Started
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={onGetStarted}
              id="hero-try-demo-btn"
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-slate-800/80 hover:bg-slate-700 border border-slate-700 hover:border-slate-600 text-slate-200 font-semibold transition-all duration-300 hover:scale-[1.02] flex items-center justify-center gap-2 cursor-pointer"
            >
              Try Live Demo
            </button>
          </div>
        </div>
      </section>

      {/* Quick Numbers / Trust Row */}
      <section className="border-y border-slate-800/80 bg-slate-900/40 py-12 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">99.8%</div>
            <div className="text-xs md:text-sm text-slate-400 mt-1 uppercase tracking-wider font-semibold">Uptime Security</div>
          </div>
          <div>
            <div className="text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">10x</div>
            <div className="text-xs md:text-sm text-slate-400 mt-1 uppercase tracking-wider font-semibold">SOP Lookup Speedup</div>
          </div>
          <div>
            <div className="text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">Zero</div>
            <div className="text-xs md:text-sm text-slate-400 mt-1 uppercase tracking-wider font-semibold">Critical Safety Lapses</div>
          </div>
          <div>
            <div className="text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">ISO 27001</div>
            <div className="text-xs md:text-sm text-slate-400 mt-1 uppercase tracking-wider font-semibold">Compliant Infrastructure</div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 px-4 md:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight">Platform Core Capabilities</h2>
          <p className="text-slate-400">
            Engineered specifically for heavy machinery environments, integrating elite language model reasoning with industrial operations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, i) => (
            <div
              key={i}
              className="p-8 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-blue-500/40 transition-all duration-300 hover:translate-y-[-4px] group"
            >
              <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl w-fit mb-6 group-hover:bg-blue-500/20 transition-all duration-300">
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold mb-3 text-white">{feature.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it Works / Process */}
      <section className="py-20 px-4 md:px-8 border-t border-slate-800 bg-slate-900/20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight">How AssetGPT Operates</h2>
            <p className="text-slate-400">Follow three simple phases to leverage instant machine diagnostics.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
            {/* Step 1 */}
            <div className="flex flex-col items-center text-center relative">
              <div className="w-16 h-16 rounded-full bg-blue-600/20 border-2 border-blue-500 flex items-center justify-center text-2xl font-extrabold text-cyan-400 mb-6 relative z-10">
                1
              </div>
              <h3 className="text-xl font-bold mb-3">Upload Technical Manuals</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Drag and drop your engineering manuals, checklists, failure logs, and step-by-step operating checklists into the Upload Center.
              </p>
            </div>

            {/* Step 2 */}
            <div className="flex flex-col items-center text-center relative">
              <div className="w-16 h-16 rounded-full bg-blue-600/20 border-2 border-blue-500 flex items-center justify-center text-2xl font-extrabold text-cyan-400 mb-6 relative z-10">
                2
              </div>
              <h3 className="text-xl font-bold mb-3">Ask in Natural Language</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Ask simple questions like <span className="text-cyan-400 font-semibold italic">"Why is Pump A overheating?"</span> or <span className="text-cyan-400 font-semibold italic">"What is the shutdown pressure limit for Boiler B?"</span>.
              </p>
            </div>

            {/* Step 3 */}
            <div className="flex flex-col items-center text-center relative">
              <div className="w-16 h-16 rounded-full bg-blue-600/20 border-2 border-blue-500 flex items-center justify-center text-2xl font-extrabold text-cyan-400 mb-6 relative z-10">
                3
              </div>
              <h3 className="text-xl font-bold mb-3">Deploy Actions Safely</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Obtain grounded step-by-step instructions with direct SOP citations, explicit LOTO hazard warnings, and customized maintenance checklists.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Industries Served */}
      <section className="py-24 px-4 md:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight">Industries We Empower</h2>
          <p className="text-slate-400">
            AssetGPT is pre-grounded with technical understanding across critical, hazardous industrial domains.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          {industries.map((ind, i) => (
            <div 
              key={i} 
              className="p-6 rounded-2xl bg-gradient-to-b from-slate-900 to-slate-900/60 border border-slate-800 hover:border-blue-500/30 transition-all duration-300"
            >
              <div className="mb-4">{ind.icon}</div>
              <h3 className="text-lg font-bold mb-2 text-white">{ind.name}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{ind.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4 md:px-8 bg-slate-900/30 border-t border-slate-800">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight">Endorsed by Field Engineers</h2>
            <p className="text-slate-400">See how reliability teams leverage AssetGPT to minimize downtime.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="p-8 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between">
              <p className="text-slate-300 text-sm italic leading-relaxed mb-6">
                "Our technicians had to scour through 500-page PDF catalogs to resolve mechanical faults on high-speed turbines. With AssetGPT, they get precise pressure threshold metrics in under 5 seconds with zero citation lapses. It is a game-changer."
              </p>
              <div>
                <h4 className="font-bold text-white">David Miller</h4>
                <p className="text-xs text-cyan-400 font-medium">Head of Reliability, Apex Refining</p>
              </div>
            </div>

            <div className="p-8 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between">
              <p className="text-slate-300 text-sm italic leading-relaxed mb-6">
                "We operate remote offshore wind rigs where network latency is high and specialist availability is scarce. Having AssetGPT's custom in-memory manuals parsed with deep technical logic keeps our crews safe and independent."
              </p>
              <div>
                <h4 className="font-bold text-white">Sarah Jenkins</h4>
                <p className="text-xs text-cyan-400 font-medium">Operations Manager, Helix Energy</p>
              </div>
            </div>

            <div className="p-8 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between">
              <p className="text-slate-300 text-sm italic leading-relaxed mb-6">
                "The safety protocols are outstanding. When my mechanics ask about hot-work or hydraulic disassembles, the platform automatically emphasizes lock-out protocols and safety attire before any diagnostic tips are printed. Essential asset compliance tool."
              </p>
              <div>
                <h4 className="font-bold text-white">Robert Chen</h4>
                <p className="text-xs text-cyan-400 font-medium">VP of Operational Safety, Titan Metals</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="py-24 px-4 md:px-8 max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold mb-4 tracking-tight">Frequently Asked Questions</h2>
          <p className="text-slate-400">Quick answers to common questions about AssetGPT.</p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = activeFaq === index;
            return (
              <div 
                key={index} 
                className="rounded-xl border border-slate-800 bg-slate-900/40 overflow-hidden transition-all duration-300"
              >
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full px-6 py-5 text-left font-bold text-slate-100 hover:text-white flex items-center justify-between transition-colors focus:outline-none cursor-pointer"
                >
                  <span>{faq.question}</span>
                  {isOpen ? <ChevronUp className="h-5 w-5 text-cyan-400" /> : <ChevronDown className="h-5 w-5 text-slate-400" />}
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-slate-400 leading-relaxed border-t border-slate-800/60 pt-4">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact-section" className="py-20 px-4 md:px-8 border-t border-slate-800 bg-slate-900/40">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4 tracking-tight">Contact Enterprise Reliability</h2>
            <p className="text-slate-400">Request a customized on-premise deployment or contact our engineering team.</p>
          </div>

          <form onSubmit={handleContactSubmit} className="space-y-6 bg-slate-900/80 p-8 rounded-2xl border border-slate-800">
            {contactSubmitted ? (
              <div className="p-6 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 rounded-xl text-center">
                <CheckCircle2 className="h-8 w-8 mx-auto mb-2 animate-bounce" />
                <h4 className="font-bold">Message Submitted Successfully</h4>
                <p className="text-xs mt-1 text-slate-300">An AssetGPT Systems Engineer will contact your facility team within 4 hours.</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-semibold text-slate-400 mb-2">Your Name</label>
                    <input
                      type="text"
                      required
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-500 transition-colors"
                      placeholder="Engineer John Doe"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-semibold text-slate-400 mb-2">Corporate Email</label>
                    <input
                      type="email"
                      required
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-500 transition-colors"
                      placeholder="johndoe@refinery.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold text-slate-400 mb-2">Company Name</label>
                  <input
                    type="text"
                    required
                    value={contactForm.company}
                    onChange={(e) => setContactForm({ ...contactForm, company: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-500 transition-colors"
                    placeholder="Global Energy Corp"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold text-slate-400 mb-2">Inquiry / Requirements</label>
                  <textarea
                    required
                    rows={4}
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-500 transition-colors resize-none"
                    placeholder="Specify assets types, expected document count, and custom safety requirements..."
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-4 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white font-semibold rounded-xl cursor-pointer hover:scale-[1.01] transition-all duration-300"
                >
                  Submit Operational Request
                </button>
              </>
            )}
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-12 px-4 text-center text-slate-500 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-cyan-500" />
            <span className="font-bold text-slate-300 text-sm">AssetGPT Platform</span>
          </div>
          <div className="flex gap-6">
            <a href="#" className="hover:text-slate-300 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-slate-300 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-slate-300 transition-colors">Safety Standard Compliance</a>
          </div>
          <div>
            © 2026 AssetGPT Inc. All rights reserved. Industrial Knowledge Intelligence Platform.
          </div>
        </div>
      </footer>
    </div>
  );
}
