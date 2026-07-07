import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json({ limit: "50mb" }));

const PORT = 3000;

// Lazy initialize Gemini API Client
let aiInstance: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.log("GEMINI_API_KEY is not defined. AssetGPT will run in Simulation Mode.");
      return null;
    }
    aiInstance = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiInstance;
}

// In-Memory Industrial Knowledge Base Store
interface Document {
  id: string;
  name: string;
  content: string;
  category: "Pumps" | "Motors" | "Boilers" | "Compressors" | "Generators";
  machineName: string;
  uploadDate: string;
  size: string;
}

let documents: Document[] = [
  {
    id: "doc-1",
    name: "Pump_A_Overheating_SOP_042.txt",
    content: `SOP-042: Pump A Overheating Troubleshooting Guide
Model: PX-200 Centrifugal Pump
Operating Temperature Range: 45°C - 65°C
Max Allowable Operating Temperature: 80°C

Immediate Actions on Temperature Exceeding 80°C:
1. Verify coolant inlet valve V-102 is fully open (100% stroke).
2. Inspect coolant supply temperature on pressure gauge PG-42 (should be < 25°C).
3. Check if the suction strainer S-101 is clogged. High differential pressure (>1.2 bar) indicates strainer blockage. Set bypass valve V-103 to open and clean S-101 immediately.
4. If temperature continues to rise above 85°C or discharge pressure drops below 2.0 bar, press E-STOP immediately to prevent impeller seizure.`,
    category: "Pumps",
    machineName: "Pump A",
    uploadDate: "2026-06-15",
    size: "1.2 KB"
  },
  {
    id: "doc-2",
    name: "Generator_3_Maintenance_Schedule.txt",
    content: `G-3-MAINT: Generator 3 Standard Maintenance & Inspection Schedule
Model: G-900 Heavy Diesel Generator
Primary Fuel: Low Sulfur Diesel

Regular Maintenance Intervals:
- Daily: Check engine oil levels, coolant levels, and structural vib-mounts.
- Every 250 operational hours: Inspect fuel filters, drain water separators, clean air intake filters.
- Every 1000 operational hours: Complete engine oil change, replace oil and fuel filters, inspect spark plug/glow plug state, and test stator winding resistance.

Critical Operating Precaution:
Stator winding insulation is highly sensitive to moisture. Stator temperature must be kept at least 5°C above dew point using the internal space heaters when G-3 is in standby mode. If relative humidity is >85%, do not start G-3 without performing a stator insulation megger test (>100 MΩ).`,
    category: "Generators",
    machineName: "Generator 3",
    uploadDate: "2026-06-20",
    size: "1.8 KB"
  },
  {
    id: "doc-3",
    name: "Boiler_B_Emergency_Shutdown_Procedure.txt",
    content: `SOP-709: Boiler B Emergency Shutdown and Venting Protocol
Model: SteamJet-10 Industrial Boiler

Critical Operational Thresholds:
- Maximum Safe Steam Pressure: 15.0 Bar
- High Temperature Cut-off: 210°C
- Low Water Level Limit: 15% (Minimum absolute)

Emergency Shutdown (ESD) Steps:
1. Trigger the Red Manual ESD Button on Console B-1.
2. Verify gas supply valve GV-05 automatically trips closed. If GV-05 fails to close, manually close gas shut-off valve GV-05-M.
3. Open steam venting purge valve P-301 to safely release excessive steam pressure to atmosphere.
4. Keep feedwater pumps active at 100% capacity until water level rises above 40% to protect tubes from thermal shock.
5. Wait at least 20 minutes for combustion chamber cooling before initiating any manual bypass override.`,
    category: "Boilers",
    machineName: "Boiler B",
    uploadDate: "2026-07-01",
    size: "1.4 KB"
  },
  {
    id: "doc-4",
    name: "SOP_Compressor_C_Lubrication.txt",
    content: `SOP-115: Compressor C Lubrication and Oil Maintenance
Model: Scroll-Z Heavy Duty Rotary Compressor
Lubricant Specification: Synthetic Fluid "Synthetic-68" Only

Maintenance Guidelines:
- Inspect the glass oil level indicator on the main housing daily.
- Keep the oil level between 60% and 80% mark of the sight glass.
- DO NOT over-fill. Over-lubrication can result in severe oil carryover, valve fouling, and hydraulic lock.
- If oil contamination (dark color, burnt smell, or presence of metal filings) is detected:
  1. Isolate and lock-out the electrical panel (LOTO).
  2. Drain oil from crankcase plug CP-11.
  3. Flush with Synthetic-68 priming fluid, then fill with fresh Synthetic-68 to 70%.
  4. Replace the oil separator filter element.`,
    category: "Compressors",
    machineName: "Compressor C",
    uploadDate: "2026-07-03",
    size: "1.5 KB"
  }
];

