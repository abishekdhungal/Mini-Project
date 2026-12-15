/**
 * Shared Type Definitions for Smart Healthcare Assistant
 */

export interface UserProfile {
  age: number;
  gender: string;
  height: string;
  weight: string;
  chronicConditions: string[];
  allergies: string[];
  insurancePolicy: {
    provider: string;
    policyNumber: string;
    coverageType: string;
  };
  emergencyContacts: Array<{
    name: string;
    relationship: string;
    phone: string;
  }>;
}

export interface VitalRecord {
  timestamp: string;
  heartRate: number;
  bpSystolic: number;
  bpDiastolic: number;
  spo2: number;
}

export interface VitalsState {
  heartRate: number;
  bpSystolic: number;
  bpDiastolic: number;
  spo2: number;
  sleepQuality: number;
  history: VitalRecord[];
}

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  progress: number; // 0 to 100
  time: string; // e.g. "08:00 AM"
  remaining: number; // pill count
  totalPills: number;
  refillAlert: boolean;
  takenToday: boolean;
}

export interface Appointment {
  id: string;
  doctorName: string;
  specialty: string;
  date: string; // YYYY-MM-DD
  time: string;
  status: "Upcoming" | "Completed" | "Cancelled";
  notes: string;
  videoCallLink?: string;
  type: "Video Consultation" | "In-Person Visit";
}

export interface ChatMessage {
  id: string;
  sender: "user" | "assistant" | "system";
  text: string;
  timestamp: string;
}

export interface LabResult {
  id: string;
  name: string;
  value: number;
  unit: string;
  status: "Normal" | "High" | "Low";
  range: string;
  date: string;
}

export interface MedicalReport {
  id: string;
  title: string;
  category: string;
  date: string;
  doctor: string;
  summary: string;
}

export interface Vaccination {
  id: string;
  name: string;
  date: string;
  dose: string;
  status: "Completed" | "Pending";
}

export interface UserData {
  id: string;
  username: string;
  fullName: string;
  avatarUrl?: string;
  profile: UserProfile;
  vitals: VitalsState;
  medications: Medication[];
  appointments: Appointment[];
  chats: ChatMessage[];
  labResults: LabResult[];
  reports: MedicalReport[];
  vaccinations: Vaccination[];
}
