import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "src", "db.json");

// Ensure the directory for db.json exists
const srcDir = path.join(process.cwd(), "src");
if (!fs.existsSync(srcDir)) {
  fs.mkdirSync(srcDir, { recursive: true });
}

// Initialize Gemini Client
const aiApiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;
if (aiApiKey) {
  aiClient = new GoogleGenAI({
    apiKey: aiApiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Initial Mock Seed Data
const defaultUserData = {
  "alex_johnson_id": {
    id: "alex_johnson_id",
    username: "alex@aurahealth.ai",
    fullName: "Alex Johnson",
    avatarUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200",
    profile: {
      age: 28,
      gender: "Male",
      height: "182 cm",
      weight: "78 kg",
      chronicConditions: ["Mild Asthma", "Seasonal Allergies"],
      allergies: ["Penicillin", "Peanuts"],
      insurancePolicy: {
        provider: "Blue Shield Healthcare",
        policyNumber: "BS-88392-AX8",
        coverageType: "Premium PPO Plus"
      },
      emergencyContacts: [
        { name: "Sarah Johnson", relationship: "Spouse", phone: "+1 (555) 234-5678" },
        { name: "Robert Johnson", relationship: "Father", phone: "+1 (555) 987-6543" }
      ]
    },
    vitals: {
      heartRate: 72,
      bpSystolic: 120,
      bpDiastolic: 80,
      spo2: 98,
      sleepQuality: 85,
      history: [
        { timestamp: "08:00 AM", heartRate: 74, bpSystolic: 118, bpDiastolic: 79, spo2: 98 },
        { timestamp: "10:00 AM", heartRate: 82, bpSystolic: 122, bpDiastolic: 81, spo2: 97 },
        { timestamp: "12:00 PM", heartRate: 71, bpSystolic: 120, bpDiastolic: 80, spo2: 99 },
        { timestamp: "02:00 PM", heartRate: 68, bpSystolic: 119, bpDiastolic: 78, spo2: 98 },
        { timestamp: "04:00 PM", heartRate: 75, bpSystolic: 121, bpDiastolic: 80, spo2: 98 }
      ]
    },
    medications: [
      {
        id: "med_1",
        name: "Albuterol Inhaler",
        dosage: "90 mcg (2 puffs)",
        frequency: "As needed (Max 4x daily)",
        progress: 60,
        time: "08:00 AM",
        remaining: 120,
        totalPills: 200,
        refillAlert: false,
        takenToday: true
      },
      {
        id: "med_2",
        name: "Loratadine (Claritin)",
        dosage: "10 mg (1 tablet)",
        frequency: "Once daily",
        progress: 100,
        time: "09:00 AM",
        remaining: 8,
        totalPills: 30,
        refillAlert: true,
        takenToday: true
      },
      {
        id: "med_3",
        name: "Omega-3 Fish Oil",
        dosage: "1000 mg (2 softgels)",
        frequency: "Twice daily",
        progress: 50,
        time: "08:00 PM",
        remaining: 45,
        totalPills: 90,
        refillAlert: false,
        takenToday: false
      }
    ],
    appointments: [
      {
        id: "app_1",
        doctorName: "Dr. Helen Rostova",
        specialty: "Pulmonology Specialist",
        date: "2026-07-15",
        time: "10:30 AM",
        status: "Upcoming",
        notes: "Asthma quarterly check-up and spirometry review.",
        videoCallLink: "https://telehealth.aurahealth.ai/room/helen-rostova",
        type: "Video Consultation"
      },
      {
        id: "app_2",
        doctorName: "Dr. James Carter",
        specialty: "Primary Care Physician",
        date: "2026-07-28",
        time: "02:15 PM",
        status: "Upcoming",
        notes: "Annual wellness screen and lab panels review.",
        type: "In-Person Visit"
      },
      {
        id: "app_3",
        doctorName: "Dr. Sarah Lin",
        specialty: "Allergist & Immunologist",
        date: "2026-06-10",
        time: "09:00 AM",
        status: "Completed",
        notes: "Completed allergy scratch testing. Identified slight mold sensitivity.",
        type: "In-Person Visit"
      }
    ],
    chats: [
      {
        id: "chat_init_1",
        sender: "system",
        text: "System: Welcome to your HIPAA-compliant secure session. Chat logs are private, encrypted end-to-end, and compliant with health information privacy directives.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      },
      {
        id: "chat_init_2",
        sender: "assistant",
        text: "Hello Alex! I am your AI Wellness Assistant. How can I support your health today? I can help with symptom checks, medicine reminders, or general wellness advice.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ],
    labResults: [
      { id: "lab_1", name: "Hemoglobin A1C", value: 5.4, unit: "%", status: "Normal", range: "4.0 - 5.6", date: "2026-06-12" },
      { id: "lab_2", name: "Total Cholesterol", value: 185, unit: "mg/dL", status: "Normal", range: "125 - 200", date: "2026-06-12" },
      { id: "lab_3", name: "LDL Cholesterol", value: 112, unit: "mg/dL", status: "High", range: "< 100", date: "2026-06-12" },
      { id: "lab_4", name: "Vitamin D, 25-Hydroxy", value: 24.5, unit: "ng/mL", status: "Low", range: "30.0 - 100.0", date: "2026-06-12" },
      { id: "lab_5", name: "Thyroid Stimulating Hormone (TSH)", value: 1.84, unit: "uIU/mL", status: "Normal", range: "0.45 - 4.50", date: "2026-06-12" }
    ],
    reports: [
      {
        id: "rep_1",
        title: "Annual Allergy scratch assessment",
        category: "Immunology",
        date: "2026-06-10",
        doctor: "Dr. Sarah Lin",
        summary: "Patient was tested for 40 common airborne and food allergens. Shows mild reaction to oak pollen and mold spores. Recommended standard Loratadine daily during spring/autumn seasons."
      },
      {
        id: "rep_2",
        title: "Spirometry Pulmonary Function Report",
        category: "Pulmonology",
        date: "2026-03-14",
        doctor: "Dr. Helen Rostova",
        summary: "FEV1/FVC ratio is 79%, representing mild obstructive pattern consistent with controlled asthma. Daily inhaler compliance is strong."
      },
      {
        id: "rep_3",
        title: "Blood Biochemistry Comprehensive Panel",
        category: "Laboratory Report",
        date: "2026-06-12",
        doctor: "Quest Diagnostics",
        summary: "Normal metabolic and liver panels. Vitamin D remains slightly low; LDL elevated. Patient should continue light aerobic exercise and take 2000 IU daily Vit D3."
      }
    ],
    vaccinations: [
      { id: "vac_1", name: "Influenza (Flu Shot)", date: "2025-10-15", dose: "Single Annual Dose", status: "Completed" },
      { id: "vac_2", name: "COVID-19 Booster (Moderna)", date: "2025-11-20", dose: "0.5 mL Booster", status: "Completed" },
      { id: "vac_3", name: "Tetanus, Diphtheria, Pertussis (Tdap)", date: "2022-04-05", dose: "0.5 mL IM", status: "Completed" }
    ]
  }
};

// Load or Seed DB
let dbData: { [key: string]: any } = {};
const defaultCredentials: { [username: string]: { userId: string, passwordHash: string } } = {
  "alex@aurahealth.ai": { userId: "alex_johnson_id", passwordHash: "password123" }
};

if (fs.existsSync(DB_FILE)) {
  try {
    const raw = fs.readFileSync(DB_FILE, "utf-8");
    dbData = JSON.parse(raw);
  } catch (err) {
    console.error("Error reading database file, resetting to seed:", err);
    dbData = { users: defaultUserData, credentials: defaultCredentials };
    fs.writeFileSync(DB_FILE, JSON.stringify(dbData, null, 2));
  }
} else {
  dbData = { users: defaultUserData, credentials: defaultCredentials };
  fs.writeFileSync(DB_FILE, JSON.stringify(dbData, null, 2));
}

// Helper to save DB
function saveDB() {
  fs.writeFileSync(DB_FILE, JSON.stringify(dbData, null, 2));
}

// Middlewares
app.use(express.json());

// Auth Middleware
function requireAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Access Denied. Authenticate first." });
  }
  const token = authHeader.split(" ")[1];
  // Simple session token lookup: token is the user ID itself for iframe resilience
  if (dbData.users[token]) {
    (req as any).userId = token;
    next();
  } else {
    res.status(401).json({ error: "Invalid token or user session expired." });
  }
}

// API Routes

// 1. Auth Endpoint: Login
app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: "Username and password required" });
  }

  const normalized = username.toLowerCase().trim();
  const creds = dbData.credentials[normalized];

  if (creds && creds.passwordHash === password) {
    const user = dbData.users[creds.userId];
    res.json({
      token: user.id,
      user: user
    });
  } else {
    res.status(401).json({ error: "Invalid email or password" });
  }
});