// Health endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", mode: process.env.GEMINI_API_KEY ? "AI Active" : "Simulation Mode" });
});

// GET Documents
app.get("/api/documents", (req, res) => {
  res.json(documents);
});

// POST Upload Document
app.post("/api/documents", (req, res) => {
  const { name, content, category, machineName } = req.body;
  
  if (!name || !content) {
    return res.status(400).json({ error: "Name and Content are required." });
  }

  const newDoc: Document = {
    id: "doc-" + Date.now(),
    name,
    content,
    category: category || "Pumps",
    machineName: machineName || "General Asset",
    uploadDate: new Date().toISOString().split("T")[0],
    size: (Buffer.byteLength(content, "utf8") / 1024).toFixed(1) + " KB"
  };

  documents.unshift(newDoc);
  res.json(newDoc);
});

// DELETE Document
app.delete("/api/documents/:id", (req, res) => {
  const { id } = req.params;
  const initialLength = documents.length;
  documents = documents.filter(d => d.id !== id);
  
  if (documents.length === initialLength) {
    return res.status(404).json({ error: "Document not found" });
  }
  res.json({ success: true, message: `Deleted document ${id}` });
});

// POST AI Chat Handler
app.post("/api/chat", async (req, res) => {
  const { message, history = [] } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Message is required." });
  }

  const ai = getGeminiClient();

  // Create system instruction listing existing knowledge documents
  const systemInstruction = `You are AssetGPT, an advanced AI-powered Industrial Knowledge Intelligence Platform.
You assist maintenance technicians, field engineers, and operations managers in diagnosing issues and retrieving SOP info.

Current Available Documents in Knowledge Base:
${documents.map(d => `[DOCUMENT] File: "${d.name}" | Asset: "${d.machineName}" | Class: "${d.category}"\n${d.content}`).join("\n\n")}

Instructions:
1. Provide precise, technical, and step-by-step diagnostic or operational procedures based on the documents.
2. If answering questions about specific equipment (like Pump A overheating, Generator 3 megger test, Boiler B emergency trip, or Compressor C lubrication), prioritize the exact numbers, thresholds, and steps outlined in their respective documents.
3. Reference the specific document name or SOP code (e.g. "SOP-042", "G-3-MAINT", "SOP-709", "SOP-115") where the answer was retrieved.
4. If the user asks about an issue not covered in our current files, use your industrial engineering knowledge to provide a high-quality response, but make sure to add a small note that this is general industry practice and not defined in the uploaded SOPs.
5. Emphasize industrial safety: recommend Lock-Out Tag-Out (LOTO), wearing appropriate PPE (face shields, high-temp gloves, safety glasses), and ensuring electrical/fluid isolation before touching any machine.
6. Keep your answers clear, scannable, using bold text, bullet points, and numbered lists where appropriate. Keep the tone professional and helpful.`;

  if (ai) {
    try {
      // Map history to Google GenAI contents format
      const contents: any[] = [];
      for (const msg of history) {
        contents.push({
          role: msg.role === "user" ? "user" : "model",
          parts: [{ text: msg.text }],
        });
      }
      contents.push({
        role: "user",
        parts: [{ text: message }],
      });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: contents,
        config: {
          systemInstruction: systemInstruction,
        },
      });

      return res.json({ text: response.text });
    } catch (err: any) {
      console.error("Gemini API Error:", err);
      // Fallback to simulation if api errors out
    }
  }

  // --- COMPREHENSIVE OFFLINE SIMULATED FALLBACK ---
  console.log("Using Simulation Engine for Q&A");
  const msgLower = message.toLowerCase();
  let reply = "";

  if (msgLower.includes("pump a") || msgLower.includes("pump_a") || (msgLower.includes("pump") && msgLower.includes("overheating"))) {
    reply = `### Diagnosis for Pump A (PX-200) Overheating

Based on **SOP-042: Pump A Overheating Troubleshooting Guide**, here are the immediate actions and checks required:

1. **Verify Coolant Inlet Valve (V-102)**:
   Ensure V-102 is fully open (**100% stroke**). If stuck, apply penetrant or engage manual handwheel override.
   
2. **Inspect Coolant Supply Temperature**:
   Check pressure gauge **PG-42**. The coolant supply must be **< 25°C** to prevent heat accumulation.

3. **Check Suction Strainer (S-101)**:
   Verify differential pressure. If pressure differential is **> 1.2 bar**, S-101 is clogged. 
   - Open bypass valve **V-103**.
   - Clean suction strainer **S-101** immediately.

4. **Emergency Stop (E-STOP)**:
   If the temperature rises past **85°C** or discharge pressure drops below **2.0 bar**, press the manual **E-STOP** immediately to avoid catastrophic rotor seizure.

⚠️ **Safety Warning:** Ensure **Lock-Out Tag-Out (LOTO)** is applied to the pump electrical feed before attempting strainer cleaning or handwheel override. Wear thermal protective gloves and safety glasses.`;
  } else if (msgLower.includes("generator 3") || msgLower.includes("generator_3") || (msgLower.includes("generator") && msgLower.includes("service"))) {
    reply = `### Generator 3 (G-900 Heavy Diesel) Maintenance Protocol

Based on **G-3-MAINT: Generator 3 Standard Maintenance Schedule**, here is the required service interval breakdown:

1. **Daily Operational Checks**:
   - Verify engine oil levels and coolant fill indicator.
   - Inspect structural vibration isolation mounts (vib-mounts).

2. **Every 250 Operational Hours**:
   - Inspect diesel fuel filters.
   - Drain water separators.
   - Clean air intake filtration mesh.

3. **Every 1000 Operational Hours**:
   - Complete engine oil change.
   - Replace oil filters and fuel filter cartridges.
   - Inspect spark plug/glow plug wear state.
   - Perform a **stator winding resistance test**.

⚡ **Moisture & Megger Alert**:
Stator winding insulation degrades in high moisture. If relative humidity exceeds **85%**, you **MUST NOT** start G-3 without performing a stator insulation megger test yielding **> 100 MΩ**. Keep internal space heaters activated when G-3 is in standby to maintain winding temperature at least 5°C above dew point.`;
  } else if (msgLower.includes("boiler b") || msgLower.includes("boiler_b") || msgLower.includes("boiler") || msgLower.includes("shutdown")) {
    reply = `### Emergency Shutdown Procedure for Boiler B (SteamJet-10)

According to **SOP-709: Boiler B Emergency Shutdown Protocol**, when safety thresholds are breached (Steam Pressure > 15.0 Bar, Temperature > 210°C, or Water level < 15%), execute these immediate shutdown actions:

1. **Trigger Manual ESD**:
   Press the **Red Manual Emergency Shutdown (ESD) Button** on Console B-1.
   
2. **Isolate Fuel Source**:
   Verify gas supply valve **GV-05** has automatically tripped closed. If not, immediately manually close the mechanical gas shut-off valve **GV-05-M**.

3. **Vent Steam Pressure**:
   Open steam venting purge valve **P-301** to discharge excess steam directly into the atmospheric vent riser.

4. **Feedwater Activation**:
   Keep feedwater injection pumps active at **100% capacity** until the Boiler B drum water level rises above **40%**. This avoids critical thermal shock cracking of the water tubes.

5. **Cooling Delay**:
   Wait a minimum of **20 minutes** for combustion chamber temperature levels to normalize before initiating any override or inspection.`;
  } else if (msgLower.includes("compressor c") || msgLower.includes("compressor_c") || msgLower.includes("lubrication") || msgLower.includes("sop")) {
    reply = `### Compressor C (Scroll-Z) Lubrication Standards

According to **SOP-115: Compressor C Lubrication and Oil Maintenance**, the oil must be maintained under strict conditions:

1. **Lubricant Specification**:
   Use **Synthetic Fluid "Synthetic-68" Only**. Never mix mineral oil with synthetic lubricants.

2. **Oil Level Monitoring**:
   Check the glass oil level indicator daily. Keep oil level strictly between the **60% and 80% marks**. 
   *Warning: Over-filling causes oil carryover, valve carbonization, and hydraulic compressor lock-up.*

3. **Oil Contamination Red Flags**:
   If the oil appears dark, smells burnt, or has microscopic copper/metal filings:
   - Perform **Lock-Out Tag-Out (LOTO)** on electrical feeds.
   - Drain old lubricant via the crankcase drain plug **CP-11**.
   - Flush the casing with Synthetic-68 priming wash.
   - Refill with fresh Synthetic-68 to **70% sight glass level**.
   - Replace the internal oil separator element before booting.`;
  } else if (msgLower.includes("checklist") || msgLower.includes("preventive")) {
    reply = `### Preventive Maintenance Checklist Summary

Based on active industrial SOPs in the Knowledge Base:

*   **Pumps (PX-200 / Pump A)**:
    *   [ ] Daily check of coolant supply temperature (<25°C)
    *   [ ] Verify suction strainer S-101 pressure differential (<1.2 bar)
    *   [ ] Inspect mechanical seal for coolant leaks
*   **Generators (G-900 / Generator 3)**:
    *   [ ] Daily check of oil levels, diesel water separators, and vib-mounts
    *   [ ] Every 250 hours: drain water, clean air filters
    *   [ ] Standby mode: verify internal space heaters are powered on to prevent winding condensation
*   **Compressors (Scroll-Z / Compressor C)**:
    *   [ ] Inspect oil sight-glass daily (must stay within 60% - 80% range)
    *   [ ] Check for synthetic oil carryover in downline air filters
*   **Boilers (SteamJet-10 / Boiler B)**:
    *   [ ] Daily verify automated high-pressure trip (15 Bar limit)
    *   [ ] Test emergency gas shut-off valve GV-05 trip circuit`;
  } else {
    // General technical engineering fallback response
    reply = `### Technical Analysis & Operational Guidance

Thank you for your inquiry. While this exact scenario isn't explicitly detailed in the currently active SOP files, here is a general industrial engineering recommendation:

1. **Safety Isolation**: Always ensure **Lock-Out Tag-Out (LOTO)** is applied. Mechanically isolate any associated piping, vent residual pressure, and allow thermal stabilization before physically touching the machine.
2. **Visual Inspection**: Look for signs of mechanical fatigue, friction discoloration (e.g., thermal blueing), shaft misalignment, or external leakage of seal fluids.
3. **Sensor Verification**: Check local analog dial thermometers or gauges against the SCADA telemetry to rule out sensor calibration drift.
4. **Lubrication audit**: Confirm oil levels, oil viscosity, and oil analysis benchmarks (water parts-per-million, metal wear particles, oxidation).

*Note: The advice above is based on standard industrial best practices. Please consult your plant's Chief Engineer or original OEM service manuals for detailed torque specs and diagnostic boundaries.*`;
  }

  res.json({ text: reply });
});

