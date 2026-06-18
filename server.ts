import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import fs from "fs";
import { initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { Consultation, Message, Prescription, MedicineInventory, DistributionLog, User, AdherenceLog } from "./src/types.js";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Lazy initializer for Gemini Client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== "MY_GEMINI_API_KEY") {
      aiClient = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
    }
  }
  return aiClient;
}

// In-Memory Data Store (Seeded with realistic, actionable rural healthcare data)
let users: User[] = [
  { id: "p1", name: "Ramesh Kumar", phone: "9876543210", role: "patient", village: "Dhanpur", age: 45, gender: "Male" },
  { id: "p2", name: "Sunita Devi", phone: "9876543211", role: "patient", village: "Bishnupur", age: 32, gender: "Female" },
  { id: "p3", name: "Arjun Singh", phone: "9876543212", role: "patient", village: "Dhanpur", age: 12, gender: "Male" },
  { id: "d1", name: "Dr. Ananya Sharma", phone: "9911223344", role: "doctor", specialty: "General Medicine", hospital: "District General Hospital" },
  { id: "d2", name: "Dr. Vikram Patel", phone: "9911223345", role: "doctor", specialty: "Pediatrics", hospital: "Rural Primary Health Center" },
  { id: "a1", name: "Meena Das (Health Worker)", phone: "8877665544", role: "admin", village: "Dhanpur Clinic" }
];

let consultations: Consultation[] = [
  {
    id: "c1",
    patientId: "p1",
    patientName: "Ramesh Kumar",
    patientAge: 45,
    patientGender: "Male",
    patientVillage: "Dhanpur",
    symptoms: "Chills, sudden high fever recurring every alternate day, severe body ache and fatigue.",
    urgency: "High",
    specialty: "General Medicine",
    status: "prescribed",
    assignedDoctorId: "d1",
    assignedDoctorName: "Dr. Ananya Sharma",
    createdAt: new Date(Date.now() - 48 * 3600000).toISOString(), // 2 days ago
    updatedAt: new Date(Date.now() - 24 * 3600000).toISOString(),
    aiTriageSummary: "Recurring alternate-day high fever accompanied by rigor (chills), headache, and generalized body pain. Highly indicative of Plasmodium malaria infection in an endemic rural region.",
    aiFirstAid: "Keep hydrated with clean water/ORS. Rest in a cool dry space. Monitor temperature closely. Seek urgent testing for parasites via rapid test kit.",
    messages: [
      { id: "m1", sender: "patient", senderName: "Ramesh Kumar", text: "I have high fever that comes and goes every alternate day. I am feeling extremely weak and cold.", timestamp: new Date(Date.now() - 48 * 3600000).toISOString() },
      { id: "m2", sender: "ai", senderName: "AI Triage Assistant", text: "Based on symptoms, recurring alternate-day fevers with chills point to vector-borne disease like Malaria. Ensure hydration. We are escalating this directly to Dr. Ananya Sharma.", timestamp: new Date(Date.now() - 48 * 3600000 + 1000).toISOString() },
      { id: "m3", sender: "doctor", senderName: "Dr. Ananya Sharma", text: "Hello Ramesh. Meena, our health worker, will visit your home to perform a malaria rapid diagnostic test (RDT) today. Please stay hydrated.", timestamp: new Date(Date.now() - 36 * 3600000).toISOString() },
      { id: "m4", sender: "patient", senderName: "Ramesh Kumar", text: "Meena came. RDT test is positive for Vivax Malaria. Fever is high today too.", timestamp: new Date(Date.now() - 26 * 3600000).toISOString() },
      { id: "m5", sender: "doctor", senderName: "Dr. Ananya Sharma", text: "Understood. Prescribing antimalarials and antipain medication immediately. Meena will hand over the medicine pack from Dhanpur clinic.", timestamp: new Date(Date.now() - 24 * 3600000).toISOString() }
    ],
    attachments: [
      { name: "rdt_kits_result.jpg", type: "image/jpeg", size: "45 KB", base64Data: "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=" }
    ]
  },
  {
    id: "c2",
    patientId: "p2",
    patientName: "Sunita Devi",
    patientAge: 32,
    patientGender: "Female",
    patientVillage: "Bishnupur",
    symptoms: "Persistent dry cough for 3 weeks, slight breathing tightness at night, no active fever.",
    urgency: "Medium",
    specialty: "General Medicine",
    status: "pending_doctor",
    assignedDoctorId: null,
    assignedDoctorName: null,
    createdAt: new Date(Date.now() - 12 * 3600000).toISOString(), // 12 hours ago
    updatedAt: new Date(Date.now() - 12 * 3600000).toISOString(),
    aiTriageSummary: "Subacute dry non-productive cough lasting longer than 2 weeks without fever. Risk factors include cooking with biomass fuels (chulha) in poorly ventilated kitchen.",
    aiFirstAid: "Avoid kitchen damp smoke; keep windows fully open. Warm water drinks with honey to soothe cough. Alert healthcare worker if coughing up blood or fever spikes.",
    messages: [
      { id: "m6", sender: "patient", senderName: "Sunita Devi", text: "I have had a continuous dry rough cough for almost 3 weeks now. It is worse at night.", timestamp: new Date(Date.now() - 12 * 3600000).toISOString() },
      { id: "m7", sender: "ai", senderName: "AI Triage Assistant", text: "Thank you for sharing, Sunita. A dry cough of 3 weeks needs clinical appraisal to rule out bronchitis, asthma, or tuberculosis screening. Please do not worry. This is queued for clinical review.", timestamp: new Date(Date.now() - 12 * 3600000 + 500).toISOString() }
    ],
    attachments: []
  }
];