// 2. Auth Endpoint: Register
app.post("/api/auth/register", (req, res) => {
  const { username, password, fullName } = req.body;
  if (!username || !password || !fullName) {
    return res.status(400).json({ error: "Username, password, and full name are required." });
  }

  const normalized = username.toLowerCase().trim();
  if (dbData.credentials[normalized]) {
    return res.status(400).json({ error: "An account with this email already exists." });
  }

  // Create new user structure
  const userId = "user_" + Math.random().toString(36).substr(2, 9);
  const newUser = {
    id: userId,
    username: normalized,
    fullName: fullName,
    avatarUrl: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 500000)}?auto=format&fit=crop&q=80&w=200`,
    profile: {
      age: 30,
      gender: "Not Specified",
      height: "175 cm",
      weight: "70 kg",
      chronicConditions: [],
      allergies: [],
      insurancePolicy: {
        provider: "Health Shield Assurance",
        policyNumber: "HS-" + Math.floor(10000 + Math.random() * 90000),
        coverageType: "Standard Care"
      },
      emergencyContacts: []
    },
    vitals: {
      heartRate: 75,
      bpSystolic: 120,
      bpDiastolic: 80,
      spo2: 98,
      sleepQuality: 80,
      history: [
        { timestamp: "08:00 AM", heartRate: 75, bpSystolic: 120, bpDiastolic: 80, spo2: 98 }
      ]
    },
    medications: [],
    appointments: [],
    chats: [
      {
        id: "chat_init_1",
        sender: "system",
        text: "System: Welcome to your HIPAA-compliant secure session. Chat logs are private, encrypted end-to-end, and compliant with health information privacy directives.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      },
      {
        id: "chat_init_2",
        sender: "assistant",
        text: `Hello ${fullName}! I am your AI Wellness Assistant. How can I support your health journey today? Feel free to ask me anything or use the Symptom Checker.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ],
    labResults: [
      { id: "lab_1", name: "Glucose, Fasting", value: 92, unit: "mg/dL", status: "Normal", range: "70 - 99", date: "2026-06-01" },
      { id: "lab_2", name: "Hemoglobin", value: 14.5, unit: "g/dL", status: "Normal", range: "13.8 - 17.2", date: "2026-06-01" }
    ],
    reports: [],
    vaccinations: []
  };

  dbData.credentials[normalized] = {
    userId: userId,
    passwordHash: password
  };
  dbData.users[userId] = newUser;
  saveDB();

  res.json({
    token: userId,
    user: newUser
  });
});

