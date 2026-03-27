import React, { useState, useEffect, Fragment } from 'react';
import { GoogleGenAI } from "@google/genai";
import { 
  Stethoscope, 
  User, 
  Mail, 
  Lock, 
  PlusCircle, 
  ArrowRight, 
  Activity, 
  History, 
  Pill, 
  AlertCircle, 
  CreditCard, 
  CheckCircle,
  LogOut,
  ChevronRight,
  ClipboardList,
  Clock,
  Volume2,
  Mic,
  MicOff,
  Image as ImageIcon,
  Video,
  X,
  FileText,
  IndianRupee,
  ShieldAlert,
  ShoppingBag,
  FlaskConical,
  ShoppingCart,
  Microscope,
  Calendar,
  Users,
  Star,
  MessageSquare,
  MessageCircle,
  Send,
  RefreshCw,
  Camera,
  Eye,
  Edit2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { getDiagnosis, getSpeechFromText, startMedicalChat } from './services/geminiService';
import { Patient, Consultation, VitalRecord, Slot, Appointment, DoctorProfile } from './types';
import VitalChart from './components/VitalChart';

const ANATOMICAL_REGIONS = [
  { 
    id: 'head', 
    name: 'Head', 
    subSites: ['Scalp', 'Forehead', 'Temples', 'Occiput'], 
    image: 'https://picsum.photos/seed/3d-head-anatomy/600/600',
    modelUrl: 'https://modelviewer.dev/shared-assets/models/Astronaut.glb' // Placeholder for 3D model
  },
  { 
    id: 'face', 
    name: 'Face', 
    subSites: ['Eyes', 'Nose', 'Cheeks', 'Jaw', 'Mouth'], 
    image: 'https://picsum.photos/seed/3d-face-anatomy/600/600' 
  },
  { 
    id: 'ear', 
    name: 'Ear', 
    subSites: ['Left Ear', 'Right Ear', 'Both'], 
    image: 'https://picsum.photos/seed/3d-ear-anatomy/600/600' 
  },
  { 
    id: 'eye', 
    name: 'Eye', 
    subSites: ['Left Eye', 'Right Eye', 'Both'], 
    image: 'https://picsum.photos/seed/3d-eye-anatomy/600/600' 
  },
  { 
    id: 'nose', 
    name: 'Nose', 
    subSites: ['Bridge', 'Nostrils', 'Sinus area'], 
    image: 'https://picsum.photos/seed/3d-nose-anatomy/600/600' 
  },
  { 
    id: 'throat', 
    name: 'Throat', 
    subSites: ['Tonsils', 'Pharynx', 'Larynx'], 
    image: 'https://picsum.photos/seed/3d-throat-anatomy/600/600' 
  },
  { 
    id: 'chest', 
    name: 'Chest', 
    subSites: ['Upper Chest', 'Lower Chest', 'Sternum', 'Ribs'], 
    image: 'https://picsum.photos/seed/3d-chest-anatomy/600/600' 
  },
  { 
    id: 'abdomen', 
    name: 'Abdomen', 
    subSites: ['Upper Left', 'Upper Right', 'Lower Left', 'Lower Right', 'Umbilical', 'Epigastric'], 
    image: 'https://picsum.photos/seed/3d-abdomen-anatomy/600/600', 
    scale: 'bristol' 
  },
  { 
    id: 'upper-limb', 
    name: 'Upper Limb', 
    subSites: ['Shoulder', 'Arm', 'Elbow', 'Forearm', 'Wrist', 'Hand', 'Fingers'], 
    image: 'https://picsum.photos/seed/3d-arm-anatomy/600/600' 
  },
  { 
    id: 'lower-limb', 
    name: 'Lower Limb', 
    subSites: ['Hip', 'Thigh', 'Knee', 'Leg', 'Ankle', 'Foot', 'Toes'], 
    image: 'https://picsum.photos/seed/3d-leg-anatomy/600/600' 
  },
  { 
    id: 'peri-anal', 
    name: 'Peri-anal', 
    subSites: ['Anal canal', 'Perineum'], 
    image: 'https://picsum.photos/seed/3d-pelvis-anatomy/600/600' 
  },
  { 
    id: 'upper-back', 
    name: 'Upper Back', 
    subSites: ['Cervical', 'Thoracic'], 
    image: 'https://picsum.photos/seed/3d-spine-upper/600/600' 
  },
  { 
    id: 'lower-back', 
    name: 'Lower Back', 
    subSites: ['Lumbar', 'Sacral'], 
    image: 'https://picsum.photos/seed/3d-spine-lower/600/600' 
  },
  { 
    id: 'genital', 
    name: 'Genital', 
    subSites: ['Scrotum', 'Penis', 'Labia', 'Vaginal opening'], 
    image: 'https://picsum.photos/seed/3d-genital-anatomy/600/600' 
  },
  { 
    id: 'breast', 
    name: 'Breast', 
    subSites: ['Left Breast', 'Right Breast', 'Both'], 
    image: 'https://picsum.photos/seed/3d-breast-anatomy/600/600' 
  },
  { 
    id: 'gluteal', 
    name: 'Gluteal', 
    subSites: ['Left Glute', 'Right Glute'], 
    image: 'https://picsum.photos/seed/3d-glute-anatomy/600/600' 
  },
  { 
    id: 'buttocks', 
    name: 'Buttocks', 
    subSites: ['Left', 'Right'], 
    image: 'https://picsum.photos/seed/3d-buttocks-anatomy/600/600' 
  },
  { 
    id: 'joints', 
    name: 'Joints', 
    subSites: ['Shoulder', 'Elbow', 'Wrist', 'Hip', 'Knee', 'Ankle', 'Small joints'], 
    image: 'https://picsum.photos/seed/3d-joints-anatomy/600/600' 
  },
];

const BRISTOL_STOOL_CHART = [
  { type: 1, description: 'Separate hard lumps, like nuts (hard to pass)', image: 'https://picsum.photos/seed/bristol-1/100/100' },
  { type: 2, description: 'Sausage-shaped but lumpy', image: 'https://picsum.photos/seed/bristol-2/100/100' },
  { type: 3, description: 'Like a sausage but with cracks on its surface', image: 'https://picsum.photos/seed/bristol-3/100/100' },
  { type: 4, description: 'Like a sausage or snake, smooth and soft', image: 'https://picsum.photos/seed/bristol-4/100/100' },
  { type: 5, description: 'Soft blobs with clear-cut edges (passed easily)', image: 'https://picsum.photos/seed/bristol-5/100/100' },
  { type: 6, description: 'Fluffy pieces with ragged edges, a mushy stool', image: 'https://picsum.photos/seed/bristol-6/100/100' },
  { type: 7, description: 'Watery, no solid pieces. Entirely liquid', image: 'https://picsum.photos/seed/bristol-7/100/100' },
];

const DOCTOR_SPECIALTIES = [
  { id: 'general-medicine', name: 'General Medicine', fee: 300 },
  { id: 'cardiology', name: 'Cardiology', fee: 600 },
  { id: 'neurology', name: 'Neurology', fee: 650 },
  { id: 'gastroenterology', name: 'Gastroenterology', fee: 550 },
  { id: 'endocrinology', name: 'Endocrinology', fee: 500 },
  { id: 'pulmonology', name: 'Pulmonology', fee: 450 },
  { id: 'nephrology', name: 'Nephrology', fee: 500 },
  { id: 'oncology', name: 'Oncology', fee: 700 },
  { id: 'general-surgery', name: 'General Surgery', fee: 600 },
  { id: 'orthopedics', name: 'Orthopedics', fee: 500 },
  { id: 'neurosurgery', name: 'Neurosurgery', fee: 800 },
  { id: 'cardiothoracic-surgery', name: 'Cardiothoracic Surgery', fee: 850 },
  { id: 'plastic-surgery', name: 'Plastic Surgery', fee: 750 },
  { id: 'urology', name: 'Urology', fee: 550 },
  { id: 'obstetrics-gynecology', name: 'Obstetrics and Gynecology', fee: 500 },
  { id: 'pediatrics', name: 'Pediatrics', fee: 350 },
  { id: 'ophthalmology', name: 'Ophthalmology', fee: 450 },
  { id: 'ent', name: 'ENT (Otorhinolaryngology)', fee: 450 },
  { id: 'radiology', name: 'Radiology', fee: 400 },
  { id: 'pathology', name: 'Pathology', fee: 350 },
  { id: 'microbiology', name: 'Microbiology', fee: 350 },
  { id: 'forensic-medicine', name: 'Forensic Medicine', fee: 400 },
  { id: 'dermatology', name: 'Dermatology', fee: 400 },
  { id: 'psychiatry', name: 'Psychiatry', fee: 550 },
  { id: 'anesthesiology', name: 'Anesthesiology', fee: 500 },
  { id: 'emergency-medicine', name: 'Emergency Medicine', fee: 600 },
  { id: 'community-medicine', name: 'Community Medicine', fee: 300 },
];

const MEDICINE_DATABASE = [
  { salt: 'Paracetamol', brand: 'Dolo 650', dosage: '650mg', frequency: '1-0-1' },
  { salt: 'Paracetamol', brand: 'Calpol 500', dosage: '500mg', frequency: '1-1-1' },
  { salt: 'Amoxicillin + Clavulanate', brand: 'Augmentin 625', dosage: '625mg', frequency: '1-0-1' },
  { salt: 'Azithromycin', brand: 'Azithral 500', dosage: '500mg', frequency: '1-0-0' },
  { salt: 'Pantoprazole', brand: 'Pan 40', dosage: '40mg', frequency: '1-0-0 (Empty Stomach)' },
  { salt: 'Cetirizine', brand: 'Okacet', dosage: '10mg', frequency: '0-0-1' },
  { salt: 'Levocetirizine + Montelukast', brand: 'Montair LC', dosage: '5mg/10mg', frequency: '0-0-1' },
  { salt: 'Metformin', brand: 'Glycomet 500', dosage: '500mg', frequency: '0-1-1' },
  { salt: 'Atorvastatin', brand: 'Lipvas 10', dosage: '10mg', frequency: '0-0-1' },
  { salt: 'Amlodipine', brand: 'Amlokind 5', dosage: '5mg', frequency: '1-0-0' },
  { salt: 'Ibuprofen', brand: 'Brufen 400', dosage: '400mg', frequency: '1-0-1' },
  { salt: 'Diclofenac', brand: 'Voveran 50', dosage: '50mg', frequency: '1-0-1' },
  { salt: 'Ciprofloxacin', brand: 'Ciplox 500', dosage: '500mg', frequency: '1-0-1' },
  { salt: 'Ofloxacin + Ornidazole', brand: 'O2', dosage: '200mg/500mg', frequency: '1-0-1' },
];

const LAB_DATABASE = [
  'Complete Blood Count (CBC)',
  'Liver Function Test (LFT)',
  'Kidney Function Test (KFT)',
  'Thyroid Profile (T3, T4, TSH)',
  'Lipid Profile',
  'Blood Sugar (Fasting & PP)',
  'HbA1c',
  'Urine Routine & Microscopy',
  'Vitamin D3',
  'Vitamin B12',
  'Chest X-Ray',
  'ECG',
  'Ultrasound Abdomen',
  'CT Scan Brain',
  'MRI Spine',
  'CRP (C-Reactive Protein)',
  'ESR',
];

const App = () => {
  const [user, setUser] = useState<Patient | null>(null);
  const [isLogin, setIsLogin] = useState(true);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeTab, setActiveTab] = useState<'consultation' | 'history' | 'past-consultations' | 'vitals' | 'secondary-opinion' | 'pharmacy-labs' | 'doctor-dashboard' | 'appointments' | 'doctors' | 'ai-chat'>('consultation');

  useEffect(() => {
    if (user?.role === 'doctor') {
      setActiveTab('doctor-dashboard');
    } else {
      setActiveTab('consultation');
    }
  }, [user]);
  const [pastConsultations, setPastConsultations] = useState<Consultation[]>([]);
  const [vitals, setVitals] = useState<VitalRecord[]>([]);
  const [showSpecializationModal, setShowSpecializationModal] = useState(false);
  const [selectedBranchForDashboard, setSelectedBranchForDashboard] = useState<any>(null);
  const [doctorPatientChatInput, setDoctorPatientChatInput] = useState('');
  const [doctorPatientChatMessages, setDoctorPatientChatMessages] = useState<any[]>([]);
  const [isAllBranchesSelected, setIsAllBranchesSelected] = useState(false);

  useEffect(() => {
    if (user?.role === 'doctor' && !user.specialization) {
      setShowSpecializationModal(true);
    }
  }, [user]);

  const updateSpecialization = async (spec: string) => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await fetch('/api/doctor/update-specialization', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user.email, specialization: spec }),
      });
      const data = await res.json();
      if (data.success) {
        setUser(data.patient);
        setShowSpecializationModal(false);
        setSuccess('Specialization updated successfully');
      }
    } catch (err) {
      console.error('Failed to update specialization', err);
    } finally {
      setLoading(false);
    }
  };
  const [secondaryOpinions, setSecondaryOpinions] = useState<any[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [accessibilityMode, setAccessibilityMode] = useState(false);
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'model'; text: string }[]>([]);
  const [chatInstance, setChatInstance] = useState<any>(null);
  const [chatInput, setChatInput] = useState('');

  const initChat = async () => {
    if (!user) return;
    setLoading(true);
    const result = await startMedicalChat({ age: user.age, sex: user.sex });
    if (result) {
      setChatInstance(result.chat);
      setChatMessages([{ role: 'model', text: result.text }]);
    }
    setLoading(false);
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim() || !chatInstance) return;
    const userMsg = chatInput;
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    
    try {
      const response = await chatInstance.sendMessage({ message: userMsg });
      setChatMessages(prev => [...prev, { role: 'model', text: response.text }]);
    } catch (err) {
      console.error("Chat Error:", err);
    }
  };

  const [scanningPrescription, setScanningPrescription] = useState(false);
  const [showVisualBoard, setShowVisualBoard] = useState(false);
  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [showCheckout, setShowCheckout] = useState(false);

  const PHARMACY_ITEMS = [
    { name: 'Paracetamol 650mg', price: 45, desc: 'Pain relief & Fever' },
    { name: 'Amoxicillin 500mg', price: 120, desc: 'Antibiotic' },
    { name: 'Cetirizine 10mg', price: 30, desc: 'Allergy relief' },
    { name: 'Azithromycin 500mg', price: 150, desc: 'Antibiotic' },
    { name: 'Metformin 500mg', price: 80, desc: 'Diabetes management' },
    { name: 'Atorvastatin 10mg', price: 110, desc: 'Cholesterol management' },
    { name: 'Omeprazole 20mg', price: 60, desc: 'Acidity & Heartburn' },
    { name: 'Vitamin D3 60K', price: 200, desc: 'Bone health' }
  ];

  const LAB_ITEMS = [
    { name: 'Complete Blood Count', price: 499, desc: 'Full blood profile' },
    { name: 'Thyroid Profile', price: 899, desc: 'T3, T4, TSH' },
    { name: 'Diabetes Screening', price: 599, desc: 'HbA1c & Glucose' },
    { name: 'Lipid Profile', price: 799, desc: 'Cholesterol & Triglycerides' },
    { name: 'Liver Function Test', price: 999, desc: 'Liver health markers' },
    { name: 'Kidney Function Test', price: 899, desc: 'Kidney health markers' },
    { name: 'Vitamin B12 & D3', price: 1499, desc: 'Vitamin deficiency check' },
    { name: 'Full Body Checkup', price: 2999, desc: 'Comprehensive health screening' }
  ];
  
  // Vital form states
  const [heartRate, setHeartRate] = useState<number>(0);
  const [bpSys, setBpSys] = useState<number>(0);
  const [bpDia, setBpDia] = useState<number>(0);
  const [temp, setTemp] = useState<number>(0);
  const [spo2, setSpo2] = useState<number>(0);
  const [weightKg, setWeightKg] = useState<number>(0);
  
  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [name, setName] = useState('');
  const [age, setAge] = useState<number>(0);
  const [sex, setSex] = useState('Male');
  const [location, setLocation] = useState('');
  const [race, setRace] = useState('White');
  const [specialization, setSpecialization] = useState('General Medicine');
  const [patientId, setPatientId] = useState('');
  const [role, setRole] = useState<'patient' | 'doctor'>('patient');
  const [doctorConsultations, setDoctorConsultations] = useState<any[]>([]);
  const [doctorSecondaryOpinions, setDoctorSecondaryOpinions] = useState<any[]>([]);
  const [selectedConsultation, setSelectedConsultation] = useState<any | null>(null);
  const [selectedSecondaryOpinion, setSelectedSecondaryOpinion] = useState<any | null>(null);
  const [doctorPrescription, setDoctorPrescription] = useState('');
  const [doctorLabs, setDoctorLabs] = useState('');
  const [doctorAdvice, setDoctorAdvice] = useState('');
  const [doctorRemarks, setDoctorRemarks] = useState('');
  const [secondaryOpinionRemarks, setSecondaryOpinionRemarks] = useState('');
  const [editedDiagnosis, setEditedDiagnosis] = useState('');
  const [medSearch, setMedSearch] = useState('');
  const [labSearch, setLabSearch] = useState('');
  const [filteredMeds, setFilteredMeds] = useState<any[]>([]);
  const [filteredLabs, setFilteredLabs] = useState<string[]>([]);
  const [isEditingDiagnosis, setIsEditingDiagnosis] = useState(false);
  const [doctorTab, setDoctorTab] = useState<'consultations' | 'secondary-opinions' | 'feedback'>('consultations');

  // Medical History states
  const [pastIllnesses, setPastIllnesses] = useState('');
  const [surgeries, setSurgeries] = useState('');
  const [allergies, setAllergies] = useState('');
  const [currentMedications, setCurrentMedications] = useState('');
  const [familyHistory, setFamilyHistory] = useState('');
  const [immunizations, setImmunizations] = useState('');
  const [lifestyle, setLifestyle] = useState('');
  const [chronicConditions, setChronicConditions] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [height, setHeight] = useState('');

  // Consultation states
  const [presentComplaint, setPresentComplaint] = useState('');
  const [pastComplaint, setPastComplaint] = useState('');
  const [chronicCondition, setChronicCondition] = useState('');
  const [drugHistory, setDrugHistory] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [attachments, setAttachments] = useState<{ mimeType: string; data: string; name: string }[]>([]);
  const [hospitalSummary, setHospitalSummary] = useState<{ mimeType: string; data: string; name: string } | null>(null);
  const [showPayment, setShowPayment] = useState(false);
  const [isPaid, setIsPaid] = useState(false);
  const [isSecondaryOpinionPaid, setIsSecondaryOpinionPaid] = useState(false);
  const [showSecondaryOpinionPayment, setShowSecondaryOpinionPayment] = useState(false);
  const [pharmacyCart, setPharmacyCart] = useState<string[]>([]);
  const [labBookings, setLabBookings] = useState<string[]>([]);
  const [showSamplePrescription, setShowSamplePrescription] = useState(false);
  const [availableSlots, setAvailableSlots] = useState<Slot[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [showScheduling, setShowScheduling] = useState(false);
  const [currentConsultationId, setCurrentConsultationId] = useState<number | null>(null);
  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [selectedAppointmentForFeedback, setSelectedAppointmentForFeedback] = useState<any | null>(null);
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [allDoctorFeedback, setAllDoctorFeedback] = useState<any[]>([]);
  const [selectedDoctorForReviews, setSelectedDoctorForReviews] = useState<DoctorProfile | null>(null);
  const [currentDoctorReviews, setCurrentDoctorReviews] = useState<any[]>([]);
  const [showReviewsModal, setShowReviewsModal] = useState(false);

  // Anatomical and Scale states
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [selectedSubSite, setSelectedSubSite] = useState<string | null>(null);
  const [bristolScale, setBristolScale] = useState<number | null>(null);
  const [showSymptomSidebar, setShowSymptomSidebar] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    if (token) {
      setResetToken(token);
    }
  }, []);

  useEffect(() => {
    if (user?.medicalHistory) {
      setPastIllnesses(user.medicalHistory.pastIllnesses);
      setSurgeries(user.medicalHistory.surgeries);
      setAllergies(user.medicalHistory.allergies);
      setCurrentMedications(user.medicalHistory.currentMedications);
      setFamilyHistory(user.medicalHistory.familyHistory);
      setImmunizations(user.medicalHistory.immunizations || '');
      setLifestyle(user.medicalHistory.lifestyle || '');
      setChronicConditions(user.medicalHistory.chronicConditions || '');
      setBloodGroup(user.medicalHistory.bloodGroup || '');
      setHeight(user.medicalHistory.height || '');
    }
    if (user) {
      fetchPastConsultations();
      fetchVitals();
      fetchSecondaryOpinions();
      fetchAppointments();
      fetchSlots();
      fetchDoctors();
    }
    if (user?.role === 'doctor') {
      fetchDoctorConsultations();
      fetchDoctorSecondaryOpinions();
      fetchDoctorFeedback();
    }
  }, [user]);

  const fetchDoctorConsultations = async () => {
    try {
      const res = await fetch(`/api/doctor/consultations?specialization=${user?.specialization || ''}`);
      if (res.ok) {
        const data = await res.json();
        setDoctorConsultations(data);
      }
    } catch (err) {
      console.error('Failed to fetch doctor consultations', err);
    }
  };

  const fetchDoctorSecondaryOpinions = async () => {
    try {
      const res = await fetch('/api/doctor/secondary-opinions');
      if (res.ok) {
        const data = await res.json();
        setDoctorSecondaryOpinions(data);
      }
    } catch (err) {
      console.error('Failed to fetch doctor secondary opinions', err);
    }
  };

  const fetchDoctorFeedback = async () => {
    if (!user || user.role !== 'doctor') return;
    try {
      // For mock purposes, we use doc-1, doc-2 etc. 
      // In a real app, doctor would have a doctorId linked to their user account.
      // Let's assume the doctor's name matches one of our profiles for now or just fetch all for demo.
      const doctorProfile = doctors.find(d => d.name === user.name);
      if (doctorProfile) {
        const res = await fetch(`/api/feedback/doctor/${doctorProfile.id}`);
        if (res.ok) {
          const data = await res.json();
          setAllDoctorFeedback(data);
        }
      }
    } catch (err) {
      console.error('Failed to fetch doctor feedback', err);
    }
  };

  const submitPrescription = async (consultationId: number) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/doctor/consultations/${consultationId}/prescribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          prescription: doctorPrescription, 
          labs: doctorLabs,
          advice: doctorAdvice,
          remarks: doctorRemarks,
          diagnosis: editedDiagnosis || selectedConsultation.diagnosis
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess('Prescription submitted successfully!');
        setSelectedConsultation(null);
        setDoctorPrescription('');
        setDoctorLabs('');
        setDoctorAdvice('');
        setDoctorRemarks('');
        setEditedDiagnosis('');
        setIsEditingDiagnosis(false);
        fetchDoctorConsultations();
      } else {
        setError(data.error || 'Failed to submit prescription');
      }
    } catch (err) {
      setError('Connection error');
    } finally {
      setLoading(false);
    }
  };

  const submitSecondaryOpinionReview = async (opinionId: number) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/doctor/secondary-opinions/${opinionId}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ remarks: secondaryOpinionRemarks }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess('Secondary opinion review submitted!');
        setSelectedSecondaryOpinion(null);
        setSecondaryOpinionRemarks('');
        fetchDoctorSecondaryOpinions();
      } else {
        setError(data.error || 'Failed to submit review');
      }
    } catch (err) {
      setError('Connection error');
    } finally {
      setLoading(false);
    }
  };

  const fetchSecondaryOpinions = async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/secondary-opinions/${user.patientId}`);
      if (res.ok) {
        const data = await res.json();
        setSecondaryOpinions(data);
      }
    } catch (err) {
      console.error('Failed to fetch secondary opinions', err);
    }
  };

  const fetchSlots = async () => {
    try {
      const res = await fetch('/api/slots');
      if (res.ok) {
        const data = await res.json();
        setAvailableSlots(data);
      }
    } catch (err) {
      console.error('Failed to fetch slots', err);
    }
  };

  const fetchAppointments = async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/appointments/${user.patientId}`);
      if (res.ok) {
        const data = await res.json();
        setAppointments(data);
      }
    } catch (err) {
      console.error('Failed to fetch appointments', err);
    }
  };

  const fetchDoctors = async () => {
    try {
      const res = await fetch('/api/doctors');
      if (res.ok) {
        const data = await res.json();
        setDoctors(data);
      }
    } catch (err) {
      console.error('Failed to fetch doctors', err);
    }
  };

  const fetchReviewsForDoctor = async (doctorId: string) => {
    try {
      const res = await fetch(`/api/feedback/doctor/${doctorId}`);
      if (res.ok) {
        const data = await res.json();
        setCurrentDoctorReviews(data);
      }
    } catch (err) {
      console.error('Failed to fetch reviews', err);
    }
  };

  const submitFeedback = async () => {
    if (!user || !selectedAppointmentForFeedback) return;
    setLoading(true);
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appointmentId: selectedAppointmentForFeedback.id,
          patientId: user.patientId,
          doctorId: selectedAppointmentForFeedback.slot.doctorId,
          rating: feedbackRating,
          comment: feedbackComment
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess('Thank you for your feedback!');
        setShowFeedbackModal(false);
        setSelectedAppointmentForFeedback(null);
        setFeedbackRating(5);
        setFeedbackComment('');
        fetchAppointments();
        fetchDoctors();
      } else {
        setError(data.error || 'Failed to submit feedback');
      }
    } catch (err) {
      setError('Connection error');
    } finally {
      setLoading(false);
    }
  };

  const bookAppointment = async (slotId: string) => {
    if (!user || !currentConsultationId) return;
    setLoading(true);
    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: user.patientId,
          slotId,
          consultationId: currentConsultationId
        })
      });
      if (res.ok) {
        setSuccess('Appointment scheduled successfully!');
        setShowScheduling(false);
        fetchAppointments();
        fetchPastConsultations();
      } else {
        setError('Failed to schedule appointment');
      }
    } catch (err) {
      setError('Connection error');
    } finally {
      setLoading(false);
    }
  };

  const fetchVitals = async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/vitals/${user.patientId}`);
      if (!res.ok) {
        const text = await res.text();
        console.error(`Vitals fetch failed: ${res.status}`, text);
        return;
      }
      const data = await res.json();
      setVitals(data);
    } catch (err) {
      console.error('Failed to fetch vitals', err);
    }
  };

  const resetConsultation = () => {
    setPresentComplaint('');
    setPastComplaint('');
    setChronicCondition('');
    setDrugHistory('');
    setDiagnosis('');
    setAttachments([]);
    setShowPayment(false);
    setIsPaid(false);
    setCurrentConsultationId(null);
    setSelectedRegion(null);
    setSelectedSubSite(null);
    setBristolScale(null);
    setSuccess('Consultation form cleared.');
  };

  const fetchPastConsultations = async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/patient/consultations/${user.patientId}`);
      if (!res.ok) {
        const text = await res.text();
        console.error(`Consultations fetch failed: ${res.status}`, text);
        return;
      }
      const data = await res.json();
      setPastConsultations(data);
    } catch (err) {
      console.error('Failed to fetch consultations', err);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    
    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/signup';
    const body = isLogin 
      ? { email, password } 
      : { email, password, name, age, sex, location, race, patientId, role, specialization: role === 'doctor' ? specialization : undefined };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (data.success) {
        setUser(data.patient);
      } else {
        setError(data.error || 'Authentication failed');
      }
    } catch (err) {
      setError('Connection error');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess('Reset link sent to your email (check server logs)');
      } else {
        setError(data.error || 'Failed to send reset link');
      }
    } catch (err) {
      setError('Connection error');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: resetToken, newPassword }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess('Password updated! You can now login.');
        setTimeout(() => {
          setResetToken(null);
          window.history.replaceState({}, document.title, "/");
          setIsLogin(true);
        }, 2000);
      } else {
        setError(data.error || 'Failed to reset password');
      }
    } catch (err) {
      setError('Connection error');
    } finally {
      setLoading(false);
    }
  };

  const saveMedicalHistory = async () => {
    if (!user) return;
    setLoading(true);
    setError('');
    setSuccess('');
    const medicalHistory = { 
      pastIllnesses, 
      surgeries, 
      allergies, 
      currentMedications, 
      familyHistory,
      immunizations,
      lifestyle,
      chronicConditions,
      bloodGroup,
      height
    };
    try {
      const res = await fetch('/api/patient/medical-history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user.email, medicalHistory }),
      });
      const data = await res.json();
      if (data.success) {
        setUser(data.patient);
        setSuccess('Medical history saved successfully');
      } else {
        setError(data.error || 'Failed to save history');
      }
    } catch (err) {
      setError('Connection error');
    } finally {
      setLoading(false);
    }
  };

  const generateDiagnosis = async () => {
    if (!user) return;
    setLoading(true);
    const diagnosisResult = await getDiagnosis({
      presentComplaint,
      pastComplaint,
      knownCase: chronicCondition,
      drugHistory,
      age: user.age,
      sex: user.sex,
      vitals: {
        heartRate,
        bpSys,
        bpDia,
        temp,
        spo2,
        weight: weightKg
      },
      attachments: attachments.map(a => ({ mimeType: a.mimeType, data: a.data }))
    });
    setDiagnosis(diagnosisResult || '');
    setLoading(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = (reader.result as string).split(',')[1];
        setAttachments(prev => [...prev, {
          mimeType: file.type,
          data: base64String,
          name: file.name
        }]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleHospitalSummaryUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      setHospitalSummary({
        mimeType: file.type,
        data: base64String,
        name: file.name
      });
    };
    reader.readAsDataURL(file);
  };

  const submitSecondaryOpinion = async () => {
    if (!user || !hospitalSummary) return;
    if (!isSecondaryOpinionPaid) {
      setShowSecondaryOpinionPayment(true);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/secondary-opinions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: user.patientId,
          hospitalSummary
        })
      });
      if (res.ok) {
        setSuccess('Secondary opinion request submitted successfully');
        setHospitalSummary(null);
        setIsSecondaryOpinionPaid(false);
        fetchSecondaryOpinions();
      } else {
        setError('Failed to submit request');
      }
    } catch (err) {
      setError('Connection error');
    } finally {
      setLoading(false);
    }
  };

  const handleSecondaryOpinionPayment = () => {
    setLoading(true);
    setTimeout(() => {
      setIsSecondaryOpinionPaid(true);
      setShowSecondaryOpinionPayment(false);
      setLoading(false);
      setSuccess('Payment successful! You can now submit your request.');
    }, 1500);
  };

  const addToPharmacy = (domain: string) => {
    setPharmacyCart(prev => [...prev, `${domain} Prescription Medicines`]);
    setSuccess(`Medicines for ${domain} added for Home Delivery!`);
    setTimeout(() => setSuccess(''), 3000);
  };

  const bookLabTest = (domain: string) => {
    setLabBookings(prev => [...prev, `${domain} Lab Investigations`]);
    setSuccess(`Home Sample Collection booked for ${domain} tests!`);
    setTimeout(() => setSuccess(''), 3000);
  };

  const handleCheckout = () => {
    if (!deliveryAddress) {
      setError('Please provide a delivery address');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setPharmacyCart([]);
      setLabBookings([]);
      setShowCheckout(false);
      setLoading(false);
      setSuccess('Order placed successfully! Delivery/Collection scheduled.');
      setActiveTab('consultation');
    }, 2000);
  };

  const importFromPrescription = () => {
    // First try to import from the latest reviewed consultation (doctor's prescription)
    const latestReviewed = pastConsultations.find(c => c.status === 'reviewed');
    
    if (latestReviewed) {
      // Try to find matching items in our constants
      const foundMeds = PHARMACY_ITEMS.filter(item => 
        latestReviewed.doctorPrescription.toLowerCase().includes(item.name.toLowerCase())
      ).map(i => i.name);
      
      const foundLabs = LAB_ITEMS.filter(item => 
        latestReviewed.doctorPrescription.toLowerCase().includes(item.name.toLowerCase())
      ).map(i => i.name);

      if (foundMeds.length > 0 || foundLabs.length > 0) {
        setPharmacyCart(prev => [...new Set([...prev, ...foundMeds])]);
        setLabBookings(prev => [...new Set([...prev, ...foundLabs])]);
        setSuccess(`Imported ${foundMeds.length} medicines and ${foundLabs.length} lab tests from doctor's prescription!`);
      } else {
        setDeliveryAddress(prev => prev + (prev ? '\n' : '') + "Items from doctor's prescription: " + latestReviewed.doctorPrescription);
        setSuccess('Doctor prescription items added to order notes!');
      }
      setTimeout(() => setSuccess(''), 3000);
      return;
    }

    // Fallback to AI diagnosis if no doctor review exists
    if (!diagnosis) {
      setError('No active prescription found to import from.');
      return;
    }
    try {
      const data = JSON.parse(diagnosis);
      const newMeds: string[] = [];
      const newLabs: string[] = [];
      let notes = "";
      
      data.domains.forEach((domain: any) => {
        // Try to find matching items in our constants from the prescription text
        const matchedMeds = PHARMACY_ITEMS.filter(item => 
          domain.prescription.toLowerCase().includes(item.name.toLowerCase())
        ).map(i => i.name);
        
        const matchedLabs = LAB_ITEMS.filter(item => 
          domain.prescription.toLowerCase().includes(item.name.toLowerCase())
        ).map(i => i.name);

        if (matchedMeds.length > 0) newMeds.push(...matchedMeds);
        if (matchedLabs.length > 0) newLabs.push(...matchedLabs);
        
        // Add the whole prescription to notes for completeness
        notes += `${domain.name}: ${domain.prescription}\n`;
      });

      if (newMeds.length > 0 || newLabs.length > 0) {
        setPharmacyCart(prev => [...new Set([...prev, ...newMeds])]);
        setLabBookings(prev => [...new Set([...prev, ...newLabs])]);
        setSuccess(`Successfully imported ${newMeds.length} items from diagnosis!`);
      } else {
        setDeliveryAddress(prev => prev + (prev ? '\n' : '') + "Prescribed items: " + notes);
        setSuccess('Prescription details added to order notes!');
      }
      setTimeout(() => setSuccess(''), 3000);
    } catch (e) {
      setError('Failed to parse prescription data.');
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleSpeak = async (text: string) => {
    if (isSpeaking) {
      audioElement?.pause();
      setIsSpeaking(false);
      return;
    }

    let speechText = text;
    try {
      const parsed = JSON.parse(text);
      speechText = `Primary Diagnosis: ${parsed.primaryDiagnosis}. ${parsed.summary}. Urgency level is ${parsed.urgency}. Recommended domains are ${parsed.domains.map((d: any) => d.name).join(', ')}.`;
    } catch (e) {
      // Not JSON, use as is
    }

    setLoading(true);
    const base64Audio = await getSpeechFromText(speechText);
    setLoading(false);

    if (base64Audio) {
      const audio = new Audio(`data:audio/mp3;base64,${base64Audio}`);
      setAudioElement(audio);
      audio.play();
      setIsSpeaking(true);
      audio.onended = () => setIsSpeaking(false);
    }
  };

  const renderDoctorsTab = () => {
    return (
      <section className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Users className="text-emerald-600" />
            Our Expert Doctors
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {doctors.map((doctor) => (
            <div key={doctor.id} className="bg-slate-50 border border-slate-100 rounded-2xl p-6 hover:shadow-md transition-all">
              <div className="flex gap-4 mb-4">
                <img 
                  src={doctor.imageUrl} 
                  alt={doctor.name} 
                  className="w-20 h-20 rounded-xl object-cover border-2 border-white shadow-sm"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <h3 className="font-bold text-slate-800 text-lg">{doctor.name}</h3>
                  <p className="text-emerald-600 font-semibold text-sm">{doctor.specialty}</p>
                  <div className="flex items-center gap-1 mt-1">
                    <span className="text-amber-400">★</span>
                    <span className="text-xs font-bold text-slate-700">{doctor.rating}</span>
                    <span className="text-xs text-slate-400 ml-2">{doctor.experience} Exp.</span>
                  </div>
                </div>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed mb-6 line-clamp-3">
                {doctor.bio}
              </p>
              <div className="flex items-center justify-between">
                <button 
                  onClick={() => {
                    setActiveTab('consultation');
                    // Scroll to top or something?
                  }}
                  className="text-emerald-600 font-bold text-sm hover:underline"
                >
                  Book Consultation
                </button>
                <div className="flex gap-2">
                  <button 
                    onClick={async () => {
                      setSelectedDoctorForReviews(doctor);
                      await fetchReviewsForDoctor(doctor.id);
                      setShowReviewsModal(true);
                    }}
                    className="text-slate-500 font-bold text-sm hover:underline"
                  >
                    View Reviews
                  </button>
                  <span className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded text-[10px] font-bold uppercase">Available Today</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  };

  const renderDoctorDashboard = () => {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Doctor Dashboard</h2>
            <p className="text-slate-500 text-sm">Review patient consultations and secondary opinions</p>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => {
                fetchDoctorConsultations();
                fetchDoctorSecondaryOpinions();
              }}
              className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all"
            >
              <Clock size={20} />
            </button>
          </div>
        </div>

        <div className="flex p-1 bg-slate-100 rounded-xl w-fit">
          <button 
            onClick={() => setDoctorTab('consultations')}
            className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${doctorTab === 'consultations' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Consultations ({doctorConsultations.filter(c => c.status === 'pending').length})
          </button>
          <button 
            onClick={() => setDoctorTab('secondary-opinions')}
            className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${doctorTab === 'secondary-opinions' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Secondary Opinions ({doctorSecondaryOpinions.filter(o => o.status === 'pending').length})
          </button>
          <button 
            onClick={() => setDoctorTab('feedback')}
            className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${doctorTab === 'feedback' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Patient Feedback ({allDoctorFeedback.length})
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6">
          {doctorTab === 'consultations' ? (
            doctorConsultations.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-200">
                <p className="text-slate-400">No consultations found</p>
              </div>
            ) : (
              doctorConsultations.map((consultation) => (
                <div key={consultation.id} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-all">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-600 font-bold">
                        {consultation.patient?.name?.charAt(0) || 'P'}
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-800">{consultation.patient?.name || 'Unknown Patient'}</h3>
                        <p className="text-xs text-slate-500">ID: {consultation.patientId} • {new Date(consultation.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${consultation.status === 'reviewed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                      {consultation.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div className="bg-slate-50 p-4 rounded-xl">
                      <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Present Complaint</h4>
                      <p className="text-sm text-slate-700">{consultation.complaints.presentComplaint}</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl">
                      <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Provisional Diagnosis</h4>
                      <p className="text-sm text-slate-700">{consultation.diagnosis ? (
                        (() => {
                          try {
                            return JSON.parse(consultation.diagnosis).primaryDiagnosis;
                          } catch (e) {
                            return consultation.diagnosis;
                          }
                        })()
                      ) : 'N/A'}</p>
                    </div>
                  </div>

                  {consultation.status === 'pending' ? (
                    <button 
                      onClick={() => setSelectedConsultation(consultation)}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl transition-all"
                    >
                      Review & Prescribe
                    </button>
                  ) : (
                    <div className="space-y-4">
                      <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100">
                        <h4 className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest mb-2">Doctor's Prescription</h4>
                        <p className="text-sm text-slate-700 whitespace-pre-wrap">{consultation.doctorPrescription}</p>
                      </div>
                      {consultation.doctorRemarks && (
                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Doctor's Remarks</h4>
                          <p className="text-sm text-slate-700">{consultation.doctorRemarks}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))
            )
          ) : doctorTab === 'secondary-opinions' ? (
            doctorSecondaryOpinions.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-200">
                <p className="text-slate-400">No secondary opinion requests found</p>
              </div>
            ) : (
              doctorSecondaryOpinions.map((opinion) => (
                <div key={opinion.id} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-all">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold">
                        {opinion.patient?.name?.charAt(0) || 'P'}
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-800">{opinion.patient?.name || 'Unknown Patient'}</h3>
                        <p className="text-xs text-slate-500">ID: {opinion.patientId} • {new Date(opinion.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${opinion.status === 'reviewed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                      {opinion.status}
                    </span>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-xl mb-6">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Hospital Summary / Case Details</h4>
                    <p className="text-sm text-slate-700 truncate">{opinion.hospitalSummary?.name || 'Summary Document Provided'}</p>
                    <button 
                      onClick={() => {
                        const win = window.open();
                        win?.document.write(`<iframe src="${opinion.hospitalSummary?.data}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
                      }}
                      className="mt-2 text-xs text-emerald-600 font-bold hover:underline flex items-center gap-1"
                    >
                      <FileText size={12} />
                      View Document
                    </button>
                  </div>

                  {opinion.status === 'pending' ? (
                    <button 
                      onClick={() => setSelectedSecondaryOpinion(opinion)}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition-all"
                    >
                      Provide Expert Opinion
                    </button>
                  ) : (
                    <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100">
                      <h4 className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest mb-2">Expert Review</h4>
                      <p className="text-sm text-slate-700 whitespace-pre-wrap">{opinion.doctorRemarks}</p>
                    </div>
                  )}
                </div>
              ))
            )
          ) : (
            allDoctorFeedback.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-200">
                <MessageSquare className="mx-auto text-slate-300 mb-4" size={48} />
                <p className="text-slate-400">No patient feedback received yet</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {allDoctorFeedback.map((fb) => (
                  <div key={fb.id} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-all">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 font-bold text-sm">
                          {fb.patientName?.charAt(0) || 'P'}
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-800 text-sm">{fb.patientName}</h4>
                          <p className="text-[10px] text-slate-400">{new Date(fb.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="flex gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star 
                            key={star} 
                            size={12} 
                            className={fb.rating >= star ? 'text-amber-400' : 'text-slate-200'} 
                            fill={fb.rating >= star ? 'currentColor' : 'none'} 
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-slate-600 italic leading-relaxed">"{fb.comment}"</p>
                  </div>
                ))}
              </div>
            )
          )}
        </div>

        {/* Scheduling Modal */}
        <AnimatePresence>
          {showScheduling && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              />
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl relative z-10 overflow-hidden max-h-[90vh] flex flex-col"
              >
                <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                  <h3 className="text-lg font-bold text-slate-800">Schedule Your Consultation</h3>
                  <button onClick={() => setShowScheduling(false)} className="p-2 hover:bg-slate-100 rounded-full">
                    <X size={20} className="text-slate-400" />
                  </button>
                </div>
                <div className="p-8 overflow-y-auto">
                  <p className="text-slate-500 mb-6">Select an available time slot with one of our healthcare providers.</p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {availableSlots.map((slot) => (
                      <button
                        key={slot.id}
                        onClick={() => setSelectedSlot(slot)}
                        className={`p-4 rounded-xl border transition-all text-left ${selectedSlot?.id === slot.id ? 'border-emerald-600 bg-emerald-50 ring-2 ring-emerald-100' : 'border-slate-100 hover:border-emerald-200 hover:bg-slate-50'}`}
                      >
                        <p className="font-bold text-slate-800">{slot.doctorName}</p>
                        <p className="text-sm text-slate-500">
                          {new Date(slot.startTime).toLocaleDateString()}
                        </p>
                        <p className="text-sm font-semibold text-emerald-600">
                          {new Date(slot.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(slot.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </button>
                    ))}
                  </div>

                  {selectedSlot && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-8 p-6 bg-emerald-50 rounded-2xl border border-emerald-100"
                    >
                      <div className="flex gap-4 items-start">
                        {doctors.find(d => d.id === selectedSlot.doctorId)?.imageUrl && (
                          <img 
                            src={doctors.find(d => d.id === selectedSlot.doctorId)?.imageUrl} 
                            alt="Doctor" 
                            className="w-16 h-16 rounded-xl object-cover border-2 border-white shadow-sm"
                            referrerPolicy="no-referrer"
                          />
                        )}
                        <div>
                          <h4 className="font-bold text-slate-800">
                            {selectedSlot.doctorName}
                          </h4>
                          <p className="text-xs text-emerald-600 font-bold uppercase tracking-wider">
                            {doctors.find(d => d.id === selectedSlot.doctorId)?.specialty || 'General Physician'}
                          </p>
                          <p className="text-sm text-slate-600 mt-2 line-clamp-2 italic">
                            "{doctors.find(d => d.id === selectedSlot.doctorId)?.bio}"
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </div>
                <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-4">
                  <button 
                    onClick={() => setShowScheduling(false)}
                    className="flex-1 py-3 text-slate-600 font-bold hover:bg-slate-200 rounded-xl transition-all"
                  >
                    Skip for Now
                  </button>
                  <button 
                    onClick={() => selectedSlot && bookAppointment(selectedSlot.id)}
                    disabled={loading || !selectedSlot}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-emerald-100 disabled:opacity-50"
                  >
                    {loading ? 'Scheduling...' : 'Confirm Appointment'}
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Reviews Modal */}
        <AnimatePresence>
          {showReviewsModal && selectedDoctorForReviews && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowReviewsModal(false)}
                className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              />
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white w-full max-w-lg rounded-2xl shadow-2xl relative z-10 overflow-hidden flex flex-col max-h-[80vh]"
              >
                <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-slate-800">Reviews for {selectedDoctorForReviews.name}</h3>
                    <div className="flex items-center gap-1 mt-1">
                      <Star size={14} className="text-amber-400" fill="currentColor" />
                      <span className="text-sm font-bold text-slate-700">{selectedDoctorForReviews.rating}</span>
                      <span className="text-xs text-slate-400 ml-1">({currentDoctorReviews.length} reviews)</span>
                    </div>
                  </div>
                  <button onClick={() => setShowReviewsModal(false)} className="p-2 hover:bg-slate-100 rounded-full">
                    <X size={20} className="text-slate-400" />
                  </button>
                </div>
                <div className="p-6 overflow-y-auto space-y-4">
                  {currentDoctorReviews.length === 0 ? (
                    <div className="text-center py-12">
                      <MessageSquare className="mx-auto text-slate-200 mb-4" size={48} />
                      <p className="text-slate-500">No reviews yet for this doctor.</p>
                    </div>
                  ) : (
                    currentDoctorReviews.map((fb) => (
                      <div key={fb.id} className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 font-bold text-xs">
                              {fb.patientName?.charAt(0) || 'P'}
                            </div>
                            <h4 className="font-bold text-slate-800 text-sm">{fb.patientName}</h4>
                          </div>
                          <div className="flex gap-0.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star 
                                key={star} 
                                size={10} 
                                className={fb.rating >= star ? 'text-amber-400' : 'text-slate-200'} 
                                fill={fb.rating >= star ? 'currentColor' : 'none'} 
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-sm text-slate-600 italic">"{fb.comment}"</p>
                        <p className="text-[10px] text-slate-400 mt-2">{new Date(fb.createdAt).toLocaleDateString()}</p>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Feedback Modal */}
        <AnimatePresence>
          {showFeedbackModal && selectedAppointmentForFeedback && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowFeedbackModal(false)}
                className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              />
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white w-full max-w-md rounded-2xl shadow-2xl relative z-10 overflow-hidden flex flex-col"
              >
                <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                  <h3 className="text-lg font-bold text-slate-800">Consultation Feedback</h3>
                  <button onClick={() => setShowFeedbackModal(false)} className="p-2 hover:bg-slate-100 rounded-full">
                    <X size={20} className="text-slate-400" />
                  </button>
                </div>
                <div className="p-8 space-y-6">
                  <div className="text-center">
                    <p className="text-slate-500 mb-4">How was your experience with {selectedAppointmentForFeedback.slot?.doctorName}?</p>
                    <div className="flex justify-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button 
                          key={star}
                          onClick={() => setFeedbackRating(star)}
                          className={`p-1 transition-all ${feedbackRating >= star ? 'text-amber-400 scale-110' : 'text-slate-200 hover:text-amber-200'}`}
                        >
                          <Star size={32} fill={feedbackRating >= star ? 'currentColor' : 'none'} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Share your experience</label>
                    <textarea 
                      value={feedbackComment}
                      onChange={(e) => setFeedbackComment(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm outline-none focus:ring-2 focus:ring-emerald-500 h-32 resize-none"
                      placeholder="What did you like? What could be improved?"
                    />
                  </div>

                  <button 
                    onClick={submitFeedback}
                    disabled={loading || !feedbackComment}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-emerald-100 disabled:opacity-50"
                  >
                    {loading ? 'Submitting...' : 'Submit Feedback'}
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Symptom Details Sidebar */}
        <AnimatePresence>
          {showSymptomSidebar && selectedRegion && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowSymptomSidebar(false)}
                className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[60]"
              />
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-white shadow-2xl z-[70] flex flex-col"
              >
                <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                  <div>
                    <h3 className="text-lg font-bold text-slate-800">Select Exact Site</h3>
                    <p className="text-xs text-slate-500">Region: {ANATOMICAL_REGIONS.find(r => r.id === selectedRegion)?.name}</p>
                  </div>
                  <button onClick={() => setShowSymptomSidebar(false)} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
                    <X size={20} className="text-slate-400" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-8">
                  {/* Anatomical Picture / 3D Model */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">3D Anatomical Map</h4>
                    <div className="relative rounded-2xl overflow-hidden border border-slate-200 aspect-square bg-slate-100 shadow-inner">
                      {ANATOMICAL_REGIONS.find(r => r.id === selectedRegion)?.modelUrl ? (
                        /* @ts-ignore */
                        <model-viewer
                          src={ANATOMICAL_REGIONS.find(r => r.id === selectedRegion)?.modelUrl}
                          alt="3D Anatomy Model"
                          auto-rotate
                          camera-controls
                          shadow-intensity="1"
                          style={{ width: '100%', height: '100%', backgroundColor: '#f8fafc' }}
                        /* @ts-ignore */
                        ></model-viewer>
                      ) : (
                        <img 
                          src={ANATOMICAL_REGIONS.find(r => r.id === selectedRegion)?.image} 
                          alt="Anatomy" 
                          className="w-full h-full object-cover transform hover:scale-110 transition-transform duration-700"
                          referrerPolicy="no-referrer"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex flex-col justify-end p-5 pointer-events-none">
                        <p className="text-white text-sm font-bold mb-1">Interactive 3D View</p>
                        <p className="text-white/80 text-[10px] italic">Rotate and zoom to inspect the area. Tap sub-sites below to mark pain.</p>
                      </div>
                    </div>
                  </div>

                  {/* Sub-sites */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Specific Locations</h4>
                    <div className="grid grid-cols-2 gap-3">
                      {ANATOMICAL_REGIONS.find(r => r.id === selectedRegion)?.subSites.map((site) => (
                        <button
                          key={site}
                          onClick={() => setSelectedSubSite(site)}
                          className={`p-4 rounded-xl border text-sm font-bold transition-all text-left ${selectedSubSite === site ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-100' : 'bg-white border-slate-200 text-slate-600 hover:border-emerald-300'}`}
                        >
                          {site}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Special Scales (e.g. Bristol) */}
                  {ANATOMICAL_REGIONS.find(r => r.id === selectedRegion)?.scale === 'bristol' && (
                    <div className="space-y-4 pt-4 border-t border-slate-100">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Bristol Stool Chart</h4>
                        <span className="text-[10px] bg-amber-100 text-amber-700 px-2 py-0.5 rounded font-bold">Standard Scale</span>
                      </div>
                      <p className="text-xs text-slate-500 leading-relaxed">If you are experiencing constipation or digestive issues, please select your stool type:</p>
                      <div className="space-y-2">
                        {BRISTOL_STOOL_CHART.map((item) => (
                          <button
                            key={item.type}
                            onClick={() => setBristolScale(item.type)}
                            className={`w-full flex items-center gap-4 p-3 rounded-xl border transition-all text-left ${bristolScale === item.type ? 'bg-amber-50 border-amber-500 shadow-sm' : 'bg-white border-slate-100 hover:border-amber-200'}`}
                          >
                            <img src={item.image} alt={`Type ${item.type}`} className="w-12 h-12 rounded-lg object-cover border border-slate-200" referrerPolicy="no-referrer" />
                            <div className="flex-1">
                              <p className="text-xs font-bold text-slate-800">Type {item.type}</p>
                              <p className="text-[10px] text-slate-500 leading-tight">{item.description}</p>
                            </div>
                            {bristolScale === item.type && <CheckCircle size={16} className="text-amber-500" />}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-6 border-t border-slate-100 bg-slate-50">
                  <button
                    disabled={!selectedSubSite}
                    onClick={() => setShowSymptomSidebar(false)}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-emerald-100 flex items-center justify-center gap-2"
                  >
                    Confirm Selection
                    <ArrowRight size={18} />
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Prescription Modal */}
        <AnimatePresence>
          {selectedConsultation && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedConsultation(null)}
                className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              />
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl relative z-10 overflow-hidden max-h-[90vh] flex flex-col"
              >
                <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                  <h3 className="text-lg font-bold text-slate-800">Write Prescription</h3>
                  <button onClick={() => setSelectedConsultation(null)} className="p-2 hover:bg-slate-100 rounded-full">
                    <X size={20} className="text-slate-400" />
                  </button>
                </div>
                <div className="p-8 overflow-y-auto space-y-6">
                  {/* Patient Info for Doctor */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Patient Details</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-slate-500">Age/Sex:</span>
                        <span className="ml-2 font-semibold text-slate-800">{selectedConsultation.patient?.age} / {selectedConsultation.patient?.sex}</span>
                      </div>
                      <div>
                        <span className="text-slate-500">Blood Group:</span>
                        <span className="ml-2 font-semibold text-slate-800">{selectedConsultation.patient?.medicalHistory?.bloodGroup || 'N/A'}</span>
                      </div>
                    </div>
                    {selectedConsultation.patient?.medicalHistory?.chronicConditions && (
                      <div>
                        <span className="text-slate-500 text-sm">Chronic Conditions:</span>
                        <p className="text-sm font-semibold text-slate-800">{selectedConsultation.patient.medicalHistory.chronicConditions}</p>
                      </div>
                    )}
                  </div>

                  <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100">
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Provisional Diagnosis</h4>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => {
                            if (!isEditingDiagnosis) {
                              setEditedDiagnosis(selectedConsultation.diagnosis);
                            }
                            setIsEditingDiagnosis(!isEditingDiagnosis);
                          }}
                          className="text-[10px] bg-slate-600 text-white px-2 py-1 rounded hover:bg-slate-700 transition-colors font-bold flex items-center gap-1"
                        >
                          <Edit2 size={10} />
                          {isEditingDiagnosis ? 'Cancel Edit' : 'Edit Diagnosis'}
                        </button>
                        <button 
                          onClick={() => {
                            try {
                              const diag = JSON.parse(selectedConsultation.diagnosis);
                              setDoctorPrescription(prev => prev + (prev ? '\n\n' : '') + `Based on Diagnosis (${diag.primaryDiagnosis}):\n` + diag.summary);
                            } catch (e) {
                              setDoctorPrescription(prev => prev + (prev ? '\n\n' : '') + "Diagnosis: " + selectedConsultation.diagnosis);
                            }
                          }}
                          className="text-[10px] bg-emerald-600 text-white px-2 py-1 rounded hover:bg-emerald-700 transition-colors font-bold"
                        >
                          Copy to Prescription
                        </button>
                      </div>
                    </div>
                    {isEditingDiagnosis ? (
                      <textarea 
                        value={editedDiagnosis}
                        onChange={(e) => setEditedDiagnosis(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-emerald-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500 h-32"
                        placeholder="Edit the provisional diagnosis JSON or text..."
                      />
                    ) : (
                      <p className="text-sm text-slate-700">
                        {selectedConsultation.diagnosis ? (
                          (() => {
                            try {
                              return JSON.parse(selectedConsultation.diagnosis).primaryDiagnosis;
                            } catch (e) {
                              return selectedConsultation.diagnosis;
                            }
                          })()
                        ) : 'N/A'}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Medicine Prescription (Medicines & Dosage)</label>
                    <div className="relative">
                      <div className="flex gap-2 mb-2">
                        <div className="relative flex-1">
                          <Pill className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                          <input 
                            type="text"
                            value={medSearch}
                            onChange={(e) => {
                              const val = e.target.value;
                              setMedSearch(val);
                              if (val.length > 1) {
                                setFilteredMeds(MEDICINE_DATABASE.filter(m => 
                                  m.salt.toLowerCase().includes(val.toLowerCase()) || 
                                  m.brand.toLowerCase().includes(val.toLowerCase())
                                ));
                              } else {
                                setFilteredMeds([]);
                              }
                            }}
                            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                            placeholder="Search medicine by salt or brand..."
                          />
                          {filteredMeds.length > 0 && (
                            <div className="absolute z-20 top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl max-h-48 overflow-y-auto">
                              {filteredMeds.map((med, idx) => (
                                <button
                                  key={idx}
                                  onClick={() => {
                                    const entry = `Tab. ${med.brand} (${med.salt}) ${med.dosage} - ${med.frequency}`;
                                    setDoctorPrescription(prev => prev + (prev ? '\n' : '') + entry);
                                    setMedSearch('');
                                    setFilteredMeds([]);
                                  }}
                                  className="w-full px-4 py-2 text-left hover:bg-emerald-50 border-b border-slate-50 last:border-0 transition-colors"
                                >
                                  <div className="text-sm font-bold text-slate-800">{med.brand} <span className="text-xs font-normal text-slate-500">({med.salt})</span></div>
                                  <div className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider">{med.dosage} • {med.frequency}</div>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                      <textarea 
                        value={doctorPrescription}
                        onChange={(e) => setDoctorPrescription(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none h-32"
                        placeholder="e.g. Tab. Paracetamol 650mg - 1-0-1 for 3 days..."
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Lab Investigations</label>
                    <div className="relative">
                      <div className="flex gap-2 mb-2">
                        <div className="relative flex-1">
                          <Microscope className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                          <input 
                            type="text"
                            value={labSearch}
                            onChange={(e) => {
                              const val = e.target.value;
                              setLabSearch(val);
                              if (val.length > 1) {
                                setFilteredLabs(LAB_DATABASE.filter(l => 
                                  l.toLowerCase().includes(val.toLowerCase())
                                ));
                              } else {
                                setFilteredLabs([]);
                              }
                            }}
                            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                            placeholder="Search medical labs..."
                          />
                          {filteredLabs.length > 0 && (
                            <div className="absolute z-20 top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl max-h-48 overflow-y-auto">
                              {filteredLabs.map((lab, idx) => (
                                <button
                                  key={idx}
                                  onClick={() => {
                                    setDoctorLabs(prev => prev + (prev ? ', ' : '') + lab);
                                    setLabSearch('');
                                    setFilteredLabs([]);
                                  }}
                                  className="w-full px-4 py-2 text-left hover:bg-emerald-50 border-b border-slate-50 last:border-0 transition-colors text-sm font-medium text-slate-700"
                                >
                                  {lab}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                      <textarea 
                        value={doctorLabs}
                        onChange={(e) => setDoctorLabs(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none h-24"
                        placeholder="e.g. CBC, Thyroid Profile, HbA1c..."
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Advice & Instructions</label>
                    <textarea 
                      value={doctorAdvice}
                      onChange={(e) => setDoctorAdvice(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none h-24"
                      placeholder="e.g. Drink plenty of fluids, rest for 2 days..."
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Internal Remarks (Optional)</label>
                    <textarea 
                      value={doctorRemarks}
                      onChange={(e) => setDoctorRemarks(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none h-20"
                      placeholder="Internal notes for other doctors..."
                    />
                  </div>

                  {/* Doctor-Patient Chat Section */}
                  <div className="border-t border-slate-100 pt-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <MessageCircle size={14} className="text-emerald-600" />
                        Live Chat with Patient
                      </h4>
                      <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 uppercase tracking-wider">
                        <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                        Connected
                      </span>
                    </div>
                    
                    <div className="bg-slate-50 rounded-2xl border border-slate-100 h-48 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                      {doctorPatientChatMessages.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-2 opacity-60">
                          <MessageSquare size={32} />
                          <p className="text-xs font-medium italic">Start a conversation with the patient...</p>
                        </div>
                      ) : (
                        doctorPatientChatMessages.map((msg, idx) => (
                          <div key={idx} className={`flex ${msg.role === 'doctor' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[85%] p-3 rounded-xl text-xs shadow-sm ${
                              msg.role === 'doctor' 
                                ? 'bg-emerald-600 text-white rounded-tr-none' 
                                : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none'
                            }`}>
                              {msg.text}
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="flex gap-2">
                      <input 
                        type="text"
                        value={doctorPatientChatInput}
                        onChange={(e) => setDoctorPatientChatInput(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter' && doctorPatientChatInput.trim()) {
                            const newMsg = { role: 'doctor', text: doctorPatientChatInput, timestamp: new Date().toISOString() };
                            setDoctorPatientChatMessages(prev => [...prev, newMsg]);
                            setDoctorPatientChatInput('');
                          }
                        }}
                        placeholder="Type a message to the patient..."
                        className="flex-1 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                      />
                      <button 
                        onClick={() => {
                          if (!doctorPatientChatInput.trim()) return;
                          const newMsg = { role: 'doctor', text: doctorPatientChatInput, timestamp: new Date().toISOString() };
                          setDoctorPatientChatMessages(prev => [...prev, newMsg]);
                          setDoctorPatientChatInput('');
                        }}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white p-2 rounded-xl transition-all shadow-lg shadow-emerald-100"
                      >
                        <Send size={20} />
                      </button>
                    </div>
                  </div>
                </div>
                <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-4">
                  <button 
                    onClick={() => setSelectedConsultation(null)}
                    className="flex-1 py-3 text-slate-600 font-bold hover:bg-slate-200 rounded-xl transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => submitPrescription(selectedConsultation.id)}
                    disabled={loading || !doctorPrescription}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-emerald-100"
                  >
                    {loading ? 'Submitting...' : 'Submit Prescription'}
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Secondary Opinion Review Modal */}
        <AnimatePresence>
          {selectedSecondaryOpinion && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedSecondaryOpinion(null)}
                className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              />
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl relative z-10 overflow-hidden max-h-[90vh] flex flex-col"
              >
                <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                  <h3 className="text-lg font-bold text-slate-800">Expert Case Review</h3>
                  <button onClick={() => setSelectedSecondaryOpinion(null)} className="p-2 hover:bg-slate-100 rounded-full">
                    <X size={20} className="text-slate-400" />
                  </button>
                </div>
                <div className="p-8 overflow-y-auto space-y-6">
                  <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
                    <h4 className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest mb-2">Patient Details</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-slate-500">Name:</span>
                        <span className="ml-2 font-semibold text-slate-800">{selectedSecondaryOpinion.patient?.name}</span>
                      </div>
                      <div>
                        <span className="text-slate-500">Age/Sex:</span>
                        <span className="ml-2 font-semibold text-slate-800">{selectedSecondaryOpinion.patient?.age} / {selectedSecondaryOpinion.patient?.sex}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Hospital Summary</h4>
                    <p className="text-sm text-slate-700 mb-4">{selectedSecondaryOpinion.hospitalSummary?.name}</p>
                    <button 
                      onClick={() => {
                        const win = window.open();
                        win?.document.write(`<iframe src="${selectedSecondaryOpinion.hospitalSummary?.data}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
                      }}
                      className="w-full py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
                    >
                      <FileText size={14} />
                      Open Full Document
                    </button>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Your Expert Opinion / Review</label>
                    <textarea 
                      value={secondaryOpinionRemarks}
                      onChange={(e) => setSecondaryOpinionRemarks(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none h-48"
                      placeholder="Provide your detailed analysis and recommendations based on the hospital summary..."
                    />
                  </div>
                </div>
                <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-4">
                  <button 
                    onClick={() => setSelectedSecondaryOpinion(null)}
                    className="flex-1 py-3 text-slate-600 font-bold hover:bg-slate-200 rounded-xl transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => submitSecondaryOpinionReview(selectedSecondaryOpinion.id)}
                    disabled={loading || !secondaryOpinionRemarks}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-indigo-100"
                  >
                    {loading ? 'Submitting...' : 'Submit Expert Review'}
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  const renderDiagnosis = () => {
    if (!diagnosis) return null;

    try {
      const data = JSON.parse(diagnosis);
      return (
        <div className="space-y-6">
          <div className="bg-slate-900 text-white p-8 rounded-2xl shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-6 opacity-10">
              <Activity size={120} />
            </div>
            <div className="relative z-10">
              <h3 className="text-emerald-400 text-xs font-bold uppercase tracking-[0.2em] mb-2">Provisional Diagnosis</h3>
              <h2 className="text-3xl font-bold mb-4 leading-tight">{data.primaryDiagnosis}</h2>
              <div className="flex items-center gap-4">
                <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${data.urgency === 'High' ? 'bg-red-500/20 text-red-400' : data.urgency === 'Medium' ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                  <ShieldAlert size={12} />
                  Urgency: {data.urgency}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 p-6 rounded-xl border border-slate-100">
            <p className="text-slate-700 leading-relaxed font-medium">{data.summary}</p>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {data.domains.map((domain: any, idx: number) => (
              <div key={idx} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all">
                <div className="bg-slate-900 p-4 flex items-center justify-between">
                  <h3 className="text-white font-bold flex items-center gap-2">
                    <Stethoscope size={18} className="text-emerald-400" />
                    {domain.name}
                  </h3>
                  <div className="flex items-center gap-1 text-emerald-400 font-bold text-sm">
                    <IndianRupee size={14} />
                    {domain.estimatedExpense}
                  </div>
                </div>
                <div className="p-6 space-y-4">
                  <div>
                    <h4 className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mb-1">Reason for Referral</h4>
                    <p className="text-sm text-slate-600">{domain.reason}</p>
                  </div>
                  
                  <div className="pt-4 border-t border-slate-100">
                    {!isPaid ? (
                      <div className="flex justify-between items-center">
                        <div>
                          <h4 className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mb-1">Consultation Fee</h4>
                          <p className="text-lg font-bold text-slate-900 flex items-center gap-1">
                            <IndianRupee size={16} />
                            {(() => {
                              const spec = DOCTOR_SPECIALTIES.find(s => domain.name.toLowerCase().includes(s.id) || domain.name.toLowerCase().includes(s.name.toLowerCase().split(' ')[0]));
                              return spec ? spec.fee : 300;
                            })()}
                          </p>
                        </div>
                        <button 
                          onClick={() => {
                            const spec = DOCTOR_SPECIALTIES.find(s => domain.name.toLowerCase().includes(s.id) || domain.name.toLowerCase().includes(s.name.toLowerCase().split(' ')[0]));
                            const fee = spec ? spec.fee : 300;
                            setIsPaid(true);
                            setSuccess(`Payment of ₹${fee} successful! Consultation booked.`);
                          }}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-xl font-bold transition-all shadow-lg shadow-emerald-100 flex items-center gap-2"
                        >
                          <CreditCard size={18} />
                          Pay & Book Consultation
                        </button>
                      </div>
                    ) : (
                      <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 flex items-start gap-3">
                        <Clock className="text-blue-600 mt-1" size={18} />
                        <div>
                          <p className="text-sm font-bold text-blue-900">Consultation Booked</p>
                          <p className="text-xs text-blue-700">A doctor will review your case and provide a detailed prescription soon. You will be notified once the doctor prescribes medicines and advice.</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    } catch (e) {
      return (
        <div className="prose prose-slate max-w-none bg-slate-50 p-6 rounded-xl border border-slate-100">
          <div className="text-slate-700 leading-relaxed">
            <ReactMarkdown>{diagnosis}</ReactMarkdown>
          </div>
        </div>
      );
    }
  };

  const handlePrescriptionScan = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setScanningPrescription(true);
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Data = (reader.result as string).split(',')[1];
        
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const response = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: [
            {
              parts: [
                { text: "Extract all medicine names from this prescription image. Return only the names separated by commas. If no medicines are found, say 'No medicines found'." },
                { inlineData: { mimeType: file.type, data: base64Data } }
              ]
            }
          ]
        });

        const extractedText = response.text;
        if (extractedText && extractedText !== 'No medicines found') {
          setDrugHistory(prev => prev ? `${prev}, ${extractedText}` : extractedText);
          setSuccess('Prescription scanned successfully!');
        } else {
          setError('Could not extract medicine names. Please try a clearer photo.');
        }
        setScanningPrescription(false);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error('Scan error:', err);
      setError('Failed to scan prescription. Please try again.');
      setScanningPrescription(false);
    }
  };

  const visualSymptoms = [
    { id: 'headache', name: 'Headache', icon: '🤕' },
    { id: 'fever', name: 'Fever', icon: '🤒' },
    { id: 'cough', name: 'Cough', icon: '😷' },
    { id: 'stomach', name: 'Stomach Ache', icon: '🤢' },
    { id: 'pain', name: 'Body Pain', icon: '😫' },
    { id: 'dizzy', name: 'Dizzy', icon: '😵' },
    { id: 'sore-throat', name: 'Sore Throat', icon: '😫' },
    { id: 'nausea', name: 'Nausea', icon: '🤮' },
    { id: 'weakness', name: 'Weakness', icon: '😴' },
    { id: 'itching', name: 'Itching', icon: '🦟' },
  ];

  const addVisualSymptom = (symptom: string) => {
    setPresentComplaint(prev => prev ? `${prev}, ${symptom}` : symptom);
  };

  const startListening = (setter: (val: string) => void) => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setter(transcript);
    };

    recognition.start();
  };

  const saveVitals = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    try {
      const res = await fetch('/api/vitals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: user.patientId,
          heartRate,
          bloodPressureSys: bpSys,
          bloodPressureDia: bpDia,
          temperature: temp,
          oxygenLevel: spo2,
          weight: weightKg
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess('Vitals recorded successfully');
        fetchVitals();
        // Reset form
        setHeartRate(0);
        setBpSys(0);
        setBpDia(0);
        setTemp(0);
        setSpo2(0);
        setWeightKg(0);
      } else {
        setError(data.error || 'Failed to save vitals');
      }
    } catch (err) {
      setError('Connection error');
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    if (!user) return;
    setLoading(true);
    // Simulate payment process
    setTimeout(async () => {
      setIsPaid(true);
      setShowPayment(false);
      
      try {
        const res = await fetch('/api/consultations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            patientId: user.patientId,
            diagnosis: diagnosis,
            complaints: { presentComplaint, pastComplaint, chronicCondition, drugHistory },
            anatomicalSite: selectedRegion && selectedSubSite ? { region: selectedRegion, subSite: selectedSubSite } : undefined,
            medicalScale: bristolScale ? { type: 'bristol', value: bristolScale, label: BRISTOL_STOOL_CHART.find(b => b.type === bristolScale)?.description } : undefined,
            attachments: attachments.map(a => ({ mimeType: a.mimeType, data: a.data })),
            paymentStatus: 'paid'
          })
        });
        const data = await res.json();
        if (data.success) {
          setCurrentConsultationId(data.consultation.id);
          setShowScheduling(true);
          fetchSlots();
        }
      } catch (err) {
        console.error('Failed to save consultation', err);
      } finally {
        setLoading(false);
      }
    }, 2000);
  };

  if (resetToken) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4 font-sans">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden border border-slate-100"
        >
          <div className="bg-emerald-600 p-8 text-center">
            <h1 className="text-2xl font-bold text-white">Reset Password</h1>
            <p className="text-emerald-50 text-sm mt-2">Enter your new password below</p>
          </div>
          <div className="p-8">
            <form onSubmit={handleResetPassword} className="space-y-4">
              {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">{error}</div>}
              {success && <div className="bg-emerald-50 text-emerald-600 p-3 rounded-lg text-sm">{success}</div>}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">New Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input 
                    type="password" 
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                    placeholder="••••••••"
                  />
                </div>
              </div>
              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-lg transition-all flex items-center justify-center gap-2"
              >
                {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Update Password'}
              </button>
            </form>
          </div>
        </motion.div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4 font-sans">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden border border-slate-100"
        >
          <div className="bg-emerald-600 p-8 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-full mb-4 backdrop-blur-sm">
              <Stethoscope className="text-white w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold text-white">AapkaDoctor</h1>
            <p className="text-emerald-50 text-sm mt-1">Aapki bimari Aapke Doctor ki zimmedari</p>
          </div>

          <div className="p-8">
            {!showForgotPassword ? (
              <>
                <div className="flex mb-8 bg-slate-100 p-1 rounded-lg">
                  <button 
                    onClick={() => { setIsLogin(true); setError(''); setSuccess(''); }}
                    className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${isLogin ? 'bg-white shadow-sm text-emerald-600' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    Login
                  </button>
                  <button 
                    onClick={() => { setIsLogin(false); setError(''); setSuccess(''); }}
                    className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${!isLogin ? 'bg-white shadow-sm text-emerald-600' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    Create Account
                  </button>
                </div>

                <form onSubmit={handleAuth} className="space-y-4">
                  {error && (
                    <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm flex items-center gap-2">
                      <AlertCircle size={16} />
                      {error}
                    </div>
                  )}

                  {!isLogin && (
                    <>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Account Type</label>
                        <div className="flex gap-4">
                          <button 
                            type="button"
                            onClick={() => setRole('patient')}
                            className={`flex-1 py-2 text-sm font-medium rounded-lg border transition-all ${role === 'patient' ? 'bg-emerald-50 border-emerald-500 text-emerald-700' : 'bg-white border-slate-200 text-slate-500'}`}
                          >
                            Patient
                          </button>
                          <button 
                            type="button"
                            onClick={() => setRole('doctor')}
                            className={`flex-1 py-2 text-sm font-medium rounded-lg border transition-all ${role === 'doctor' ? 'bg-emerald-50 border-emerald-500 text-emerald-700' : 'bg-white border-slate-200 text-slate-500'}`}
                          >
                            Doctor
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Full Name</label>
                          <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input 
                              type="text" 
                              required
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                              placeholder="John Doe"
                            />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Patient ID</label>
                          <div className="relative">
                            <ClipboardList className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input 
                              type="text" 
                              required
                              value={patientId}
                              onChange={(e) => setPatientId(e.target.value)}
                              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                              placeholder="P-12345"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Age</label>
                          <input 
                            type="number" 
                            required
                            value={age || ''}
                            onChange={(e) => setAge(parseInt(e.target.value))}
                            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Sex</label>
                          <select 
                            value={sex}
                            onChange={(e) => setSex(e.target.value)}
                            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                          >
                            <option>Male</option>
                            <option>Female</option>
                            <option>Other</option>
                          </select>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Location</label>
                        <input 
                          type="text" 
                          required
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                          className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                          placeholder="City, Country"
                        />
                      </div>

                      {role === 'doctor' && (
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Specialization</label>
                          <select 
                            value={specialization}
                            onChange={(e) => setSpecialization(e.target.value)}
                            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                          >
                            {DOCTOR_SPECIALTIES.map(spec => (
                              <option key={spec.id} value={spec.name}>{spec.name}</option>
                            ))}
                          </select>
                        </div>
                      )}
                    </>
                  )}

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input 
                        type="email" 
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                        placeholder="name@example.com"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input 
                        type="password" 
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                        placeholder="••••••••"
                      />
                    </div>
                  </div>

                  {isLogin && (
                    <div className="text-right">
                      <button 
                        type="button"
                        onClick={() => { setShowForgotPassword(true); setError(''); setSuccess(''); }}
                        className="text-xs text-emerald-600 hover:text-emerald-700 font-semibold"
                      >
                        Forgot Password?
                      </button>
                    </div>
                  )}

                  <button 
                    type="submit" 
                    disabled={loading}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-lg transition-all flex items-center justify-center gap-2 mt-4 shadow-lg shadow-emerald-200 disabled:opacity-70"
                  >
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        {isLogin ? 'Login' : 'Create Account'}
                        <ArrowRight size={18} />
                      </>
                    )}
                  </button>
                </form>
              </>
            ) : (
              <div className="space-y-6">
                <div className="text-center">
                  <h2 className="text-xl font-bold text-slate-800">Forgot Password</h2>
                  <p className="text-slate-500 text-sm mt-1">Enter your email to receive a reset link</p>
                </div>
                <form onSubmit={handleForgotPassword} className="space-y-4">
                  {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">{error}</div>}
                  {success && <div className="bg-emerald-50 text-emerald-600 p-3 rounded-lg text-sm">{success}</div>}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input 
                        type="email" 
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                        placeholder="name@example.com"
                      />
                    </div>
                  </div>
                  <button 
                    type="submit" 
                    disabled={loading}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-lg transition-all flex items-center justify-center gap-2"
                  >
                    {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Send Reset Link'}
                  </button>
                  <button 
                    type="button"
                    onClick={() => { setShowForgotPassword(false); setError(''); setSuccess(''); }}
                    className="w-full text-slate-400 hover:text-slate-600 text-sm font-medium"
                  >
                    Back to Login
                  </button>
                </form>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans">
      {/* Specialization Selection Modal for Doctors */}
      <AnimatePresence>
        {showSpecializationModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/80 backdrop-blur-md"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-md rounded-3xl shadow-2xl relative z-10 overflow-hidden p-8 text-center"
            >
              <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Stethoscope className="text-emerald-600" size={40} />
              </div>
              <h2 className="text-2xl font-bold text-slate-800 mb-2">Select Your Specialization</h2>
              <p className="text-slate-500 mb-8">Please select your medical specialization to receive relevant consultation requests.</p>
              
              <div className="grid grid-cols-1 gap-3 max-h-64 overflow-y-auto pr-2 mb-8">
                {DOCTOR_SPECIALTIES.map(spec => (
                  <button
                    key={spec.id}
                    onClick={() => setSelectedBranchForDashboard(spec)}
                    disabled={loading}
                    className="w-full py-3 px-4 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 font-bold hover:bg-emerald-50 hover:border-emerald-200 transition-all text-left flex items-center justify-between group"
                  >
                    {spec.name}
                    <ChevronRight size={18} className="text-slate-300 group-hover:text-emerald-400 transition-colors" />
                  </button>
                ))}
              </div>

              <div className="mt-4 p-4 bg-indigo-50 border border-indigo-100 rounded-2xl">
                <h3 className="text-sm font-bold text-indigo-800 mb-1">Special Offer: All Branches</h3>
                <p className="text-xs text-indigo-600 mb-3">Take consultations for all branches together and get a 20% discount on platform fees!</p>
                <button
                  onClick={() => {
                    setIsAllBranchesSelected(true);
                    updateSpecialization('All Branches (Multi-Specialty)');
                  }}
                  disabled={loading}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-indigo-100"
                >
                  Select All Branches (20% Off)
                </button>
              </div>
              
              {loading && (
                <div className="flex items-center justify-center gap-2 text-emerald-600 font-bold">
                  <RefreshCw className="animate-spin" size={20} />
                  Updating...
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Branch Dashboard Modal */}
      <AnimatePresence>
        {selectedBranchForDashboard && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedBranchForDashboard(null)}
              className="absolute inset-0 bg-slate-900/80 backdrop-blur-md"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl relative z-10 overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-emerald-50">
                <div className="flex items-center gap-3">
                  <div className="bg-emerald-600 p-2 rounded-lg text-white">
                    <Stethoscope size={20} />
                  </div>
                  <h2 className="text-xl font-bold text-slate-800">{selectedBranchForDashboard.name} Dashboard</h2>
                </div>
                <button onClick={() => setSelectedBranchForDashboard(null)} className="p-2 hover:bg-emerald-100 rounded-full text-emerald-600 transition-colors">
                  <X size={20} />
                </button>
              </div>
              
              <div className="p-8 overflow-y-auto space-y-6">
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Consultation Fee</p>
                    <p className="text-2xl font-bold text-emerald-600">₹{selectedBranchForDashboard.fee}</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Active Cases</p>
                    <p className="text-2xl font-bold text-slate-800">12</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Avg. Rating</p>
                    <p className="text-2xl font-bold text-slate-800">4.8/5</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Branch Overview</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    This dashboard provides a comprehensive overview of the {selectedBranchForDashboard.name} branch. 
                    As a specialist in this field, you will handle cases related to {selectedBranchForDashboard.name.toLowerCase()}. 
                    You can manage appointments, review patient history, and provide prescriptions directly from this panel.
                  </p>
                </div>

                <div className="bg-emerald-50 p-6 rounded-2xl border border-emerald-100">
                  <h3 className="text-sm font-bold text-emerald-800 mb-2">Branch Features</h3>
                  <ul className="space-y-2">
                    {['Real-time patient chat', 'Integrated lab investigations', 'Smart prescription assistant', 'Secondary opinion requests'].map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-sm text-emerald-700">
                        <CheckCircle size={16} />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-4">
                <button 
                  onClick={() => setSelectedBranchForDashboard(null)}
                  className="flex-1 py-3 text-slate-600 font-bold hover:bg-slate-200 rounded-xl transition-all"
                >
                  Back
                </button>
                <button 
                  onClick={() => {
                    updateSpecialization(selectedBranchForDashboard.name);
                    setSelectedBranchForDashboard(null);
                  }}
                  disabled={loading}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-emerald-100"
                >
                  Select this Branch
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-emerald-600 p-1.5 rounded-lg">
              <Stethoscope className="text-white" size={20} />
            </div>
            <span className="font-bold text-slate-800 text-lg">AapkaDoctor</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-slate-800">{user.name}</p>
              <p className="text-xs text-slate-500">{user.role === 'doctor' ? 'Medical Professional' : `ID: ${user.patientId}`}</p>
            </div>
            <button 
              onClick={() => setUser(null)}
              className="p-2 text-slate-400 hover:text-red-500 transition-colors"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {user.role === 'patient' ? (
              <Fragment>
                <section className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                  <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <User size={14} />
                    Patient Profile
                  </h2>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center py-2 border-b border-slate-50">
                      <span className="text-slate-500 text-sm">Age</span>
                      <span className="font-semibold text-slate-800">{user.age} Years</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-slate-50">
                      <span className="text-slate-500 text-sm">Sex</span>
                      <span className="font-semibold text-slate-800">{user.sex}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-slate-50">
                      <span className="text-slate-500 text-sm">Location</span>
                      <span className="font-semibold text-slate-800 text-right">{user.location}</span>
                    </div>
                    <div className="flex justify-between items-center py-2">
                      <span className="text-slate-500 text-sm">Race</span>
                      <span className="font-semibold text-slate-800">{user.race}</span>
                    </div>
                  </div>
                </section>

                <nav className="space-y-2">
                  <button 
                    onClick={() => setActiveTab('consultation')}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all ${activeTab === 'consultation' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-100' : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-100'}`}
                  >
                    <Activity size={20} />
                    Consultation
                  </button>
                  <button 
                    onClick={() => setActiveTab('history')}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all ${activeTab === 'history' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-100' : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-100'}`}
                  >
                    <ClipboardList size={20} />
                    Medical History
                  </button>
                  <button 
                    onClick={() => setActiveTab('past-consultations')}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all ${activeTab === 'past-consultations' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-100' : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-100'}`}
                  >
                    <Clock size={20} />
                    Past Consultations
                  </button>
                  <button 
                    onClick={() => setActiveTab('secondary-opinion')}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all ${activeTab === 'secondary-opinion' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-100' : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-100'}`}
                  >
                    <FileText size={20} />
                    Secondary Opinion
                  </button>
                  <button 
                    onClick={() => setActiveTab('pharmacy-labs')}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all ${activeTab === 'pharmacy-labs' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-100' : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-100'}`}
                  >
                    <div className="relative">
                      <ShoppingBag size={20} />
                      {(pharmacyCart.length + labBookings.length) > 0 && (
                        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[8px] w-4 h-4 rounded-full flex items-center justify-center border-2 border-white">
                          {pharmacyCart.length + labBookings.length}
                        </span>
                      )}
                    </div>
                    Pharmacy & Labs
                  </button>
                  <button 
                    onClick={() => {
                      setActiveTab('ai-chat');
                      if (!chatInstance) initChat();
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all ${activeTab === 'ai-chat' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-100' : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-100'}`}
                  >
                    <MessageSquare size={20} />
                    AI Doctor Chat
                  </button>
                  <button 
                    onClick={() => setActiveTab('appointments')}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all ${activeTab === 'appointments' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-100' : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-100'}`}
                  >
                    <Calendar size={20} />
                    My Appointments
                  </button>
                  <button 
                    onClick={() => setActiveTab('doctors')}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all ${activeTab === 'doctors' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-100' : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-100'}`}
                  >
                    <Users size={20} />
                    Find a Doctor
                  </button>
                </nav>
              </Fragment>
            ) : (
              <nav className="space-y-2">
                <button 
                  onClick={() => setActiveTab('doctor-dashboard')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all ${activeTab === 'doctor-dashboard' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-100' : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-100'}`}
                >
                  <Activity size={20} />
                  Dashboard
                </button>
              </nav>
            )}
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-3 space-y-6">
            {user.role === 'doctor' ? (
              renderDoctorDashboard()
            ) : activeTab === 'consultation' ? (
              <Fragment>
                {/* Medical Summary Card */}
                <section className="bg-emerald-900 text-white rounded-2xl p-6 shadow-lg overflow-hidden relative">
                  <div className="absolute top-0 right-0 p-4 opacity-10">
                    <History size={120} />
                  </div>
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-lg font-bold flex items-center gap-2">
                        <ClipboardList size={20} className="text-emerald-400" />
                        Patient Medical Summary
                      </h2>
                      <button 
                        onClick={() => setActiveTab('history')}
                        className="text-xs bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-all font-semibold"
                      >
                        Edit History
                      </button>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                      <div>
                        <p className="text-emerald-300 text-[10px] uppercase font-bold tracking-wider mb-1">Blood Group</p>
                        <p className="font-bold text-lg">{bloodGroup || 'Not Set'}</p>
                      </div>
                      <div>
                        <p className="text-emerald-300 text-[10px] uppercase font-bold tracking-wider mb-1">Height</p>
                        <p className="font-bold text-lg">{height ? `${height} cm` : 'Not Set'}</p>
                      </div>
                      <div className="md:col-span-2">
                        <p className="text-emerald-300 text-[10px] uppercase font-bold tracking-wider mb-1">Chronic Conditions</p>
                        <p className="font-medium text-sm line-clamp-1">{chronicConditions || 'None Reported'}</p>
                      </div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-emerald-300 text-[10px] uppercase font-bold tracking-wider mb-1">Allergies</p>
                        <p className="text-xs font-medium line-clamp-1">{allergies || 'No known allergies'}</p>
                      </div>
                      <div>
                        <p className="text-emerald-300 text-[10px] uppercase font-bold tracking-wider mb-1">Current Meds</p>
                        <p className="text-xs font-medium line-clamp-1">{currentMedications || 'None'}</p>
                      </div>
                    </div>
                  </div>
                </section>

                <section className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                      <Activity className="text-emerald-600" />
                      New Consultation
                    </h2>
                    <button 
                      onClick={resetConsultation}
                      className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-sm font-bold transition-all"
                      title="Clear consultation form"
                    >
                      <RefreshCw size={16} />
                      Refresh
                    </button>
                  </div>

                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <label className="text-sm font-bold text-slate-700">Present Complaint</label>
                          <button 
                            onClick={() => startListening(setPresentComplaint)}
                            className={`p-1.5 rounded-lg transition-colors ${isListening ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-slate-100 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600'}`}
                            title="Voice Input"
                          >
                            <Mic size={16} />
                          </button>
                        </div>
                        <textarea 
                          value={presentComplaint}
                          onChange={(e) => setPresentComplaint(e.target.value)}
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none h-24 resize-none"
                          placeholder="Describe your current symptoms..."
                        />
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <label className="text-sm font-bold text-slate-700">Past Complaint</label>
                          <button 
                            onClick={() => startListening(setPastComplaint)}
                            className={`p-1.5 rounded-lg transition-colors ${isListening ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-slate-100 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600'}`}
                            title="Voice Input"
                          >
                            <Mic size={16} />
                          </button>
                        </div>
                        <textarea 
                          value={pastComplaint}
                          onChange={(e) => setPastComplaint(e.target.value)}
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none h-24 resize-none"
                          placeholder="Any relevant past medical issues..."
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                            <History size={16} />
                            Chronic Condition
                          </label>
                          <button 
                            onClick={() => startListening(setChronicCondition)}
                            className={`p-1.5 rounded-lg transition-colors ${isListening ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-slate-100 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600'}`}
                            title="Voice Input"
                          >
                            <Mic size={16} />
                          </button>
                        </div>
                        <input 
                          type="text"
                          value={chronicCondition}
                          onChange={(e) => setChronicCondition(e.target.value)}
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                          placeholder="e.g. Diabetes, Hypertension"
                        />
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                            <Pill size={16} />
                            Drug History
                          </label>
                          <div className="flex gap-2">
                            <label className="cursor-pointer p-1.5 bg-slate-100 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600 rounded-lg transition-colors" title="Scan Prescription">
                              <Camera size={16} />
                              <input type="file" accept="image/*" className="hidden" onChange={handlePrescriptionScan} />
                            </label>
                            <button 
                              onClick={() => startListening(setDrugHistory)}
                              className={`p-1.5 rounded-lg transition-colors ${isListening ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-slate-100 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600'}`}
                              title="Voice Input"
                            >
                              <Mic size={16} />
                            </button>
                          </div>
                        </div>
                        <input 
                          type="text"
                          value={drugHistory}
                          onChange={(e) => setDrugHistory(e.target.value)}
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                          placeholder={scanningPrescription ? "Scanning..." : "Current medications..."}
                          disabled={scanningPrescription}
                        />
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                          <ImageIcon size={16} className="text-emerald-600" />
                          Visual Evidence & Accessibility
                        </label>
                        <div className="flex gap-2">
                          <button 
                            onClick={() => setShowVisualBoard(!showVisualBoard)}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${showVisualBoard ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                          >
                            <Eye size={14} />
                            {showVisualBoard ? 'Hide Visual Board' : 'Visual Board (Deaf/Mute)'}
                          </button>
                          <label className="cursor-pointer bg-slate-100 hover:bg-slate-200 text-slate-600 px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2">
                            <PlusCircle size={14} />
                            Add Files
                            <input 
                              type="file" 
                              multiple 
                              accept="image/*,video/*" 
                              onChange={handleFileUpload}
                              className="hidden"
                            />
                          </label>
                        </div>
                      </div>

                      {showVisualBoard && (
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 grid grid-cols-5 gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
                          {visualSymptoms.map(symptom => (
                            <button
                              key={symptom.id}
                              onClick={() => addVisualSymptom(symptom.name)}
                              className="flex flex-col items-center justify-center p-2 bg-white border border-slate-100 rounded-xl hover:border-emerald-500 hover:shadow-md transition-all group"
                            >
                              <span className="text-2xl mb-1 group-hover:scale-125 transition-transform">{symptom.icon}</span>
                              <span className="text-[10px] font-bold text-slate-500 text-center">{symptom.name}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                      {attachments.length > 0 && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                          {attachments.map((file, idx) => (
                            <div key={idx} className="relative group bg-slate-50 rounded-xl p-2 border border-slate-200">
                              <button 
                                onClick={() => removeAttachment(idx)}
                                className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity z-10"
                              >
                                <X size={12} />
                              </button>
                              <div className="aspect-square rounded-lg overflow-hidden bg-slate-200 flex items-center justify-center">
                                {file.mimeType.startsWith('image/') ? (
                                  <img 
                                    src={`data:${file.mimeType};base64,${file.data}`} 
                                    className="w-full h-full object-cover" 
                                    alt="Preview"
                                  />
                                ) : (
                                  <Video className="text-slate-400" size={24} />
                                )}
                              </div>
                              <p className="text-[10px] text-slate-500 mt-1 truncate px-1">{file.name}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Live Doctor Chat Section for Patient */}
                    <div className="bg-emerald-50/50 rounded-2xl border border-emerald-100 p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-emerald-800 flex items-center gap-2">
                          <MessageCircle size={18} className="text-emerald-600" />
                          Live Doctor Consultation Chat
                        </h3>
                        <div className="flex items-center gap-2">
                          <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 uppercase tracking-wider bg-white px-2 py-1 rounded-full border border-emerald-100">
                            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                            Doctor Online
                          </span>
                        </div>
                      </div>

                      <div className="bg-white rounded-xl border border-emerald-100 h-64 overflow-y-auto p-4 space-y-3 custom-scrollbar shadow-inner">
                        {doctorPatientChatMessages.length === 0 ? (
                          <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-3 opacity-60">
                            <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center">
                              <MessageSquare size={24} className="text-slate-300" />
                            </div>
                            <p className="text-xs font-medium italic text-center max-w-[200px]">
                              Waiting for the doctor to join the consultation...
                            </p>
                          </div>
                        ) : (
                          doctorPatientChatMessages.map((msg, idx) => (
                            <div key={idx} className={`flex ${msg.role === 'patient' ? 'justify-end' : 'justify-start'}`}>
                              <div className={`max-w-[85%] p-3 rounded-2xl text-sm shadow-sm ${
                                msg.role === 'patient' 
                                  ? 'bg-emerald-600 text-white rounded-tr-none' 
                                  : 'bg-slate-100 text-slate-700 rounded-tl-none border border-slate-200'
                              }`}>
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="text-[10px] font-bold uppercase tracking-tighter opacity-70">
                                    {msg.role === 'doctor' ? 'Dr. Assistant' : 'You'}
                                  </span>
                                </div>
                                {msg.text}
                              </div>
                            </div>
                          ))
                        )}
                      </div>

                      <div className="flex gap-2">
                        <input 
                          type="text"
                          value={doctorPatientChatInput}
                          onChange={(e) => setDoctorPatientChatInput(e.target.value)}
                          onKeyPress={(e) => {
                            if (e.key === 'Enter' && doctorPatientChatInput.trim()) {
                              const newMsg = { role: 'patient', text: doctorPatientChatInput, timestamp: new Date().toISOString() };
                              setDoctorPatientChatMessages(prev => [...prev, newMsg]);
                              setDoctorPatientChatInput('');
                            }
                          }}
                          placeholder="Type your message to the doctor..."
                          className="flex-1 px-4 py-3 bg-white border border-emerald-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500 transition-all shadow-sm"
                        />
                        <button 
                          onClick={() => {
                            if (!doctorPatientChatInput.trim()) return;
                            const newMsg = { role: 'patient', text: doctorPatientChatInput, timestamp: new Date().toISOString() };
                            setDoctorPatientChatMessages(prev => [...prev, newMsg]);
                            setDoctorPatientChatInput('');
                          }}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 rounded-xl transition-all shadow-lg shadow-emerald-100 flex items-center justify-center"
                        >
                          <Send size={20} />
                        </button>
                      </div>
                    </div>

                    <div className="pt-6 border-t border-slate-100">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                        <div>
                          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                            <Activity size={20} className="text-emerald-600" />
                            Consultation Summary
                          </h3>
                        </div>
                      </div>
                  </div>

                    {!diagnosis && (
                      <div className="space-y-3">
                        <button 
                          onClick={generateDiagnosis}
                          disabled={loading || !presentComplaint}
                          className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                          {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <>Generate Provisional Diagnosis <ChevronRight size={18} /></>}
                        </button>
                        <button 
                          onClick={() => setShowSamplePrescription(true)}
                          className="w-full bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 text-sm"
                        >
                          <FileText size={16} className="text-emerald-600" />
                          View Sample Prescription Format
                        </button>
                      </div>
                    )}
                  </section>

                <AnimatePresence>
                  {diagnosis && (
                    <motion.section 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100"
                    >
                      <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                          <Activity className="text-emerald-600" />
                          Comprehensive Analysis
                        </h2>
                        <div className="flex items-center gap-3">
                          <button 
                            onClick={() => handleSpeak(diagnosis)}
                            className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold transition-all ${isSpeaking ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'}`}
                          >
                            <Volume2 size={14} />
                            {isSpeaking ? 'Stop Listening' : 'Listen to Summary'}
                          </button>
                          <div className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">Assisted</div>
                        </div>
                      </div>
                      
                      <div className="mb-8">
                        {renderDiagnosis()}
                      </div>

                      {!isPaid ? (
                        <div className="space-y-4">
                          <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl flex gap-3">
                            <AlertCircle className="text-amber-600 shrink-0" />
                            <div>
                              <p className="text-amber-900 font-bold text-sm">Professional Consultation Required</p>
                              <p className="text-amber-700 text-xs mt-1">To proceed with a real doctor's review and get a formal prescription, please complete the consultation payment.</p>
                            </div>
                          </div>
                          <button 
                            onClick={() => setShowPayment(true)}
                            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-100"
                          >
                            <CreditCard size={20} />
                            Consult with Doctor ($50.00)
                          </button>
                        </div>
                      ) : (
                        <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-xl flex flex-col items-center text-center">
                          <div className="w-12 h-12 bg-emerald-600 rounded-full flex items-center justify-center mb-4">
                            <CheckCircle className="text-white" size={24} />
                          </div>
                          <h3 className="text-emerald-900 font-bold text-lg">Consultation Requested</h3>
                          <p className="text-emerald-700 text-sm mt-2">Your case has been sent to our medical team. A doctor will review your diagnosis and complaints shortly.</p>
                        </div>
                      )}
                    </motion.section>
                  )}
                </AnimatePresence>
              </Fragment>
            ) : activeTab === 'secondary-opinion' ? (
              <section className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                    <FileText className="text-emerald-600" />
                    Secondary Medical Opinion
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
                    <h3 className="font-bold text-slate-800 mb-2">Expert Review</h3>
                    <p className="text-sm text-slate-600 mb-4">Get your diagnosis reviewed by a senior specialist in the relevant field.</p>
                    <button className="w-full bg-slate-900 text-white py-2 rounded-lg font-bold text-sm">Request Specialist Review</button>
                  </div>
                  <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
                    <h3 className="font-bold text-slate-800 mb-2">Deep Analysis</h3>
                    <p className="text-sm text-slate-600 mb-4">Run a more comprehensive analysis using multiple models for cross-verification.</p>
                    <button className="w-full bg-emerald-600 text-white py-2 rounded-lg font-bold text-sm">Start Deep Analysis</button>
                  </div>
                </div>

                <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-xl mb-8">
                  <h3 className="text-emerald-900 font-bold mb-2">Hospital Case Review</h3>
                  <p className="text-emerald-700 text-sm leading-relaxed">
                    If you or your loved one is already admitted to a hospital and you want a secondary opinion from our expert doctor team, 
                    please upload the <strong>Patient Summary</strong> or <strong>Discharge Summary</strong> provided by the hospital. 
                    Our doctors will review the case and provide their remarks.
                  </p>
                </div>

                <div className="space-y-6">
                  <div className="p-8 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50 flex flex-col items-center justify-center text-center hover:border-emerald-400 transition-all">
                    <div className="w-16 h-16 bg-white rounded-full shadow-sm flex items-center justify-center mb-4 text-emerald-600">
                      <FileText size={32} />
                    </div>
                    <p className="text-slate-800 font-bold">Upload Patient Summary</p>
                    <p className="text-slate-500 text-xs mt-1 mb-6">PDF, JPG, or PNG (Max 10MB)</p>
                    <input 
                      type="file" 
                      id="hospital-summary-upload" 
                      className="hidden" 
                      onChange={handleHospitalSummaryUpload}
                      accept=".pdf,.jpg,.jpeg,.png"
                    />
                    <label 
                      htmlFor="hospital-summary-upload"
                      className="bg-white border border-slate-200 text-slate-700 px-6 py-2 rounded-lg font-bold text-sm cursor-pointer hover:bg-slate-50 transition-all shadow-sm"
                    >
                      Select File
                    </label>
                    {hospitalSummary && (
                      <div className="mt-4 p-3 bg-emerald-50 border border-emerald-100 rounded-lg flex items-center gap-3">
                        <FileText size={18} className="text-emerald-600" />
                        <span className="text-sm font-medium text-emerald-800">{hospitalSummary.name}</span>
                        <button onClick={() => setHospitalSummary(null)} className="text-emerald-400 hover:text-emerald-600">
                          <X size={16} />
                        </button>
                      </div>
                    )}
                  </div>

                  <button 
                    onClick={submitSecondaryOpinion}
                    disabled={loading || !hospitalSummary}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-100 disabled:opacity-50"
                  >
                    {loading ? 'Processing...' : isSecondaryOpinionPaid ? 'Submit Request' : 'Pay & Request Secondary Opinion ($30.00)'}
                  </button>

                  {success && <div className="p-4 bg-emerald-50 text-emerald-600 rounded-xl text-sm font-medium">{success}</div>}
                  {error && <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm font-medium">{error}</div>}

                  <div className="mt-12">
                    <h3 className="text-lg font-bold text-slate-800 mb-6">Your Secondary Opinion Requests</h3>
                    <div className="space-y-4">
                      {secondaryOpinions.length === 0 ? (
                        <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                          <p className="text-slate-400 text-sm">No requests found</p>
                        </div>
                      ) : (
                        secondaryOpinions.map((opinion, idx) => (
                          <div key={idx} className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
                            <div className="flex items-center justify-between mb-4">
                              <div className="flex items-center gap-3">
                                <div className="bg-slate-100 p-2 rounded-lg">
                                  <FileText size={20} className="text-slate-600" />
                                </div>
                                <div>
                                  <p className="font-bold text-slate-800">{opinion.hospitalSummary.name}</p>
                                  <p className="text-xs text-slate-500">{new Date(opinion.createdAt).toLocaleDateString()}</p>
                                </div>
                              </div>
                              <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${opinion.status === 'reviewed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                                {opinion.status}
                              </span>
                            </div>
                            {opinion.doctorRemarks ? (
                              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Doctor Remarks</p>
                                <p className="text-sm text-slate-700 leading-relaxed">{opinion.doctorRemarks}</p>
                              </div>
                            ) : (
                              <p className="text-sm text-slate-400 italic">Waiting for doctor's review...</p>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </section>

            ) : activeTab === 'pharmacy-labs' ? (
              <section className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                    <ShoppingBag className="text-emerald-600" />
                    Pharmacy & Lab Services
                  </h2>
                  <button 
                    onClick={importFromPrescription}
                    className="flex items-center gap-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 px-4 py-2 rounded-lg text-xs font-bold transition-all border border-emerald-200"
                  >
                    <ClipboardList size={14} />
                    Import from Latest Prescription
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="space-y-8">
                    {/* Mock Items Section */}
                    <div>
                      <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                        <Pill size={16} className="text-emerald-600" />
                        Popular Medicines
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {PHARMACY_ITEMS.map((item, idx) => (
                          <div key={idx} className="bg-slate-50 p-4 rounded-xl border border-slate-100 hover:border-emerald-200 transition-all group">
                            <h4 className="font-bold text-slate-800 text-sm">{item.name}</h4>
                            <p className="text-[10px] text-slate-500 mb-3">{item.desc}</p>
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-emerald-600 text-sm">₹{item.price}</span>
                              <button 
                                onClick={() => setPharmacyCart(prev => [...prev, item.name])}
                                className="p-2 bg-white rounded-lg shadow-sm border border-slate-100 group-hover:bg-emerald-600 group-hover:text-white transition-all"
                              >
                                <PlusCircle size={14} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                        <FlaskConical size={16} className="text-emerald-600" />
                        Lab Investigations
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {LAB_ITEMS.map((item, idx) => (
                          <div key={idx} className="bg-slate-50 p-4 rounded-xl border border-slate-100 hover:border-emerald-200 transition-all group">
                            <h4 className="font-bold text-slate-800 text-sm">{item.name}</h4>
                            <p className="text-[10px] text-slate-500 mb-3">{item.desc}</p>
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-emerald-600 text-sm">₹{item.price}</span>
                              <button 
                                onClick={() => setLabBookings(prev => [...prev, item.name])}
                                className="p-2 bg-white rounded-lg shadow-sm border border-slate-100 group-hover:bg-emerald-600 group-hover:text-white transition-all"
                              >
                                <PlusCircle size={14} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Cart Section */}
                    <div className="space-y-6 pt-6 border-t border-slate-100">
                      <div>
                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Your Cart</h3>
                        {pharmacyCart.length === 0 && labBookings.length === 0 ? (
                          <p className="text-slate-400 text-sm italic">Cart is empty</p>
                        ) : (
                          <div className="space-y-2">
                            {[...pharmacyCart.map(m => ({name: m, type: 'pill'})), ...labBookings.map(l => ({name: l, type: 'flask'}))].map((item, idx) => (
                              <div key={idx} className="flex items-center justify-between bg-slate-50 p-2 rounded-lg">
                                <span className="text-xs font-medium text-slate-700">{item.name}</span>
                                <button 
                                  onClick={() => {
                                    if (item.type === 'pill') setPharmacyCart(prev => prev.filter(p => p !== item.name));
                                    else setLabBookings(prev => prev.filter(l => l !== item.name));
                                  }}
                                  className="text-slate-400 hover:text-red-500"
                                >
                                  <X size={14} />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 h-fit sticky top-8">
                    <h3 className="text-lg font-bold text-slate-800 mb-6">Order Summary</h3>
                    <div className="space-y-4 mb-6">
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-500">Items ({pharmacyCart.length + labBookings.length})</span>
                        <span className="font-bold text-slate-700">
                          ₹{
                            pharmacyCart.reduce((sum, name) => sum + (PHARMACY_ITEMS.find(i => i.name === name)?.price || 0), 0) +
                            labBookings.reduce((sum, name) => sum + (LAB_ITEMS.find(i => i.name === name)?.price || 0), 0)
                          }
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-500">Home Delivery/Collection Fee</span>
                        <span className="font-bold text-emerald-600">FREE</span>
                      </div>
                      <div className="pt-4 border-t border-slate-200 flex justify-between">
                        <span className="font-bold text-slate-800">Total Amount</span>
                        <span className="text-xl font-black text-slate-900">
                          ₹{
                            pharmacyCart.reduce((sum, name) => sum + (PHARMACY_ITEMS.find(i => i.name === name)?.price || 0), 0) +
                            labBookings.reduce((sum, name) => sum + (LAB_ITEMS.find(i => i.name === name)?.price || 0), 0)
                          }
                        </span>
                      </div>
                    </div>

                    <div className="mb-6">
                      <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Delivery Address & Notes</label>
                      <textarea 
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-emerald-500 h-24 resize-none"
                        placeholder="Enter delivery address and special instructions..."
                      />
                    </div>

                    <button 
                      onClick={() => setShowCheckout(true)}
                      disabled={(pharmacyCart.length === 0 && labBookings.length === 0) || !deliveryAddress}
                      className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      Place Order & Pay
                      <ArrowRight size={18} />
                    </button>
                  </div>
                </div>
              </section>

            ) : activeTab === 'ai-chat' ? (
              <section className="bg-white rounded-2xl shadow-sm border border-slate-100 flex flex-col h-[70vh]">
                <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-emerald-50 rounded-t-2xl">
                  <div className="flex items-center gap-3">
                    <div className="bg-emerald-600 p-2 rounded-lg text-white">
                      <MessageSquare size={20} />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-slate-800">AI Medical Assistant</h2>
                      <p className="text-xs text-emerald-600 font-semibold uppercase tracking-wider">Real-time Symptom Checker</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                      setChatMessages([]);
                      setChatInstance(null);
                      initChat();
                    }}
                    className="p-2 hover:bg-emerald-100 rounded-full text-emerald-600 transition-colors"
                    title="Restart Chat"
                  >
                    <RefreshCw size={18} />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/50">
                  {chatMessages.map((msg, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[80%] p-4 rounded-2xl shadow-sm ${
                        msg.role === 'user' 
                          ? 'bg-emerald-600 text-white rounded-tr-none' 
                          : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none'
                      }`}>
                        <p className="text-sm leading-relaxed">{msg.text}</p>
                      </div>
                    </motion.div>
                  ))}
                  {loading && (
                    <div className="flex justify-start">
                      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex gap-2 items-center">
                        <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" />
                        <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                        <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-6 border-t border-slate-100 bg-white rounded-b-2xl">
                  <div className="flex gap-3">
                    <input 
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                      placeholder="Type your answer here..."
                      className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                    />
                    <button 
                      onClick={handleSendMessage}
                      disabled={!chatInput.trim() || loading}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white p-3 rounded-xl transition-all shadow-lg shadow-emerald-100 disabled:opacity-50"
                    >
                      <ArrowRight size={24} />
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-3 text-center uppercase tracking-widest font-bold">
                    This is an AI assistant. For emergencies, please call local emergency services immediately.
                  </p>
                </div>
              </section>

            ) : activeTab === 'appointments' ? (
              <section className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
                <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                  <Calendar className="text-emerald-600" />
                  My Appointments
                </h2>
                
                {appointments.length === 0 ? (
                  <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                    <Calendar className="mx-auto text-slate-300 mb-4" size={48} />
                    <p className="text-slate-500">No appointments scheduled yet.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {appointments.map((apt) => (
                      <div key={apt.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                        <div className="flex items-center gap-4">
                          <div className="bg-emerald-100 p-3 rounded-lg text-emerald-600">
                            <Calendar size={24} />
                          </div>
                          <div>
                            <p className="font-bold text-slate-800">{apt.slot?.doctorName || 'Doctor'}</p>
                            <p className="text-sm text-slate-500">
                              {apt.slot ? (
                                `${new Date(apt.slot.startTime).toLocaleDateString()} at ${new Date(apt.slot.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                              ) : 'Slot details unavailable'}
                            </p>
                          </div>
                        </div>
                        <div className="text-right flex flex-col items-end gap-2">
                          <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full uppercase">
                            {apt.status}
                          </span>
                          {!apt.feedbackId && (
                            <button 
                              onClick={() => {
                                setSelectedAppointmentForFeedback(apt);
                                setShowFeedbackModal(true);
                              }}
                              className="text-xs font-bold text-emerald-600 hover:underline flex items-center gap-1"
                            >
                              <Star size={12} />
                              Leave Feedback
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

            ) : activeTab === 'doctors' ? (
              renderDoctorsTab()
            ) : activeTab === 'history' ? (
              <section className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                    <History className="text-emerald-600" />
                    Comprehensive Medical History
                  </h2>
                  <button 
                    onClick={saveMedicalHistory}
                    disabled={loading}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-lg font-bold text-sm transition-all disabled:opacity-50"
                  >
                    {loading ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>

                {success && <div className="mb-6 bg-emerald-50 text-emerald-600 p-3 rounded-lg text-sm">{success}</div>}
                {error && <div className="mb-6 bg-red-50 text-red-600 p-3 rounded-lg text-sm">{error}</div>}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <label className="text-sm font-bold text-slate-700">Past Illnesses</label>
                        <button 
                          onClick={() => startListening(setPastIllnesses)}
                          className={`p-1.5 rounded-lg transition-colors ${isListening ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-slate-100 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600'}`}
                        >
                          <Mic size={16} />
                        </button>
                      </div>
                      <textarea 
                        value={pastIllnesses}
                        onChange={(e) => setPastIllnesses(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none h-32 resize-none"
                        placeholder="List any major illnesses you've had..."
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <label className="text-sm font-bold text-slate-700">Surgeries</label>
                        <button 
                          onClick={() => startListening(setSurgeries)}
                          className={`p-1.5 rounded-lg transition-colors ${isListening ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-slate-100 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600'}`}
                        >
                          <Mic size={16} />
                        </button>
                      </div>
                      <textarea 
                        value={surgeries}
                        onChange={(e) => setSurgeries(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none h-32 resize-none"
                        placeholder="List any surgical procedures..."
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <label className="text-sm font-bold text-slate-700">Chronic Conditions</label>
                        <button 
                          onClick={() => startListening(setChronicConditions)}
                          className={`p-1.5 rounded-lg transition-colors ${isListening ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-slate-100 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600'}`}
                        >
                          <Mic size={16} />
                        </button>
                      </div>
                      <textarea 
                        value={chronicConditions}
                        onChange={(e) => setChronicConditions(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none h-32 resize-none"
                        placeholder="Diabetes, hypertension, asthma, etc..."
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <label className="text-sm font-bold text-slate-700">Allergies</label>
                        <button 
                          onClick={() => startListening(setAllergies)}
                          className={`p-1.5 rounded-lg transition-colors ${isListening ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-slate-100 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600'}`}
                        >
                          <Mic size={16} />
                        </button>
                      </div>
                      <textarea 
                        value={allergies}
                        onChange={(e) => setAllergies(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none h-32 resize-none"
                        placeholder="Food, drug, or environmental allergies..."
                      />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <label className="text-sm font-bold text-slate-700">Current Medications</label>
                        <button 
                          onClick={() => startListening(setCurrentMedications)}
                          className={`p-1.5 rounded-lg transition-colors ${isListening ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-slate-100 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600'}`}
                        >
                          <Mic size={16} />
                        </button>
                      </div>
                      <textarea 
                        value={currentMedications}
                        onChange={(e) => setCurrentMedications(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none h-32 resize-none"
                        placeholder="List all medications you are currently taking..."
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <label className="text-sm font-bold text-slate-700">Family Medical History</label>
                        <button 
                          onClick={() => startListening(setFamilyHistory)}
                          className={`p-1.5 rounded-lg transition-colors ${isListening ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-slate-100 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600'}`}
                        >
                          <Mic size={16} />
                        </button>
                      </div>
                      <textarea 
                        value={familyHistory}
                        onChange={(e) => setFamilyHistory(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none h-32 resize-none"
                        placeholder="Relevant health history of parents/siblings..."
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <label className="text-sm font-bold text-slate-700">Immunization Records</label>
                        <button 
                          onClick={() => startListening(setImmunizations)}
                          className={`p-1.5 rounded-lg transition-colors ${isListening ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-slate-100 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600'}`}
                        >
                          <Mic size={16} />
                        </button>
                      </div>
                      <textarea 
                        value={immunizations}
                        onChange={(e) => setImmunizations(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none h-32 resize-none"
                        placeholder="List your vaccination history..."
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <label className="text-sm font-bold text-slate-700">Lifestyle & Habits</label>
                        <button 
                          onClick={() => startListening(setLifestyle)}
                          className={`p-1.5 rounded-lg transition-colors ${isListening ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-slate-100 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600'}`}
                        >
                          <Mic size={16} />
                        </button>
                      </div>
                      <textarea 
                        value={lifestyle}
                        onChange={(e) => setLifestyle(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none h-32 resize-none"
                        placeholder="Smoking, alcohol, exercise, diet..."
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700">Blood Group</label>
                        <select 
                          value={bloodGroup}
                          onChange={(e) => setBloodGroup(e.target.value)}
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                        >
                          <option value="">Select</option>
                          <option value="A+">A+</option>
                          <option value="A-">A-</option>
                          <option value="B+">B+</option>
                          <option value="B-">B-</option>
                          <option value="AB+">AB+</option>
                          <option value="AB-">AB-</option>
                          <option value="O+">O+</option>
                          <option value="O-">O-</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700">Height (cm)</label>
                        <input 
                          type="text"
                          value={height}
                          onChange={(e) => setHeight(e.target.value)}
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                          placeholder="175"
                        />
                      </div>
                    </div>
                    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 mt-4">
                      <h4 className="text-slate-800 font-bold text-sm mb-2">Privacy Assurance</h4>
                      <p className="text-slate-500 text-xs leading-relaxed">
                        Your medical history is stored securely and is only accessible by you and authorized medical staff during consultations.
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            ) : activeTab === 'vitals' ? (
              <div className="space-y-8">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
                  <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                    <PlusCircle className="text-emerald-600" />
                    Record New Vitals
                  </h2>
                  <form onSubmit={saveVitals} className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Heart Rate (BPM)</label>
                      <input 
                        type="number" 
                        value={heartRate || ''} 
                        onChange={(e) => setHeartRate(Number(e.target.value))}
                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                        placeholder="72"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">BP Systolic (mmHg)</label>
                      <input 
                        type="number" 
                        value={bpSys || ''} 
                        onChange={(e) => setBpSys(Number(e.target.value))}
                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                        placeholder="120"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">BP Diastolic (mmHg)</label>
                      <input 
                        type="number" 
                        value={bpDia || ''} 
                        onChange={(e) => setBpDia(Number(e.target.value))}
                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                        placeholder="80"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Temperature (°C)</label>
                      <input 
                        type="number" 
                        step="0.1"
                        value={temp || ''} 
                        onChange={(e) => setTemp(Number(e.target.value))}
                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                        placeholder="36.6"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Oxygen Level (%)</label>
                      <input 
                        type="number" 
                        value={spo2 || ''} 
                        onChange={(e) => setSpo2(Number(e.target.value))}
                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                        placeholder="98"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Weight (kg)</label>
                      <input 
                        type="number" 
                        step="0.1"
                        value={weightKg || ''} 
                        onChange={(e) => setWeightKg(Number(e.target.value))}
                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                        placeholder="70"
                      />
                    </div>
                    <div className="md:col-span-3">
                      <button 
                        type="submit" 
                        disabled={loading}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-8 rounded-lg transition-all shadow-lg shadow-emerald-200 disabled:opacity-70"
                      >
                        {loading ? 'Saving...' : 'Save Vital Record'}
                      </button>
                    </div>
                  </form>
                </div>

                {vitals.length > 0 ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
                      <h3 className="text-lg font-bold text-slate-800 mb-6">Heart Rate Trend</h3>
                      <VitalChart data={vitals} type="heartRate" />
                    </div>
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
                      <h3 className="text-lg font-bold text-slate-800 mb-6">Blood Pressure Trend</h3>
                      <VitalChart data={vitals} type="bloodPressure" />
                    </div>
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
                      <h3 className="text-lg font-bold text-slate-800 mb-6">Temperature Trend</h3>
                      <VitalChart data={vitals} type="temperature" />
                    </div>
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
                      <h3 className="text-lg font-bold text-slate-800 mb-6">Oxygen Level Trend</h3>
                      <VitalChart data={vitals} type="oxygenLevel" />
                    </div>
                  </div>
                ) : (
                  <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-12 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-100 rounded-full mb-4">
                      <Activity className="text-slate-400 w-8 h-8" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-800">No Vitals Recorded</h3>
                    <p className="text-slate-500 max-w-xs mx-auto mt-2">Start recording your vital signs to see your health trends over time.</p>
                  </div>
                )}
              </div>
            ) : activeTab === 'past-consultations' ? (
              <section className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
                <h2 className="text-xl font-bold text-slate-800 mb-8 flex items-center gap-2">
                  <Clock className="text-emerald-600" />
                  Past Consultations
                </h2>

                {pastConsultations.length === 0 ? (
                  <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                    <ClipboardList className="mx-auto text-slate-300 mb-4" size={48} />
                    <p className="text-slate-500 font-medium">No past consultations found.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {pastConsultations.map((consultation) => (
                      <div key={consultation.id} className="bg-slate-50 p-6 rounded-2xl border border-slate-100 hover:border-emerald-200 transition-colors">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                              {new Date(consultation.createdAt).toLocaleDateString()}
                            </p>
                            <h3 className="text-lg font-bold text-slate-800">Consultation #{consultation.id}</h3>
                          </div>
                          <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${consultation.status === 'reviewed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                            {consultation.status}
                          </div>
                        </div>
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <h4 className="text-xs font-bold text-slate-500 uppercase mb-1">Present Complaint</h4>
                              <p className="text-sm text-slate-700 bg-white p-3 rounded-lg border border-slate-100">{consultation.complaints.presentComplaint}</p>
                            </div>
                            <div>
                              <h4 className="text-xs font-bold text-slate-500 uppercase mb-1">Past Complaint</h4>
                              <p className="text-sm text-slate-700 bg-white p-3 rounded-lg border border-slate-100">{consultation.complaints.pastComplaint || 'None Reported'}</p>
                            </div>
                            <div>
                              <h4 className="text-xs font-bold text-slate-500 uppercase mb-1">Chronic Condition</h4>
                              <p className="text-sm text-slate-700 bg-white p-3 rounded-lg border border-slate-100">{consultation.complaints.chronicCondition || 'None Reported'}</p>
                            </div>
                            <div>
                              <h4 className="text-xs font-bold text-slate-500 uppercase mb-1">Drug History</h4>
                              <p className="text-sm text-slate-700 bg-white p-3 rounded-lg border border-slate-100">{consultation.complaints.drugHistory || 'None Reported'}</p>
                            </div>
                            <div className="md:col-span-2">
                              <h4 className="text-xs font-bold text-slate-500 uppercase mb-1">Provisional Diagnosis</h4>
                              <div className="text-sm text-slate-700 bg-white p-3 rounded-lg border border-slate-100">
                                {(() => {
                                  try {
                                    return JSON.parse(consultation.diagnosis).primaryDiagnosis;
                                  } catch (e) {
                                    return consultation.diagnosis;
                                  }
                                })()}
                              </div>
                            </div>
                          </div>

                          {consultation.status === 'reviewed' && (
                            <div className="bg-emerald-50 p-6 rounded-2xl border border-emerald-100 space-y-4">
                              <h4 className="text-xs font-bold text-emerald-600 uppercase tracking-widest flex items-center gap-2">
                                <Stethoscope size={14} />
                                Doctor's Final Prescription
                              </h4>
                              
                              {consultation.doctorPrescription && (
                                <div>
                                  <h5 className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest mb-1">Medicines & Dosage</h5>
                                  <p className="text-sm text-slate-700 whitespace-pre-wrap font-medium bg-white/50 p-3 rounded-lg border border-emerald-50">{consultation.doctorPrescription}</p>
                                </div>
                              )}

                              {consultation.doctorLabs && (
                                <div>
                                  <h5 className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest mb-1">Lab Investigations</h5>
                                  <p className="text-sm text-slate-700 whitespace-pre-wrap font-medium bg-white/50 p-3 rounded-lg border border-emerald-50">{consultation.doctorLabs}</p>
                                </div>
                              )}

                              {consultation.doctorAdvice && (
                                <div>
                                  <h5 className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest mb-1">Advice & Instructions</h5>
                                  <p className="text-sm text-slate-700 whitespace-pre-wrap font-medium bg-white/50 p-3 rounded-lg border border-emerald-50">{consultation.doctorAdvice}</p>
                                </div>
                              )}
                            </div>
                          )}

                          {consultation.attachments && consultation.attachments.length > 0 && (
                            <div>
                              <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">Attached Evidence</h4>
                              <div className="flex gap-2 overflow-x-auto pb-2">
                                {consultation.attachments.map((file, idx) => (
                                  <div key={idx} className="w-20 h-20 shrink-0 rounded-lg overflow-hidden border border-slate-200 bg-white flex items-center justify-center">
                                    {file.mimeType.startsWith('image/') ? (
                                      <img 
                                        src={`data:${file.mimeType};base64,${file.data}`} 
                                        className="w-full h-full object-cover" 
                                        alt="Evidence"
                                      />
                                    ) : (
                                      <Video className="text-slate-400" size={20} />
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            ) : null}

          </div>
        </div>
      </main>

      {/* Checkout Modal */}
      <AnimatePresence>
        {showCheckout && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCheckout(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-md rounded-2xl shadow-2xl relative z-10 overflow-hidden"
            >
              <div className="p-8">
                <h3 className="text-xl font-bold text-slate-800 mb-2">Complete Your Order</h3>
                <p className="text-slate-500 text-sm mb-6">Enter your delivery address for medicines and sample collection</p>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Delivery Address</label>
                    <textarea 
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none h-24 resize-none"
                      placeholder="Enter your full address..."
                    />
                  </div>
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex justify-between items-center">
                    <span className="text-slate-600 font-medium">Total to Pay</span>
                    <span className="text-slate-900 font-bold">
                      ₹{
                        pharmacyCart.reduce((sum, name) => sum + (PHARMACY_ITEMS.find(i => i.name === name)?.price || 0), 0) +
                        labBookings.reduce((sum, name) => sum + (LAB_ITEMS.find(i => i.name === name)?.price || 0), 0)
                      }
                    </span>
                  </div>
                  <button 
                    onClick={handleCheckout}
                    disabled={loading || !deliveryAddress}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 mt-4"
                  >
                    {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <>Confirm Order & Pay</>}
                  </button>
                  <button 
                    onClick={() => setShowCheckout(false)}
                    className="w-full text-slate-400 hover:text-slate-600 text-sm font-medium py-2"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Sample Prescription Modal */}
      <AnimatePresence>
        {showSamplePrescription && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSamplePrescription(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl relative z-10 overflow-hidden max-h-[90vh] flex flex-col"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-3">
                  <div className="bg-emerald-100 p-2 rounded-lg">
                    <FileText className="text-emerald-600" size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-800">Sample Prescription Format</h3>
                    <p className="text-xs text-slate-500">This is how your generated prescription will look</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowSamplePrescription(false)}
                  className="p-2 hover:bg-slate-200 rounded-full transition-colors"
                >
                  <X size={20} className="text-slate-400" />
                </button>
              </div>
              
              <div className="p-8 overflow-y-auto custom-scrollbar">
                <div className="bg-white border-2 border-slate-100 rounded-2xl p-8 shadow-inner space-y-8">
                  {/* Header */}
                  <div className="flex justify-between items-start border-b-2 border-emerald-50 pb-6">
                    <div>
                      <h4 className="text-2xl font-black text-slate-900 tracking-tight">MEDICAL CONSULTANT</h4>
                      <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest">Digital Health Services</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-slate-400 uppercase">Date</p>
                      <p className="font-bold text-slate-900">{new Date().toLocaleDateString()}</p>
                    </div>
                  </div>

                  {/* Patient Info */}
                  <div className="grid grid-cols-3 gap-4 py-4 bg-slate-50 rounded-xl px-6">
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Patient Name</p>
                      <p className="text-sm font-bold text-slate-700">John Doe (Sample)</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Age / Sex</p>
                      <p className="text-sm font-bold text-slate-700">28 Y / Male</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Provisional Diagnosis</p>
                      <p className="text-sm font-bold text-emerald-600">Viral Fever & Cough</p>
                    </div>
                  </div>

                  {/* Rx Section */}
                  <div className="space-y-6">
                    <div className="flex items-center gap-2 text-slate-900">
                      <span className="text-2xl font-serif italic font-bold">Rx</span>
                      <div className="h-[2px] flex-1 bg-slate-100"></div>
                    </div>

                    <div className="space-y-4">
                      <div className="flex justify-between items-start p-4 hover:bg-slate-50 rounded-xl transition-colors border border-transparent hover:border-slate-100">
                        <div>
                          <p className="font-bold text-slate-800">Tab. Paracetamol 650mg</p>
                          <p className="text-xs text-slate-500 mt-1">1 tablet • Thrice a day (TDS) • 3 Days</p>
                        </div>
                        <span className="text-[10px] font-bold bg-emerald-100 text-emerald-700 px-2 py-1 rounded-md uppercase">After Food</span>
                      </div>

                      <div className="flex justify-between items-start p-4 hover:bg-slate-50 rounded-xl transition-colors border border-transparent hover:border-slate-100">
                        <div>
                          <p className="font-bold text-slate-800">Syr. Ascoril LS (Cough Syrup)</p>
                          <p className="text-xs text-slate-500 mt-1">5ml • Thrice a day • 5 Days</p>
                        </div>
                        <span className="text-[10px] font-bold bg-emerald-100 text-emerald-700 px-2 py-1 rounded-md uppercase">Oral</span>
                      </div>
                    </div>
                  </div>

                  {/* Investigations */}
                  <div className="space-y-4 pt-4">
                    <h5 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <Microscope size={14} />
                      Lab Investigations
                    </h5>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <li className="flex items-center gap-2 text-sm font-medium text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100">
                        <CheckCircle size={14} className="text-emerald-500" />
                        Complete Blood Count (CBC)
                      </li>
                      <li className="flex items-center gap-2 text-sm font-medium text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100">
                        <CheckCircle size={14} className="text-emerald-500" />
                        CRP (C-Reactive Protein)
                      </li>
                    </ul>
                  </div>

                  {/* Advice */}
                  <div className="space-y-3 pt-4 border-t border-slate-100">
                    <h5 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <ClipboardList size={14} />
                      General Advice
                    </h5>
                    <div className="bg-amber-50 p-4 rounded-xl border border-amber-100">
                      <ul className="text-xs text-amber-800 space-y-2 list-disc pl-4">
                        <li>Drink at least 3 liters of warm water daily.</li>
                        <li>Complete bed rest for 48 hours.</li>
                        <li>Record temperature every 6 hours.</li>
                        <li>Consult if fever does not subside in 3 days.</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-center">
                <button 
                  onClick={() => setShowSamplePrescription(false)}
                  className="bg-slate-900 text-white px-8 py-3 rounded-xl font-bold hover:bg-slate-800 transition-all"
                >
                  Got it, thanks!
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Secondary Opinion Payment Modal */}
      <AnimatePresence>
        {showSecondaryOpinionPayment && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSecondaryOpinionPayment(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-md rounded-2xl shadow-2xl relative z-10 overflow-hidden"
            >
              <div className="p-8">
                <h3 className="text-xl font-bold text-slate-800 mb-2">Secondary Opinion Payment</h3>
                <p className="text-slate-500 text-sm mb-6">Complete payment to request expert remarks</p>
                <div className="space-y-4">
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex justify-between items-center">
                    <span className="text-slate-600 font-medium">Service Fee</span>
                    <span className="text-slate-900 font-bold">$30.00</span>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Card Details</label>
                    <div className="relative">
                      <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input 
                        type="text" 
                        readOnly
                        value="•••• •••• •••• 4242"
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                      />
                    </div>
                  </div>
                  <button 
                    onClick={handleSecondaryOpinionPayment}
                    disabled={loading}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 mt-4"
                  >
                    {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <>Pay $30.00</>}
                  </button>
                  <button 
                    onClick={() => setShowSecondaryOpinionPayment(false)}
                    className="w-full text-slate-400 hover:text-slate-600 text-sm font-medium py-2"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Payment Modal */}
      <AnimatePresence>
        {showPayment && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPayment(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-md rounded-2xl shadow-2xl relative z-10 overflow-hidden"
            >
              <div className="p-8">
                <h3 className="text-xl font-bold text-slate-800 mb-2">Secure Payment</h3>
                <p className="text-slate-500 text-sm mb-6">Complete your consultation booking</p>
                <div className="space-y-4">
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex justify-between items-center">
                    <span className="text-slate-600 font-medium">Consultation Fee</span>
                    <span className="text-slate-900 font-bold">$50.00</span>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Card Details</label>
                    <div className="relative">
                      <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input 
                        type="text" 
                        readOnly
                        value="•••• •••• •••• 4242"
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                      />
                    </div>
                  </div>
                  <button 
                    onClick={handlePayment}
                    disabled={loading}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 mt-4"
                  >
                    {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <>Pay & Confirm Consultation</>}
                  </button>
                  <button 
                    onClick={() => setShowPayment(false)}
                    className="w-full text-slate-400 hover:text-slate-600 text-sm font-medium py-2"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