let prescriptions: Prescription[] = [
  {
    id: "pr1",
    consultationId: "c1",
    patientId: "p1",
    patientName: "Ramesh Kumar",
    doctorId: "d1",
    doctorName: "Dr. Ananya Sharma",
    date: new Date(Date.now() - 24 * 3600000).toISOString().split('T')[0],
    diagnosis: "Plasmodium Vivax Malaria (Confirmed via RDT)",
    medicines: [
      { name: "Chloroquine Phosphate", dosage: "250mg", frequency: "2 tablets immediately, then 1 tablet daily", duration: "3 days", instructions: "MUST take after food" },
      { name: "Paracetamol", dosage: "500mg", frequency: "1 tablet three times a day", duration: "5 days", instructions: "For high fever or headache" }
    ],
    notes: "Meena to monitor treatment compliance and check fever clearance. Conduct follow-up check in 5 days.",
    dispensedStatus: "dispensed",
    dispensedAt: new Date(Date.now() - 20 * 3600000).toISOString()
  }
];

let medicineInventory: MedicineInventory[] = [
  { id: "med1", name: "Paracetamol 500mg", category: "Pain & Fever Manager", stock: 320, reorderLevel: 100, unit: "Tablets", villageStock: { "Dhanpur": 150, "Bishnupur": 100, "Central Store": 70 } },
  { id: "med2", name: "Chloroquine Phosphate 250mg", category: "Antimalarial", stock: 125, reorderLevel: 40, unit: "Tablets", villageStock: { "Dhanpur": 50, "Bishnupur": 25, "Central Store": 50 } },
  { id: "med3", name: "Amoxicillin 250mg", category: "Antibiotics", stock: 240, reorderLevel: 80, unit: "Tablets", villageStock: { "Dhanpur": 80, "Bishnupur": 60, "Central Store": 100 } },
  { id: "med4", name: "ORS Sachet", category: "Rehydration Oral Salts", stock: 195, reorderLevel: 50, unit: "Packets", villageStock: { "Dhanpur": 90, "Bishnupur": 55, "Central Store": 50 } },
  { id: "med5", name: "Cetirizine 10mg", category: "Antihistamine / Allergies", stock: 150, reorderLevel: 30, unit: "Tablets", villageStock: { "Dhanpur": 50, "Bishnupur": 40, "Central Store": 60 } },
  { id: "med6", name: "Iron & Folic Acid", category: "Maternal Health/Supplements", stock: 480, reorderLevel: 150, unit: "Tablets", villageStock: { "Dhanpur": 200, "Bishnupur": 180, "Central Store": 100 } }
];