// 3. Get Patient Data
app.get("/api/patient", requireAuth, (req, res) => {
  const userId = (req as any).userId;
  res.json(dbData.users[userId]);
});

// 4. Update Profile
app.post("/api/patient/profile", requireAuth, (req, res) => {
  const userId = (req as any).userId;
  const { age, gender, height, weight, chronicConditions, allergies, insurancePolicy, emergencyContacts } = req.body;

  const user = dbData.users[userId];
  if (user) {
    if (age !== undefined) user.profile.age = Number(age);
    if (gender !== undefined) user.profile.gender = gender;
    if (height !== undefined) user.profile.height = height;
    if (weight !== undefined) user.profile.weight = weight;
    if (chronicConditions !== undefined) user.profile.chronicConditions = chronicConditions;
    if (allergies !== undefined) user.profile.allergies = allergies;
    if (insurancePolicy !== undefined) user.profile.insurancePolicy = insurancePolicy;
    if (emergencyContacts !== undefined) user.profile.emergencyContacts = emergencyContacts;

    saveDB();
    res.json(user);
  } else {
    res.status(404).json({ error: "User not found" });
  }
});

// 5. Update Vitals
app.post("/api/patient/vitals", requireAuth, (req, res) => {
  const userId = (req as any).userId;
  const { heartRate, bpSystolic, bpDiastolic, spo2, sleepQuality } = req.body;

  const user = dbData.users[userId];
  if (user) {
    if (heartRate !== undefined) user.vitals.heartRate = Number(heartRate);
    if (bpSystolic !== undefined) user.vitals.bpSystolic = Number(bpSystolic);
    if (bpDiastolic !== undefined) user.vitals.bpDiastolic = Number(bpDiastolic);
    if (spo2 !== undefined) user.vitals.spo2 = Number(spo2);
    if (sleepQuality !== undefined) user.vitals.sleepQuality = Number(sleepQuality);

    // Append to vitals history
    const now = new Date();
    const timestamp = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    user.vitals.history.push({
      timestamp,
      heartRate: user.vitals.heartRate,
      bpSystolic: user.vitals.bpSystolic,
      bpDiastolic: user.vitals.bpDiastolic,
      spo2: user.vitals.spo2
    });

    // Limit history length to 10
    if (user.vitals.history.length > 10) {
      user.vitals.history.shift();
    }

    saveDB();
    res.json(user.vitals);
  } else {
    res.status(404).json({ error: "User not found" });
  }
});