// POST AI Maintenance Report Generator
app.post("/api/generate-report", async (req, res) => {
  const { machineName, issue, priority } = req.body;

  if (!machineName || !issue) {
    return res.status(400).json({ error: "Machine Name and Issue description are required." });
  }

  const ai = getGeminiClient();

  const prompt = `You are a Lead Mechanical Engineer and Safety Officer.
Analyze the following maintenance incident and generate a professional, structured maintenance report:
- Machine/Asset Name: ${machineName}
- Reported Failure/Issue: ${issue}
- Priority Class: ${priority || "Medium"}

Generate a detailed, technical report and output it strictly in JSON. Use this JSON structure:
{
  "possibleCauses": ["detailed cause 1", "detailed cause 2"],
  "riskLevel": "Low" | "Medium" | "High" | "Critical",
  "recommendations": ["step 1", "step 2", "step 3"],
  "nextServiceDate": "timeframe description (e.g., Immediate, Within 24 Hours, or a specific date)"
}`;

  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              possibleCauses: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "List of 2-3 detailed plausible mechanical/electrical/physical causes."
              },
              riskLevel: {
                type: Type.STRING,
                description: "Risk evaluation: Low, Medium, High, or Critical."
              },
              recommendations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "List of actionable troubleshooting and maintenance steps, emphasizing LOTO/PPE safety."
              },
              nextServiceDate: {
                type: Type.STRING,
                description: "Suggested physical inspection timeline."
              }
            },
            required: ["possibleCauses", "riskLevel", "recommendations", "nextServiceDate"]
          }
        }
      });

      const data = JSON.parse(response.text.trim());
      return res.json(data);
    } catch (err: any) {
      console.error("Gemini JSON report error, failing back to simulation:", err);
    }
  }

  // --- COMPREHENSIVE SIMULATED REPORT FALLBACK ---
  console.log("Using Simulation Engine for Report");
  const mLower = machineName.toLowerCase();
  const iLower = issue.toLowerCase();

  let possibleCauses = [
    "Misalignment of coupling shafts causing excessive radial load and friction.",
    "Aged or degraded seal/lubricant unable to adequately dissipate frictional heat.",
    "Incipient bearing wear or raceway pitting resulting in thermal spikes."
  ];
  let riskLevel = "Medium";
  let recommendations = [
    "Execute Lock-Out Tag-Out (LOTO) protocol on the primary electrical power bus.",
    "Check oil level and look for thermal discoloration or metal particulates in sight-glass.",
    "Perform laser shaft alignment and check coupling elastomer insert wear.",
    "Wear safety shoes, protective gloves, and safety goggles during visual disassembly."
  ];
  let nextServiceDate = "July 10, 2026 (Within 72 Hours)";

  // Customize if priority is High/Critical
  if (priority === "High" || priority === "Critical" || iLower.includes("explode") || iLower.includes("fire") || iLower.includes("smoke") || iLower.includes("leak") || iLower.includes("overheating")) {
    riskLevel = priority === "Critical" ? "Critical" : "High";
    nextServiceDate = "Immediate (Within 12 Hours)";
  }

  if (mLower.includes("pump") || iLower.includes("pump")) {
    possibleCauses = [
      "Suction strainer S-101 is clogged, causing cavitation and cavitation-induced thermal spikes.",
      "Coolant bypass valve V-102 is partially closed, starving the impeller sleeve of lubricating flow.",
      "Degraded graphite gland packing or dynamic mechanical seal faces rubbing without fluid lubrication."
    ];
    recommendations = [
      "Verify coolant feed line V-102 is 100% open.",
      "Measure differential pressure across suction strainer S-101; isolate and wash if > 1.2 bar.",
      "Isolate pump electrically (LOTO) and manually rotate shaft to verify free rotation without binding.",
      "Utilize thermal gloves and safety face shield due to high temperature fluids risk."
    ];
  } else if (mLower.includes("generator") || iLower.includes("generator") || iLower.includes("engine")) {
    possibleCauses = [
      "Stator winding condensation buildup resulting in low dielectric insulation resistance.",
      "Clogged primary diesel fuel injector resulting in air-fuel mixture imbalance and heavy cylinder vibrations.",
      "Standby space heaters failed, allowing winding temperature to fall below dew-point."
    ];
    recommendations = [
      "Conduct a stator insulation resistance megger test prior to applying main load (must exceed 100 MΩ).",
      "Inspect fuel injector spray profile and replace fuel filter elements.",
      "Verify that the space heaters are receiving electrical power in standby state."
    ];
  } else if (mLower.includes("boiler") || iLower.includes("boiler") || iLower.includes("steam")) {
    possibleCauses = [
      "Feedwater level control loop malfunction leading to low water level and critical heating of riser tubes.",
      "Gas valve GV-05 fail-safe circuit drift preventing automated safety fuel-cut.",
      "Fouling and scale accumulation on safety relief valve seats, raising pressure hazard."
    ];
    recommendations = [
      "Perform a full emergency shutdown (ESD) manual test on Panel B-1.",
      "Isolate main gas supply valve GV-05-M immediately.",
      "Verify that water level sensors and level gauges are calibrated and clean of internal mineral scaling.",
      "Equip heavy thermal welding jacket and steam-rated facial shield before opening access hatch."
    ];
  }

  res.json({
    possibleCauses,
    riskLevel,
    recommendations,
    nextServiceDate
  });
});

// Serve frontend assets
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Setting up Vite Development Middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Serving static production assets from dist/...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "localhost", () => {
    console.log(`AssetGPT platform active. Server running on http://localhost:${PORT}`);
  });
}

startServer();