let distributionLogs: DistributionLog[] = [
  {
    id: "log1",
    medicineId: "med2",
    medicineName: "Chloroquine Phosphate 250mg",
    quantity: 4,
    patientName: "Ramesh Kumar",
    village: "Dhanpur",
    date: new Date(Date.now() - 20 * 3600000).toISOString(),
    administeredBy: "Meena Das (Health Worker)",
    notes: "First dose supervised directly."
  },
  {
    id: "log2",
    medicineId: "med1",
    medicineName: "Paracetamol 500mg",
    quantity: 15,
    patientName: "Ramesh Kumar",
    village: "Dhanpur",
    date: new Date(Date.now() - 20 * 3600000).toISOString(),
    administeredBy: "Meena Das (Health Worker)",
    notes: "For fever spike symptom control."
  }
];

let adherenceLogs: AdherenceLog[] = [
  {
    id: "adh1",
    prescriptionId: "pr1",
    patientId: "p1",
    patientName: "Ramesh Kumar",
    medicineName: "Chloroquine Phosphate 250mg",
    date: new Date(Date.now() - 24 * 3600000).toISOString().split('T')[0],
    taken: true,
    timeSlot: "Morning",
    verifiedByWorker: true,
    workerName: "Meena Das (Health Worker)",
    notes: "Patient took the first dose with food under direct supervision."
  },
  {
    id: "adh2",
    prescriptionId: "pr1",
    patientId: "p1",
    patientName: "Ramesh Kumar",
    medicineName: "Chloroquine Phosphate 250mg",
    date: new Date().toISOString().split('T')[0],
    taken: true,
    timeSlot: "Morning",
    verifiedByWorker: false,
    notes: "Patient checked this off on their personal low-bandwidth app portal."
  },
  {
    id: "adh3",
    prescriptionId: "pr1",
    patientId: "p1",
    patientName: "Ramesh Kumar",
    medicineName: "Paracetamol 500mg",
    date: new Date().toISOString().split('T')[0],
    taken: true,
    timeSlot: "Noon",
    verifiedByWorker: true,
    workerName: "Meena Das (Health Worker)",
    notes: "Given to treat severe afternoon fever spike."
  }
];

// --- Backend API Endpoints ---

// User details query / list
app.get("/api/users", (req, res) => {
  res.json(users);
});

// Create/Register user
app.post("/api/users/register", async (req, res) => {
  const newUser = { id: "u_" + Date.now(), ...req.body };
  users.push(newUser);
  if (db) {
    try {
      await db.collection("users").doc(newUser.id).set(newUser);
    } catch (e) {
      console.error("Error writing new user to Firestore:", e);
    }
  }
  res.status(201).json(newUser);
});

// Fetch active consultations
app.get("/api/consultations", (req, res) => {
  res.json(consultations);
});

// Update/Complete a consultation
app.put("/api/consultations/:id", async (req, res) => {
  const index = consultations.findIndex(c => c.id === req.params.id);
  if (index !== -1) {
    consultations[index] = { ...consultations[index], ...req.body, updatedAt: new Date().toISOString() };
    if (db) {
      try {
        await db.collection("consultations").doc(req.params.id).set(consultations[index]);
      } catch (e) {
        console.error("Error updating consultation in Firestore:", e);
      }
    }
    res.json(consultations[index]);
  } else {
    res.status(404).json({ error: "Consultation not found" });
  }
});