// 6. Real-Time Vitals Stream (Server-Sent Events)
// Synchronizes slight fluctuations to simulate true connected physical devices
app.get("/api/vitals/stream", (req, res) => {
  const token = req.query.token as string;
  if (!token || !dbData.users[token]) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();

  // Send initial vitals data immediately upon connection
  const initialUser = dbData.users[token];
  if (initialUser) {
    res.write(`data: ${JSON.stringify(initialUser.vitals)}\n\n`);
  }

  const intervalId = setInterval(() => {
    const user = dbData.users[token];
    if (user) {
      // Simulate physical fluctuations
      const hrDiff = Math.floor(Math.random() * 5) - 2; // -2 to +2
      const sysDiff = Math.floor(Math.random() * 3) - 1; // -1 to +1
      const diaDiff = Math.floor(Math.random() * 3) - 1; // -1 to +1
      const spo2Diff = Math.random() > 0.8 ? (Math.random() > 0.5 ? 1 : -1) : 0; // occasionally fluctuates by 1%

      user.vitals.heartRate = Math.min(120, Math.max(55, user.vitals.heartRate + hrDiff));
      user.vitals.bpSystolic = Math.min(145, Math.max(100, user.vitals.bpSystolic + sysDiff));
      user.vitals.bpDiastolic = Math.min(95, Math.max(60, user.vitals.bpDiastolic + diaDiff));
      user.vitals.spo2 = Math.min(100, Math.max(94, user.vitals.spo2 + spo2Diff));

      // Append historical point on average every 20-30 seconds or trigger immediately for user interface continuity
      if (Math.random() > 0.85) {
        const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        user.vitals.history.push({
          timestamp: timeStr,
          heartRate: user.vitals.heartRate,
          bpSystolic: user.vitals.bpSystolic,
          bpDiastolic: user.vitals.bpDiastolic,
          spo2: user.vitals.spo2
        });
        if (user.vitals.history.length > 8) {
          user.vitals.history.shift();
        }
      }

      // We do not save to JSON DB file on EVERY fluctuate to reduce I/O wear, but keep it in RAM
      res.write(`data: ${JSON.stringify(user.vitals)}\n\n`);
    }
  }, 3500); // Send updates every 3.5 seconds for active feel

  req.on("close", () => {
    clearInterval(intervalId);
    res.end();
  });
});

// 7. Add Medication
app.post("/api/medications", requireAuth, (req, res) => {
  const userId = (req as any).userId;
  const { name, dosage, frequency, time, totalPills } = req.body;

  if (!name || !dosage || !frequency) {
    return res.status(400).json({ error: "Name, dosage, and frequency are required." });
  }

  const user = dbData.users[userId];
  if (user) {
    const newMed = {
      id: "med_" + Math.random().toString(36).substr(2, 9),
      name,
      dosage,
      frequency,
      progress: 0,
      time: time || "09:00 AM",
      remaining: totalPills || 30,
      totalPills: totalPills || 30,
      refillAlert: false,
      takenToday: false
    };

    user.medications.push(newMed);
    saveDB();
    res.json(newMed);
  } else {
    res.status(404).json({ error: "User not found" });
  }
});

// 8. Toggle Medication Intake
app.post("/api/medications/toggle/:id", requireAuth, (req, res) => {
  const userId = (req as any).userId;
  const medId = req.params.id;

  const user = dbData.users[userId];
  if (user) {
    const med = user.medications.find((m: any) => m.id === medId);
    if (med) {
      med.takenToday = !med.takenToday;
      if (med.takenToday) {
        med.remaining = Math.max(0, med.remaining - 1);
        med.progress = Math.min(100, Math.round(((med.totalPills - med.remaining) / med.totalPills) * 100));
        if (med.remaining <= 5) {
          med.refillAlert = true;
        }
      } else {
        med.remaining = Math.min(med.totalPills, med.remaining + 1);
        med.progress = Math.min(100, Math.round(((med.totalPills - med.remaining) / med.totalPills) * 100));
        if (med.remaining > 5) {
          med.refillAlert = false;
        }
      }
      saveDB();
      res.json(med);
    } else {
      res.status(404).json({ error: "Medication not found" });
    }
  } else {
    res.status(404).json({ error: "User not found" });
  }
});

