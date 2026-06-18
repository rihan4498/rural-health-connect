export interface User {
  id: string;
  name: string;
  phone: string;
  role: 'patient' | 'doctor' | 'admin';
  village?: string;
  age?: number;
  gender?: string;
  specialty?: string;
  hospital?: string;
}

export interface Message {
  id: string;
  sender: 'patient' | 'doctor' | 'ai';
  senderName: string;
  text: string;
  timestamp: string;
}

export interface Attachment {
  name: string;
  type: string;
  size: string;
  base64Data: string;
}

export interface Consultation {
  id: string;
  patientId: string;
  patientName: string;
  patientAge: number;
  patientGender: string;
  patientVillage: string;
  symptoms: string;
  urgency: 'Low' | 'Medium' | 'High';
  specialty: string;
  status: 'triage' | 'pending_doctor' | 'prescribed' | 'completed';
  assignedDoctorId?: string | null;
  assignedDoctorName?: string | null;
  createdAt: string;
  updatedAt: string;
  aiTriageSummary?: string;
  aiFirstAid?: string;
  messages: Message[];
  attachments: Attachment[];
  videoCallActive?: boolean;
  videoCallRoomId?: string;
}

export interface PrescriptionItem {
  name: string;
  dosage: string; // e.g. "500mg"
  frequency: string; // e.g. "Once daily", "Three times a day"
  duration: string; // e.g. "5 days"
  instructions?: string; // e.g. "After meals"
}

export interface Prescription {
  id: string;
  consultationId: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  date: string;
  diagnosis: string;
  medicines: PrescriptionItem[];
  notes?: string;
  dispensedStatus: 'pending' | 'dispensed';
  dispensedAt?: string;
}

export interface MedicineInventory {
  id: string;
  name: string;
  category: string;
  stock: number;
  reorderLevel: number;
  unit: string; // e.g. "Tablets", "Syrup bottles"
  villageStock: { [villageName: string]: number }; // stock breakdown by village health posts
}

export interface DistributionLog {
  id: string;
  medicineId: string;
  medicineName: string;
  quantity: number;
  patientName: string;
  village: string;
  date: string;
  administeredBy: string; // Admin / Health Worker name
  notes?: string;
}

export interface AdherenceLog {
  id: string;
  prescriptionId: string;
  patientId: string;
  patientName: string;
  medicineName: string;
  date: string; // YYYY-MM-DD
  taken: boolean;
  timeSlot: 'Morning' | 'Noon' | 'Night';
  verifiedByWorker: boolean;
  workerName?: string;
  notes?: string;
}