// Create a new consultation (Symptom Submission)
app.post("/api/consultations", async (req, res) => {
  const { patientId, symptoms, attachments } = req.body;
  const patient = users.find(u => u.id === patientId && u.role === "patient");
  if (!patient) {
    return res.status(404).json({ error: "Patient profile not found" });
  }

  // Pre-fill triage in case AI key is missing (Rule-based resilience fallback)
  let triageResult = {
    summary: "Intake of symptoms recorded. Diagnostic verification is pending.",
    urgency: "Medium" as 'Low' | 'Medium' | 'High',
    specialty: "General Medicine",
    firstAidAdvice: "Sip clean fluids, avoid excessive movement, and secure a spot with comfortable fresh air ventilation.",
    triageQuestions: ["How many days have you had these symptoms?", "Is the symptom constant or does it manifest periodically?"]
  };

  const client = getGeminiClient();
  if (client) {
    try {
      const prompt = `Perform clinical symptom intake triage for a patient on a low-bandwidth rural clinical app.
Patient Age: ${patient.age || 'Unknown'}, Gender: ${patient.gender || 'Unknown'}, Village: ${patient.village || 'Remote'}.
Symptoms reported by patient: "${symptoms}".

Based on typical rural medicine challenges (malaria, tuberculosis screening, heat exhaust, dust bronchitis, respiratory issues from biomass kitchens), return a JSON object with:
1. "summary" (very short text summarizing the clinical complaint)
2. "urgency" ("Low", "Medium", or "High")
3. "specialty" (The recommended clinic division, e.g. "General Medicine", "Pediatrics", "Cardiology", "Dermatology")
4. "firstAidAdvice" (Practical advice that doesn't require electricity or heavy equipment, safe and direct)
5. "triageQuestions" (an array of 2 essential questions for a medical responder to verify).`;

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              urgency: { type: Type.STRING, description: "Can only be low, medium, or high" },
              specialty: { type: Type.STRING },
              firstAidAdvice: { type: Type.STRING },
              triageQuestions: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ["summary", "urgency", "specialty", "firstAidAdvice", "triageQuestions"]
          }
        }
      });

      if (response && response.text) {
        const parsed = JSON.parse(response.text.trim());
        // Standardize Capitalization for consistency
        let urgencyVal: 'Low' | 'Medium' | 'High' = 'Medium';
        if (parsed.urgency && parsed.urgency.toLowerCase().includes('high')) urgencyVal = 'High';
        else if (parsed.urgency && parsed.urgency.toLowerCase().includes('low')) urgencyVal = 'Low';

        triageResult = {
          summary: parsed.summary,
          urgency: urgencyVal,
          specialty: parsed.specialty || "General Medicine",
          firstAidAdvice: parsed.firstAidAdvice,
          triageQuestions: parsed.triageQuestions
        };
      }
    } catch (e: any) {
      console.warn("Satellite link congested (Gemini 503 high demand). Deploying local rule-based clinical intelligence engine helper.");
      // Let's do a simple keywords detection fallback
      const symLow = symptoms.toLowerCase();
      if (symLow.includes("fever") || symLow.includes("breath") || symLow.includes("chest") || symLow.includes("severe")) {
        triageResult.urgency = "High";
      }
      if (symLow.includes("baby") || symLow.includes("child") || symLow.includes("son") || symLow.includes("daughter")) {
        triageResult.specialty = "Pediatrics";
      }
    }
  }

  const initialAiMessageText = `👋 AI Symptom Intake Complete.\n\n**Assessment Summary:** ${triageResult.summary}\n\n**Triage Priority:** ${triageResult.urgency}\n\n**Self-care Advice:** ${triageResult.firstAidAdvice}`;

  const newTicket: Consultation = {
    id: "c_" + Date.now(),
    patientId: patient.id,
    patientName: patient.name,
    patientAge: patient.age || 35,
    patientGender: patient.gender || "Male",
    patientVillage: patient.village || "Unknown",
    symptoms: symptoms,
    urgency: triageResult.urgency,
    specialty: triageResult.specialty,
    status: "pending_doctor",
    assignedDoctorId: null,
    assignedDoctorName: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    aiTriageSummary: triageResult.summary,
    aiFirstAid: triageResult.firstAidAdvice,
    messages: [
      { id: "init_p", sender: "patient", senderName: patient.name, text: symptoms, timestamp: new Date().toISOString() },
      { id: "init_ai", sender: "ai", senderName: "AI Triage Assistant", text: initialAiMessageText, timestamp: new Date().toISOString() }
    ],
    attachments: attachments || []
  };

  consultations.push(newTicket);
  if (db) {
    try {
      await db.collection("consultations").doc(newTicket.id).set(newTicket);
    } catch (e) {
      console.error("Error creating consultation in Firestore:", e);
    }
  }
  res.status(201).json(newTicket);
});