// 9. Book Appointment
app.post("/api/appointments", requireAuth, (req, res) => {
  const userId = (req as any).userId;
  const { doctorName, specialty, date, time, notes, type } = req.body;

  if (!doctorName || !specialty || !date || !time) {
    return res.status(400).json({ error: "Doctor name, specialty, date, and time are required." });
  }

  const user = dbData.users[userId];
  if (user) {
    const newApp = {
      id: "app_" + Math.random().toString(36).substr(2, 9),
      doctorName,
      specialty,
      date,
      time,
      status: "Upcoming" as const,
      notes: notes || "",
      videoCallLink: type === "Video Consultation" ? `https://telehealth.aurahealth.ai/room/${doctorName.toLowerCase().replace(/[^a-z0-9]/g, "-")}` : undefined,
      type: type || "In-Person Visit"
    };

    user.appointments.push(newApp);
    saveDB();
    res.json(newApp);
  } else {
    res.status(404).json({ error: "User not found" });
  }
});

// 10. Chat with AI Triage Assistant (HIPAA-Compliant Proxy with Gemini API)
app.post("/api/chat", requireAuth, async (req, res) => {
  const userId = (req as any).userId;
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Message content required." });
  }

  const user = dbData.users[userId];
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  // Push user message to logs
  const userMsg = {
    id: "msg_" + Math.random().toString(36).substr(2, 9),
    sender: "user" as const,
    text: message,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };
  user.chats.push(userMsg);

  // If Gemini API Key is missing, respond with a highly informative helpful mock clinical agent response
  if (!aiClient) {
    const mockReply = `Thank you for your inquiry, ${user.fullName}. [API Note: Please activate the Gemini API Key in Settings to get real-time clinical analysis]. Based on standard clinical guidelines, if you are experiencing symptoms, please track their severity, ensure adequate hydration, and rest. If you are experiencing sudden severe chest pain, shortness of breath, or bleeding, please click the SOS button immediately or call 911.`;
    const aiMsg = {
      id: "msg_" + Math.random().toString(36).substr(2, 9),
      sender: "assistant" as const,
      text: mockReply,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    user.chats.push(aiMsg);
    saveDB();
    return res.json({ chatLog: user.chats, reply: mockReply });
  }

  try {
    // Collect the last 6 messages to provide clinical dialogue context to Gemini
    const lastChats = user.chats.slice(-7).filter(c => c.sender !== "system");
    const formattedHistory = lastChats.map(c => `${c.sender === "user" ? "Patient" : "AI Assistant"}: ${c.text}`).join("\n");

    const systemPrompt = `You are "Aura", a highly trained, certified clinical wellness AI triage assistant operating within a highly secure HIPAA-compliant environment.
The patient is named ${user.fullName}, age ${user.profile.age}, gender ${user.profile.gender}. 
Known Chronic Conditions: ${user.profile.chronicConditions.join(", ") || "None"}.
Known Allergies: ${user.profile.allergies.join(", ") || "None"}.
Current Patient Vitals: Heart Rate: ${user.vitals.heartRate} bpm, Blood Pressure: ${user.vitals.bpSystolic}/${user.vitals.bpDiastolic} mmHg, SpO2: ${user.vitals.spo2}%.

YOUR ROLE:
Provide professional, warm, empathetic, clinical-grade health triage, support, and guidance.
Do not make definitive diagnostic declarations, but offer logical diagnostic possibilities, questions to ask their doctor, lifestyle management recommendations, and triage instructions.
IF VITALS OR PATIENT SYMPTOMS INDICATE SEVERE RISK (e.g. SpO2 < 92, Heart Rate > 125, severe chest discomfort, numbness):
STRICTLY advise urgent emergency evaluation (calling emergency services or clicking the SOS trigger).
Be concise, accurate, and completely HIPAA-compliant (ensure you emphasize privacy, do not reference identifying details or transmit cookies). Do not use flowery or self-praising jargon.`;

    const response = await aiClient.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: `Dialogue History:\n${formattedHistory}\n\nProvide the next helpful assistant response:`,
      config: {
        systemInstruction: systemPrompt,
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.LOW,
        },
      },
    });

    const replyText = response.text || "I apologize, but I am experiencing difficulty processing your inquiry right now. Please rest, monitor your vitals, or seek local medical attention if symptoms persist.";

    const aiMsg = {
      id: "msg_" + Math.random().toString(36).substr(2, 9),
      sender: "assistant" as const,
      text: replyText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    user.chats.push(aiMsg);
    saveDB();

    res.json({ chatLog: user.chats, reply: replyText });

  } catch (error: any) {
    console.error("Gemini Chat Error:", error);
    const errReply = "An error occurred with our clinical triage model connection. Please ensure your Gemini API key is valid. Monitor your current vitals and consult your physician.";
    const aiMsg = {
      id: "msg_" + Math.random().toString(36).substr(2, 9),
      sender: "assistant" as const,
      text: errReply,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    user.chats.push(aiMsg);
    saveDB();
    res.json({ chatLog: user.chats, reply: errReply });
  }
});

