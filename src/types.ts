export interface Patient {
  id?: number;
  email: string;
  password?: string;
  patientId: string;
  name: string;
  age: number;
  sex: string;
  location: string;
  race: string;
  role: 'patient' | 'doctor';
  specialization?: string;
  medicalHistory?: {
    pastIllnesses: string;
    surgeries: string;
    allergies: string;
    currentMedications: string;
    familyHistory: string;
    immunizations: string;
    lifestyle: string;
    chronicConditions: string;
    bloodGroup: string;
    height: string;
  };
}

export interface Consultation {
  id?: number;
  patientId: string;
  diagnosis: string;
  complaints: {
    presentComplaint: string;
    pastComplaint: string;
    chronicCondition: string;
    drugHistory: string;
  };
  anatomicalSite?: {
    region: string;
    subSite: string;
  };
  medicalScale?: {
    type: string;
    value: number;
    label: string;
  };
  attachments?: { mimeType: string; data: string }[];
  paymentStatus: 'pending' | 'paid';
  status: 'pending' | 'reviewed';
  doctorPrescription?: string;
  doctorLabs?: string;
  doctorAdvice?: string;
  doctorRemarks?: string;
  specialization?: string;
  scheduledSlotId?: string;
  createdAt: Date;
}

export interface VitalRecord {
  id?: number;
  patientId: string;
  heartRate: number;
  bloodPressureSys: number;
  bloodPressureDia: number;
  temperature: number;
  oxygenLevel: number;
  weight: number;
  createdAt: string | Date;
}

export interface Slot {
  id: string;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
  doctorName: string;
  doctorId: string;
}

export interface DoctorProfile {
  id: string;
  name: string;
  specialty: string;
  bio: string;
  rating: number;
  experience: string;
  imageUrl: string;
}

export interface Appointment {
  id: number;
  patientId: string;
  slotId: string;
  consultationId: number;
  status: 'scheduled' | 'completed' | 'cancelled';
  feedbackId?: number;
  createdAt: Date;
}

export interface Feedback {
  id: number;
  appointmentId: number;
  patientId: string;
  doctorId: string;
  rating: number;
  comment: string;
  createdAt: Date;
}

export interface SecondaryOpinion {
  id?: number;
  patientId: string;
  hospitalSummary: { mimeType: string; data: string; name: string };
  doctorRemarks?: string;
  status: 'pending' | 'reviewed';
  createdAt: Date;
}