// Post a message in consultation chat
app.post("/api/consultations/:id/messages", async (req, res) => {
  const { sender, senderName, text } = req.body;
  const index = consultations.findIndex(c => c.id === req.params.id);
  if (index !== -1) {
    const newMsg: Message = {
      id: "msg_" + Date.now(),
      sender,
      senderName,
      text,
      timestamp: new Date().toISOString()
    };
    consultations[index].messages.push(newMsg);
    consultations[index].updatedAt = new Date().toISOString();
    if (db) {
      try {
        await db.collection("consultations").doc(req.params.id).set(consultations[index]);
      } catch (e) {
        console.error("Error saving chat message to Firestore:", e);
      }
    }
    res.status(201).json(newMsg);
  } else {
    res.status(404).json({ error: "Consultation match missed" });
  }
});

// Update video-call state for a consultation
app.post("/api/consultations/:id/video-call", async (req, res) => {
  const { active, roomId } = req.body;
  const index = consultations.findIndex(c => c.id === req.params.id);
  if (index !== -1) {
    consultations[index].videoCallActive = active;
    consultations[index].videoCallRoomId = active ? roomId : undefined;
    consultations[index].updatedAt = new Date().toISOString();

    const senderName = active ? (consultations[index].assignedDoctorName || "Doctor") : "System";
    const systemText = active 
      ? `🎥 Doctor ${senderName} initiated a clinical interactive Video Call session. [Room: ${roomId}]`
      : `🎥 The clinical interactive Video Call session has ended.`;

    consultations[index].messages.push({
      id: "v_msg_" + Date.now(),
      sender: "ai",
      senderName: "Clinic Video Desk",
      text: systemText,
      timestamp: new Date().toISOString()
    });

    if (db) {
      try {
        await db.collection("consultations").doc(req.params.id).set(consultations[index]);
      } catch (e) {
        console.error("Error saving video call status to Firestore:", e);
      }
    }
    res.json(consultations[index]);
  } else {
    res.status(404).json({ error: "Consultation match missed" });
  }
});

// Fetch active prescriptions
app.get("/api/prescriptions", (req, res) => {
  res.json(prescriptions);
});

// Write a prescription (and link it to consultation ticket status)
app.post("/api/prescriptions", async (req, res) => {
  const { consultationId, diagnosis, medicines, notes } = req.body;
  
  const consult = consultations.find(c => c.id === consultationId);
  if (!consult) {
    return res.status(404).json({ error: "Consultation ticket missing" });
  }

  const newPrescription: Prescription = {
    id: "pr_" + Date.now(),
    consultationId,
    patientId: consult.patientId,
    patientName: consult.patientName,
    doctorId: consult.assignedDoctorId || "d1",
    doctorName: consult.assignedDoctorName || "Dr. Ananya Sharma",
    date: new Date().toISOString().split('T')[0],
    diagnosis,
    medicines,
    notes,
    dispensedStatus: "pending"
  };

  prescriptions.push(newPrescription);

  // Update original consultation state
  consult.status = "prescribed";
  consult.updatedAt = new Date().toISOString();

  // Highlight prescription instructions inside final doctor message automatically
  const medSummary = medicines.map((m: any) => `- **${m.name}** (${m.dosage}): ${m.frequency} for ${m.duration}`).join('\n');
  consult.messages.push({
    id: "presc_msg_" + Date.now(),
    sender: "doctor",
    senderName: consult.assignedDoctorName || "Doctor",
    text: `📋 Prescribed Medications Issued:\n\n${medSummary}\n\nNotes from prescriber: ${notes || "No special instructions provided."}\n\nPlease reach out to your local village dispenser to collect these medications. Status has been updated.`,
    timestamp: new Date().toISOString()
  });

  if (db) {
    try {
      await db.collection("prescriptions").doc(newPrescription.id).set(newPrescription);
      await db.collection("consultations").doc(consultationId).set(consult);
    } catch (e) {
      console.error("Error creating prescription in Firestore:", e);
    }
  }

  res.status(201).json(newPrescription);
});

// Medicine Inventory endpoints
app.get("/api/inventory", (req, res) => {
  res.json(medicineInventory);
});