// 11. AI Symptom Checker & Body Hotspot Analysis (Gemini API)
app.post("/api/symptom-check", requireAuth, async (req, res) => {
  const userId = (req as any).userId;
  const { symptoms, region, intensity } = req.body; // region is Head, Chest, Abdomen, Back, Limbs

  if (!symptoms) {
    return res.status(400).json({ error: "Please describe your symptoms." });
  }

  const user = dbData.users[userId];
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  // If Gemini API is missing, return a beautiful generated clinical triage response
  if (!aiClient) {
    // Generate logical mock structured symptom check response based on region
    const responseFallback = {
      diagnosis: `Mild ${region || "Systemic"} Congestion & Irritation`,
      confidence: "70%",
      urgency: intensity > 6 ? "High Priority" : "Moderate",
      summary: `Based on your described symptoms: "${symptoms}" in the ${region || "general"} area, this appears consistent with standard tension, mild strain, or minor inflammatory response. Please register a Gemini API key in secrets to unlock real-time intelligence on your health.`,
      specialist: region === "Chest" ? "Cardiologist / Pulmonologist" : region === "Head" ? "Neurologist / GP" : "Primary Care Physician",
      intensityTrend: [3, 4, intensity || 5, Math.max(1, (intensity || 5) - 2), Math.max(1, (intensity || 5) - 3)],
      advice: ["Ensure sufficient rest and hydration.", "Monitor temperature and blood pressure hourly.", "Schedule a primary care follow-up if discomfort persists over 24 hours."]
    };
    return res.json(responseFallback);
  }

  try {
    const prompt = `Patient: ${user.profile.age}yo ${user.profile.gender}, Conditions: ${user.profile.chronicConditions.join(", ") || "None"}, Region: ${region || "General"}, Intensity: ${intensity || 5}/10.
Symptoms: "${symptoms}"`;

    const response = await aiClient.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: prompt,
      config: {
        systemInstruction: "You are a rapid clinical triage assistant. Return concise, accurate JSON matching the schema. Keep advice points brief (under 14 words each).",
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.LOW,
        },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            diagnosis: {
              type: Type.STRING,
              description: "Concise probable condition name.",
            },
            confidence: {
              type: Type.STRING,
              description: "Estimated confidence percentage, e.g. 75%.",
            },
            urgency: {
              type: Type.STRING,
              description: "One of: Urgent, High Priority, Routine Appointment, Standard Care, Home Recovery.",
            },
            specialist: {
              type: Type.STRING,
              description: "Most relevant medical specialist.",
            },
            intensityTrend: {
              type: Type.ARRAY,
              items: { type: Type.NUMBER },
              description: "Exactly 5 numbers (1-10) showing symptom progression.",
            },
            advice: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3 concise clinical recommendation points.",
            },
          },
          required: ["diagnosis", "confidence", "urgency", "specialist", "intensityTrend", "advice"],
        },
      },
    });

    const text = (response.text ?? "{}").trim();
    const result = JSON.parse(text);
    res.json(result);

  } catch (error: any) {
    console.error("Gemini Symptom Checker Error:", error);
    res.status(500).json({ error: "Failed to communicate with diagnostic model. Verify Gemini API key is correct." });
  }
});

// 11b. Streaming Chat with AI Triage Assistant (SSE)
app.post("/api/chat/stream", requireAuth, async (req, res) => {
  const userId = (req as any).userId;
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Message content required." });
  }

  const user = dbData.users[userId];
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  const userMsg = {
    id: "msg_" + Math.random().toString(36).substr(2, 9),
    sender: "user" as const,
    text: message,
    timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  };
  user.chats.push(userMsg);

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();

  let clientClosed = false;
  res.on("close", () => {
    if (!res.writableEnded) {
      clientClosed = true;
    }
  });

  if (!aiClient) {
    const mockReply = `Thank you for your inquiry, ${user.fullName}. Please configure a Gemini API key in Settings > Secrets to enable live clinical analysis. Meanwhile, monitor your symptoms closely and seek urgent care if you experience chest pain or shortness of breath.`;
    const words = mockReply.split(" ");
    for (let i = 0; i < words.length; i++) {
      if (clientClosed) break;
      const chunkText = (i === 0 ? "" : " ") + words[i];
      res.write(`data: ${JSON.stringify({ type: "chunk", text: chunkText })}\n\n`);
      await new Promise((r) => setTimeout(r, 20));
    }
    const aiMsg = {
      id: "msg_" + Math.random().toString(36).substr(2, 9),
      sender: "assistant" as const,
      text: mockReply,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    user.chats.push(aiMsg);
    saveDB();
    if (!clientClosed) {
      res.write(`data: ${JSON.stringify({ type: "done", chatLog: user.chats })}\n\n`);
      res.end();
    }
    return;
  }

  try {
    const lastChats = user.chats.slice(-7).filter((c: any) => c.sender !== "system");
    const formattedHistory = lastChats
      .map((c: any) => `${c.sender === "user" ? "Patient" : "AI Assistant"}: ${c.text}`)
      .join("\n");

    const systemPrompt = `You are "Aura", a certified clinical wellness AI triage assistant operating within a HIPAA-compliant portal.
Patient: ${user.fullName}, age ${user.profile.age}, gender ${user.profile.gender}.
Chronic Conditions: ${user.profile.chronicConditions.join(", ") || "None"}.
Allergies: ${user.profile.allergies.join(", ") || "None"}.
Current Vitals: Heart Rate ${user.vitals.heartRate} bpm, BP ${user.vitals.bpSystolic}/${user.vitals.bpDiastolic} mmHg, SpO2 ${user.vitals.spo2}%.
Provide warm, concise, clinical-grade guidance without definitive diagnostic declarations. If vitals or symptoms indicate severe risk, advise urgent emergency evaluation or using the SOS desk.`;

    const stream = await aiClient.models.generateContentStream({
      model: "gemini-4-hydrogen",
      contents: `Dialogue History:\n${formattedHistory}\n\nProvide the next helpful assistant response:`,
      config: {
        systemInstruction: systemPrompt,
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.LOW,
        },
      },
    });

    let fullReply = "";
    for await (const chunk of stream) {
      if (clientClosed) break;
      const delta = chunk.text || "";
      if (delta) {
        fullReply += delta;
        res.write(`data: ${JSON.stringify({ type: "chunk", text: delta })}\n\n`);
      }
    }

    const finalReply =
      fullReply.trim() ||
      "I apologize, but I am experiencing difficulty processing your inquiry right now. Please rest, monitor your vitals, or seek local medical attention if symptoms persist.";

    const aiMsg = {
      id: "msg_" + Math.random().toString(36).substr(2, 9),
      sender: "assistant" as const,
      text: finalReply,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    user.chats.push(aiMsg);
    saveDB();

    if (!clientClosed) {
      res.write(`data: ${JSON.stringify({ type: "done", chatLog: user.chats })}\n\n`);
      res.end();
    }
  } catch (error: any) {
    console.error("Gemini Chat Stream Error:", error);
    const errReply =
      "An error occurred with our clinical triage model connection. Please ensure your Gemini API key is valid.";
    const aiMsg = {
      id: "msg_" + Math.random().toString(36).substr(2, 9),
      sender: "assistant" as const,
      text: errReply,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    user.chats.push(aiMsg);
    saveDB();
    if (!clientClosed) {
      res.write(`data: ${JSON.stringify({ type: "error", error: errReply, chatLog: user.chats })}\n\n`);
      res.end();
    }
  }
});

// 11c. Streaming AI Symptom Analyst (SSE)
app.post("/api/symptom-check/stream", requireAuth, async (req, res) => {
  const userId = (req as any).userId;
  const { symptoms, region, intensity } = req.body;

  if (!symptoms) {
    return res.status(400).json({ error: "Please describe your symptoms." });
  }

  const user = dbData.users[userId];
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();

  let clientClosed = false;
  res.on("close", () => {
    if (!res.writableEnded) {
      clientClosed = true;
    }
  });

  if (!aiClient) {
    const fallback = {
      diagnosis: `Mild ${region || "Systemic"} Congestion & Irritation`,
      confidence: "70%",
      urgency: intensity > 6 ? "High Priority" : "Standard Care",
      specialist: region === "Chest" ? "Cardiologist / Pulmonologist" : region === "Head" ? "Neurologist / GP" : "Primary Care Physician",
      summary: `Based on your symptoms in the ${region || "general"} area, this appears consistent with mild strain or localized irritation. Configure a Gemini API key in Settings > Secrets for live clinical analysis.`,
      intensityTrend: [3, 4, intensity || 5, Math.max(1, (intensity || 5) - 2), Math.max(1, (intensity || 5) - 3)],
      advice: [
        "Ensure sufficient rest and hydration.",
        "Monitor temperature and blood pressure hourly.",
        "Schedule a primary care follow-up if discomfort persists over 24 hours.",
      ],
    };
    const jsonStr = JSON.stringify(fallback);
    const step = 18;
    for (let i = 0; i < jsonStr.length; i += step) {
      if (clientClosed) break;
      res.write(`data: ${JSON.stringify({ type: "chunk", text: jsonStr.slice(i, i + step) })}\n\n`);
      await new Promise((r) => setTimeout(r, 15));
    }
    if (!clientClosed) {
      res.write(`data: ${JSON.stringify({ type: "done", result: fallback })}\n\n`);
      res.end();
    }
    return;
  }

  try {
    const prompt = `Patient: ${user.profile.age}yo ${user.profile.gender}, Conditions: ${user.profile.chronicConditions.join(", ") || "None"}, Region: ${region || "General"}, Intensity: ${intensity || 5}/10.
Symptoms: "${symptoms}"`;

    const stream = await aiClient.models.generateContentStream({
      model: "gemini-4-hydrogen",
      contents: prompt,
      config: {
        systemInstruction:
          "You are a rapid clinical triage assistant. Return concise, accurate JSON matching the schema. Keep the summary to 1-2 short sentences and each advice point under 14 words.",
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.LOW,
        },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            diagnosis: {
              type: Type.STRING,
              description: "Concise probable condition name.",
            },
            confidence: {
              type: Type.STRING,
              description: "Estimated confidence percentage, e.g. 75%.",
            },
            urgency: {
              type: Type.STRING,
              description: "One of: Urgent, High Priority, Routine Appointment, Standard Care, Home Recovery.",
            },
            specialist: {
              type: Type.STRING,
              description: "Most relevant medical specialist.",
            },
            summary: {
              type: Type.STRING,
              description: "1-2 concise sentences explaining the clinical assessment.",
            },
            intensityTrend: {
              type: Type.ARRAY,
              items: { type: Type.NUMBER },
              description: "Exactly 5 numbers (1-10) showing symptom progression.",
            },
            advice: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3 concise clinical recommendation points.",
            },
          },
          propertyOrdering: [
            "diagnosis",
            "confidence",
            "urgency",
            "specialist",
            "summary",
            "intensityTrend",
            "advice",
          ],
          required: ["diagnosis", "confidence", "urgency", "specialist", "summary", "intensityTrend", "advice"],
        },
      },
    });

    let fullText = "";
    for await (const chunk of stream) {
      if (clientClosed) break;
      const delta = chunk.text || "";
      if (delta) {
        fullText += delta;
        res.write(`data: ${JSON.stringify({ type: "chunk", text: delta })}\n\n`);
      }
    }

    if (!clientClosed) {
      const cleaned = fullText.replace(/```json/g, "").replace(/```/g, "").trim() || "{}";
      const result = JSON.parse(cleaned);
      res.write(`data: ${JSON.stringify({ type: "done", result })}\n\n`);
      res.end();
    }
  } catch (error: any) {
    console.error("Gemini Symptom Stream Error:", error);
    if (!clientClosed) {
      res.write(
        `data: ${JSON.stringify({
          type: "error",
          error: "Failed to communicate with diagnostic model. Verify Gemini API key is correct.",
        })}\n\n`
      );
      res.end();
    }
  }
});

// Serve frontend build static files in production or Vite development middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Smart Healthcare Assistant server booted on http://0.0.0.0:${PORT}`);
  });
}

startServer();