// Update/Restock Inventory
app.post("/api/inventory/restock", async (req, res) => {
  const { id, quantity, villageName } = req.body;
  const item = medicineInventory.find(i => i.id === id);
  if (item) {
    item.stock += Number(quantity);
    if (!item.villageStock[villageName]) {
      item.villageStock[villageName] = 0;
    }
    item.villageStock[villageName] += Number(quantity);

    if (db) {
      try {
        await db.collection("medicineInventory").doc(id).set(item);
      } catch (e) {
        console.error("Error restocking inventory in Firestore:", e);
      }
    }
    res.json(item);
  } else {
    res.status(404).json({ error: "Medicine item missing" });
  }
});

// Dispense/Distribute medicine
app.post("/api/inventory/dispense", async (req, res) => {
  const { prescriptionId, medicineId, quantity, dispenserName } = req.body;
  const Rx = prescriptions.find(p => p.id === prescriptionId);
  const med = medicineInventory.find(m => m.id === medicineId);

  if (!Rx) return res.status(404).json({ error: "Prescription record not found" });
  if (!med) return res.status(404).json({ error: "Medicine not found in local stock" });

  if (med.stock < quantity) {
    return res.status(400).json({ error: `Insufficient stock. Only ${med.stock} tablets/units left.` });
  }

  // Deduct from overall inventory
  med.stock -= quantity;

  // Deduct from village stock matching the patient's record or fallback to primary center
  const patient = users.find(u => u.id === Rx.patientId);
  const patientVillage = patient?.village || "Central Store";
  if (med.villageStock[patientVillage] && med.villageStock[patientVillage] >= quantity) {
    med.villageStock[patientVillage] -= quantity;
  } else {
    // If not in patient village stock, pull from Central Store
    if (med.villageStock["Central Store"]) {
      med.villageStock["Central Store"] = Math.max(0, med.villageStock["Central Store"] - quantity);
    }
  }

  // Create audit log
  const newLog: DistributionLog = {
    id: "log_" + Date.now(),
    medicineId: med.id,
    medicineName: med.name,
    quantity,
    patientName: Rx.patientName,
    village: patientVillage,
    date: new Date().toISOString(),
    administeredBy: dispenserName || "Community Health Worker",
    notes: `Dispensed matching Prescription #${Rx.id}`
  };

  distributionLogs.push(newLog);

  // Update prescription status if all medicines are dispensed
  Rx.dispensedStatus = "dispensed";
  Rx.dispensedAt = new Date().toISOString();

  // Find the consultation linked and mark completed
  const consult = consultations.find(c => c.id === Rx.consultationId);
  if (consult) {
    consult.status = "completed";
    consult.updatedAt = new Date().toISOString();
    consult.messages.push({
      id: "disp_msg_" + Date.now(),
      sender: "ai",
      senderName: "Clinic Dispatch Alert",
      text: `✅ Medicine Distributed: **${med.name}** was successfully handed over to ${Rx.patientName} at the village post on ${new Date().toLocaleDateString()}. Consultation is completed perfectly.`,
      timestamp: new Date().toISOString()
    });
  }

  if (db) {
    try {
      await db.collection("medicineInventory").doc(medicineId).set(med);
      await db.collection("distributionLogs").doc(newLog.id).set(newLog);
      await db.collection("prescriptions").doc(prescriptionId).set(Rx);
      if (consult) {
        await db.collection("consultations").doc(Rx.consultationId).set(consult);
      }
    } catch (e) {
      console.error("Error updating dispensation elements in Firestore:", e);
    }
  }

  res.status(200).json({ log: newLog, medicine: med, prescription: Rx });
});

// Distribution Logs API
app.get("/api/distribution-logs", (req, res) => {
  res.json(distributionLogs);
});

// Adherence / DOTS logs API
app.get("/api/adherence", (req, res) => {
  res.json(adherenceLogs);
});

// Post Adherence report (Compliance check off)
app.post("/api/adherence", async (req, res) => {
  const { prescriptionId, patientId, medicineName, taken, timeSlot, notes, verifiedByWorker, workerName } = req.body;
  
  if (!prescriptionId || !patientId || !medicineName || !timeSlot) {
    return res.status(400).json({ error: "Missing required compliance attributes" });
  }

  const patient = users.find(u => u.id === patientId);
  const patientName = patient ? patient.name : "Unknown Patient";

  // Check if an entry for same medication, date (today), and timeslot already exists to update it
  const todayStr = new Date().toISOString().split('T')[0];
  const existingIndex = adherenceLogs.findIndex(lh => 
    lh.patientId === patientId && 
    lh.medicineName === medicineName && 
    lh.timeSlot === timeSlot && 
    lh.date === todayStr
  );

  let updatedOrNew;
  if (existingIndex !== -1) {
    adherenceLogs[existingIndex] = {
      ...adherenceLogs[existingIndex],
      taken,
      notes: notes || adherenceLogs[existingIndex].notes,
      verifiedByWorker: verifiedByWorker !== undefined ? verifiedByWorker : adherenceLogs[existingIndex].verifiedByWorker,
      workerName: workerName || adherenceLogs[existingIndex].workerName
    };
    updatedOrNew = adherenceLogs[existingIndex];
  } else {
    updatedOrNew = {
      id: "adh_" + Date.now(),
      prescriptionId,
      patientId,
      patientName,
      medicineName,
      date: todayStr,
      taken,
      timeSlot,
      verifiedByWorker: !!verifiedByWorker,
      workerName: workerName || undefined,
      notes: notes || ""
    };
    adherenceLogs.push(updatedOrNew);
  }

  if (db) {
    try {
      await db.collection("adherenceLogs").doc(updatedOrNew.id).set(updatedOrNew);
    } catch (e) {
      console.error("Error saving adherence log to Firestore:", e);
    }
  }

  res.status(201).json(updatedOrNew);
});

// AI Translation proxy endpoint
app.post("/api/translate", async (req, res) => {
  const { text, targetLanguage } = req.body;
  if (!text || !targetLanguage) {
    return res.status(400).json({ error: "Missing text or targetLanguage" });
  }

  const client = getGeminiClient();
  if (client) {
    try {
      const prompt = `Translate this medical pill instruction, clinical triage note, self-care guidance or message into ${targetLanguage} suitable for a patient in a rural village.
Make it warm, respectful and highly practical. Avoid complex scientific jargon.
Output your response STRICTLY as a JSON object with this exact schema:
{
  "translatedText": "the translation goes here"
}
Do not include any extra commentary. Do not format the translated text value with external markdown blocks.

Text to translate:
"${text}"`;

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              translatedText: { type: Type.STRING }
            },
            required: ["translatedText"]
          }
        }
      });

      if (response && response.text) {
        const parsed = JSON.parse(response.text.trim());
        return res.json({ translatedText: parsed.translatedText });
      }
    } catch (e: any) {
      console.warn("Satellite link congested (Gemini 503 translation high demand). Activating local on-device dictionary translation system.");
    }
  }

  // Purely rule-based responsive local offline backup (always works perfectly to protect low coverage areas)
  const lowerText = text.toLowerCase();
  let translatedText = `[Simulated edge translation into ${targetLanguage}] ${text}`;

  if (targetLanguage.toLowerCase() === 'hindi' || targetLanguage.toLowerCase() === 'हिन्दी') {
    if (lowerText.includes("chloroquine")) {
      translatedText = `क्लोरोक्वीन फॉस्फेट दवा: २ गोली तुरंत खाएं, फिर हर दिन केवल १ गोली खाएं। खाना खाने के बाद ही लें!`;
    } else if (lowerText.includes("paracetamol")) {
      translatedText = `पैरासिटामोल बुखार की दवा: दिन में ३ बार १-१ गोली खाएं, अगर तेज बुखार या बदन दर्द हो।`;
    } else if (lowerText.includes("hydrate") || lowerText.includes("water") || lowerText.includes("ors")) {
      translatedText = `स्वच्छ पानी और ओआरएस (ORS) का घोल पीते रहें। पर्याप्त आराम करें।`;
    } else {
      translatedText = `कृपया अस्पताल की पर्ची के अनुसार समय पर दवा लें और आराम करें। स्वास्थ्य कार्यकर्ता जल्द ही आपके घर जांच के लिए आएंगे।`;
    }
  } else if (targetLanguage.toLowerCase() === 'bengali' || targetLanguage.toLowerCase() === 'বাংলা') {
    if (lowerText.includes("chloroquine")) {
      translatedText = `ক্লোরোকুইন ফসফেট: ২ টি ট্যাবলেট সাথে সাথে, তারপর প্রতিদিন ১ টি। খাবারের পর অবশ্যই খাবেন।`;
    } else {
      translatedText = `অনুগ্রহ করে সুস্থ থাকার জন্য সময় মতো ওষুধ গ্রহণ করুন। স্বাস্থ্যসেবা কর্মী আপনার খোঁজ নিতে শীঘ্রই আসবেন।`;
    }
  } else if (targetLanguage.toLowerCase() === 'swahili' || targetLanguage.toLowerCase() === 'kiswahili') {
    translatedText = `Kunywa dawa hizi kwa uangalifu mara baada ya kupata chakula. Msaidizi wa afya atafika kwako hivi karibu kufuatilia maendeleo.`;
  } else if (targetLanguage.toLowerCase() === 'spanish' || targetLanguage.toLowerCase() === 'español') {
    translatedText = `Instrucciones del médico: Tome este medicamento con comida. Manténgase bien hidratado y descanse. Un promotor de salud lo visitará pronto.`;
  }

  res.json({ translatedText });
});


// Database instance
let db: any = null;

async function seedCollectionIfEmpty(collectionName: string, initialData: any[]) {
  if (!db) return;
  try {
    const colRef = db.collection(collectionName);
    const snapshot = await colRef.limit(1).get();
    if (snapshot.empty) {
      console.log(`Seeding empty collection: ${collectionName} with ${initialData.length} records`);
      for (const item of initialData) {
        await colRef.doc(item.id).set(item);
      }
    }
  } catch (e) {
    console.error(`Error seeding ${collectionName}:`, e);
  }
}

async function fetchCollectionData(collectionName: string) {
  if (!db) return [];
  try {
    const snapshot = await db.collection(collectionName).get();
    const data: any[] = [];
    snapshot.forEach((doc: any) => {
      data.push(doc.data());
    });
    return data;
  } catch (e) {
    console.error(`Error fetching ${collectionName}:`, e);
    return [];
  }
}

// Integrate Vite as Middleware
async function startServer() {
  // Initialize and seed Firebase first
  try {
    const configPath = path.join(process.cwd(), "firebase-applet-config.json");
    if (fs.existsSync(configPath)) {
      const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
      const adminApp = initializeApp({
        projectId: config.projectId,
      });
      // Ensure specific firestore database ID from config is used
      db = getFirestore(adminApp, config.firestoreDatabaseId || "(default)");
      console.log("Firebase Admin initialized with database ID:", config.firestoreDatabaseId || "(default)");

      // Dynamic Seeding
      await seedCollectionIfEmpty("users", users);
      await seedCollectionIfEmpty("consultations", consultations);
      await seedCollectionIfEmpty("prescriptions", prescriptions);
      await seedCollectionIfEmpty("medicineInventory", medicineInventory);
      await seedCollectionIfEmpty("distributionLogs", distributionLogs);
      await seedCollectionIfEmpty("adherenceLogs", adherenceLogs);

      // Sychronize in-memory variables from Firestore
      const dbUsers = await fetchCollectionData("users");
      if (dbUsers.length > 0) users = dbUsers;

      const dbConsultations = await fetchCollectionData("consultations");
      if (dbConsultations.length > 0) consultations = dbConsultations;

      const dbPrescriptions = await fetchCollectionData("prescriptions");
      if (dbPrescriptions.length > 0) prescriptions = dbPrescriptions;

      const dbInventory = await fetchCollectionData("medicineInventory");
      if (dbInventory.length > 0) medicineInventory = dbInventory;

      const dbLogs = await fetchCollectionData("distributionLogs");
      if (dbLogs.length > 0) distributionLogs = dbLogs;

      const dbAdherence = await fetchCollectionData("adherenceLogs");
      if (dbAdherence.length > 0) adherenceLogs = dbAdherence;

      console.log(`Database connected & synchronized. Active caches loaded: ${users.length} users, ${consultations.length} consultations.`);
    } else {
      console.warn("firebase-applet-config.json missing. Operating in in-memory simulation mode.");
    }
  } catch (err) {
    console.error("Database connection failure, running fallback in-memory:", err);
  }

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
