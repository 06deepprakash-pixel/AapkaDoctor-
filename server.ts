import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcryptjs";
import fs from "fs-extra";
import crypto from "crypto";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, "db.json");

// Initial database structure
const initialDb = {
  patients: [],
  consultations: [],
  resetTokens: [],
  secondaryOpinions: [],
  slots: [],
  appointments: [],
  doctorProfiles: [],
  feedback: [],
  vitals: []
};

// Helper to load DB
async function loadDb() {
  let db = initialDb;
  if (await fs.pathExists(DB_PATH)) {
    try {
      const existingDb = await fs.readJson(DB_PATH);
      db = { ...initialDb, ...existingDb };
    } catch (err) {
      console.error("Error reading DB, using initial structure", err);
    }
  } else {
    await fs.writeJson(DB_PATH, initialDb);
  }
  return db;
}

// Helper to save DB
async function saveDb(data: any) {
  await fs.writeJson(DB_PATH, data);
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API routes
  app.post("/api/auth/signup", async (req, res) => {
    const { email, password, patientId, name, age, sex, location, race, role = 'patient', specialization } = req.body;
    const db = await loadDb();
    
    if (db.patients.find((p: any) => p.email === email)) {
      return res.status(400).json({ error: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
    const newPatient = { 
      id: db.patients.length + 1, 
      email, 
      password: hashedPassword, 
      patientId, 
      name, 
      age, 
      sex, 
      location, 
      race,
      role,
      specialization,
      medicalHistory: {
        pastIllnesses: '',
        surgeries: '',
        allergies: '',
        currentMedications: '',
        familyHistory: '',
        immunizations: '',
        lifestyle: ''
      }
    };
    
    db.patients.push(newPatient);
    await saveDb(db);
    
    // Don't send password back
    const { password: _, ...patientWithoutPassword } = newPatient;
    res.json({ success: true, patient: patientWithoutPassword });
  });

  app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body;
    const db = await loadDb();
    
    const patient = db.patients.find((p: any) => p.email === email);
    if (!patient) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, patient.password);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const { password: _, ...patientWithoutPassword } = patient;
    res.json({ success: true, patient: patientWithoutPassword });
  });

  app.post("/api/auth/forgot-password", async (req, res) => {
    const { email } = req.body;
    const db = await loadDb();
    
    const patient = db.patients.find((p: any) => p.email === email);
    if (!patient) {
      return res.status(404).json({ error: "Email not found" });
    }
    
    const token = crypto.randomBytes(20).toString('hex');
    const expires = Date.now() + 3600000; // 1 hour
    
    // Store token in DB
    db.resetTokens = db.resetTokens.filter((t: any) => t.email !== email); // Remove old tokens for this user
    db.resetTokens.push({ token, email, expires });
    await saveDb(db);
    
    console.log(`[SECURE EMAIL SIMULATION] To: ${email} | Reset Link: ${process.env.APP_URL}/reset-password?token=${token}`);
    
    res.json({ success: true, message: "Reset link sent to email" });
  });

  app.post("/api/auth/reset-password", async (req, res) => {
    const { token, newPassword } = req.body;
    const db = await loadDb();
    
    const tokenData = db.resetTokens.find((t: any) => t.token === token);
    
    if (!tokenData || tokenData.expires < Date.now()) {
      return res.status(400).json({ error: "Invalid or expired token" });
    }
    
    const patient = db.patients.find((p: any) => p.email === tokenData.email);
    if (patient) {
      patient.password = await bcrypt.hash(newPassword, 10);
      db.resetTokens = db.resetTokens.filter((t: any) => t.token !== token); // Remove used token
      await saveDb(db);
      res.json({ success: true, message: "Password updated successfully" });
    } else {
      res.status(404).json({ error: "User not found" });
    }
  });

  app.post("/api/patient/medical-history", async (req, res) => {
    const { email, medicalHistory } = req.body;
    const db = await loadDb();
    
    const patientIndex = db.patients.findIndex((p: any) => p.email === email);
    if (patientIndex === -1) {
      return res.status(404).json({ error: "User not found" });
    }
    
    db.patients[patientIndex].medicalHistory = medicalHistory;
    await saveDb(db);
    
    const { password: _, ...patientWithoutPassword } = db.patients[patientIndex];
    res.json({ success: true, patient: patientWithoutPassword });
  });

  app.post("/api/consultations", async (req, res) => {
    const { patientId, diagnosis, complaints, attachments, paymentStatus } = req.body;
    const db = await loadDb();
    
    const consultation = { 
      id: db.consultations.length + 1, 
      patientId, 
      diagnosis, 
      complaints, 
      attachments,
      paymentStatus, 
      status: 'pending', 
      createdAt: new Date() 
    };
    
    db.consultations.push(consultation);
    await saveDb(db);
    
    res.json({ success: true, consultation });
  });

  app.get("/api/doctor/consultations", async (req, res) => {
    const { specialization } = req.query;
    const db = await loadDb();
    // Include patient details for each consultation
    let filteredConsultations = db.consultations;
    
    if (specialization) {
      filteredConsultations = db.consultations.filter((c: any) => {
        try {
          const diag = JSON.parse(c.diagnosis);
          return diag.domains.some((d: any) => 
            d.name.toLowerCase().includes(String(specialization).toLowerCase()) ||
            String(specialization).toLowerCase().includes(d.name.toLowerCase())
          );
        } catch (e) {
          return true; // If can't parse, show it anyway or handle differently
        }
      });
    }

    const consultationsWithPatients = filteredConsultations.map((c: any) => {
      const patient = db.patients.find((p: any) => p.patientId === c.patientId);
      const { password: _, ...patientInfo } = patient || {};
      return { ...c, patient: patientInfo };
    });
    res.json(consultationsWithPatients);
  });

  app.post("/api/doctor/consultations/:id/prescribe", async (req, res) => {
    const { id } = req.params;
    const { prescription, labs, advice, remarks, diagnosis } = req.body;
    const db = await loadDb();
    
    const consultationIndex = db.consultations.findIndex((c: any) => c.id === parseInt(id));
    if (consultationIndex === -1) {
      return res.status(404).json({ error: "Consultation not found" });
    }
    
    db.consultations[consultationIndex].doctorPrescription = prescription;
    db.consultations[consultationIndex].doctorLabs = labs;
    db.consultations[consultationIndex].doctorAdvice = advice;
    db.consultations[consultationIndex].doctorRemarks = remarks;
    if (diagnosis) {
      db.consultations[consultationIndex].diagnosis = diagnosis;
    }
    db.consultations[consultationIndex].status = 'reviewed';
    
    await saveDb(db);
    res.json({ success: true, consultation: db.consultations[consultationIndex] });
  });

  app.get("/api/doctor/secondary-opinions", async (req, res) => {
    const db = await loadDb();
    const opinionsWithPatients = db.secondaryOpinions.map((o: any) => {
      const patient = db.patients.find((p: any) => p.patientId === o.patientId);
      const { password: _, ...patientInfo } = patient || {};
      return { ...o, patient: patientInfo };
    });
    res.json(opinionsWithPatients);
  });

  app.post("/api/doctor/secondary-opinions/:id/review", async (req, res) => {
    const { id } = req.params;
    const { remarks } = req.body;
    const db = await loadDb();
    
    const opinionIndex = db.secondaryOpinions.findIndex((o: any) => o.id === parseInt(id));
    if (opinionIndex === -1) {
      return res.status(404).json({ error: "Secondary opinion request not found" });
    }
    
    db.secondaryOpinions[opinionIndex].doctorRemarks = remarks;
    db.secondaryOpinions[opinionIndex].status = 'reviewed';
    
    await saveDb(db);
    res.json({ success: true, opinion: db.secondaryOpinions[opinionIndex] });
  });

  app.get("/api/patient/consultations/:patientId", async (req, res) => {
    const { patientId } = req.params;
    console.log(`Fetching consultations for patient: ${patientId}`);
    const db = await loadDb();
    const patientConsultations = db.consultations.filter((c: any) => c.patientId === patientId);
    res.json(patientConsultations);
  });

  app.post("/api/secondary-opinions", async (req, res) => {
    const { patientId, hospitalSummary } = req.body;
    const db = await loadDb();
    
    const request = {
      id: db.secondaryOpinions.length + 1,
      patientId,
      hospitalSummary,
      status: 'pending',
      createdAt: new Date()
    };
    
    db.secondaryOpinions.push(request);
    await saveDb(db);
    res.json({ success: true, request });
  });

  app.get("/api/secondary-opinions/:patientId", async (req, res) => {
    const { patientId } = req.params;
    const db = await loadDb();
    const requests = db.secondaryOpinions.filter((r: any) => r.patientId === patientId);
    res.json(requests);
  });

  app.get("/api/doctors", async (req, res) => {
    const db = await loadDb();
    
    // Generate mock doctors if none exist
    if (db.doctorProfiles.length === 0) {
      const mockDoctors = [
        {
          id: "doc-1",
          name: "Dr. Sarah Smith",
          specialty: "Cardiologist",
          bio: "Dr. Smith has over 15 years of experience in cardiovascular health. She specializes in preventive cardiology and heart failure management.",
          rating: 4.9,
          experience: "15+ Years",
          imageUrl: "https://picsum.photos/seed/doc1/200/200"
        },
        {
          id: "doc-2",
          name: "Dr. James Johnson",
          specialty: "Dermatologist",
          bio: "Expert in skin conditions, James focuses on holistic dermatological care and advanced treatment for chronic skin issues.",
          rating: 4.7,
          experience: "10+ Years",
          imageUrl: "https://picsum.photos/seed/doc2/200/200"
        },
        {
          id: "doc-3",
          name: "Dr. Emily Williams",
          specialty: "Pediatrician",
          bio: "Dr. Williams is dedicated to providing compassionate care for children of all ages, from newborns to adolescents.",
          rating: 4.8,
          experience: "12+ Years",
          imageUrl: "https://picsum.photos/seed/doc3/200/200"
        }
      ];
      db.doctorProfiles = mockDoctors;
      await saveDb(db);
    }
    
    res.json(db.doctorProfiles);
  });

  app.get("/api/slots", async (req, res) => {
    const db = await loadDb();
    
    // Generate mock doctors if none exist (redundant but safe)
    if (db.doctorProfiles.length === 0) {
      db.doctorProfiles = [
        {
          id: "doc-1",
          name: "Dr. Sarah Smith",
          specialty: "Cardiologist",
          bio: "Dr. Smith has over 15 years of experience in cardiovascular health. She specializes in preventive cardiology and heart failure management.",
          rating: 4.9,
          experience: "15+ Years",
          imageUrl: "https://picsum.photos/seed/doc1/200/200"
        },
        {
          id: "doc-2",
          name: "Dr. James Johnson",
          specialty: "Dermatologist",
          bio: "Expert in skin conditions, James focuses on holistic dermatological care and advanced treatment for chronic skin issues.",
          rating: 4.7,
          experience: "10+ Years",
          imageUrl: "https://picsum.photos/seed/doc2/200/200"
        },
        {
          id: "doc-3",
          name: "Dr. Emily Williams",
          specialty: "Pediatrician",
          bio: "Dr. Williams is dedicated to providing compassionate care for children of all ages, from newborns to adolescents.",
          rating: 4.8,
          experience: "12+ Years",
          imageUrl: "https://picsum.photos/seed/doc3/200/200"
        }
      ];
      await saveDb(db);
    }
    
    // Generate mock slots if none exist
    if (db.slots.length === 0) {
      const doctors = db.doctorProfiles;
      const now = new Date();
      now.setMinutes(0, 0, 0);
      
      for (let i = 1; i <= 5; i++) { // Next 5 days
        for (let j = 9; j <= 17; j++) { // 9 AM to 5 PM
          const startTime = new Date(now);
          startTime.setDate(now.getDate() + i);
          startTime.setHours(j);
          
          const endTime = new Date(startTime);
          endTime.setHours(j + 1);
          
          const doctor = doctors[Math.floor(Math.random() * doctors.length)];
          
          db.slots.push({
            id: `slot-${i}-${j}-${doctor.id}`,
            startTime: startTime.toISOString(),
            endTime: endTime.toISOString(),
            isAvailable: true,
            doctorName: doctor.name,
            doctorId: doctor.id
          });
        }
      }
      await saveDb(db);
    }

    const now = new Date();
    const availableSlots = db.slots.filter((s: any) => s.isAvailable && new Date(s.startTime) > now);
    res.json(availableSlots);
  });

  app.post("/api/appointments", async (req, res) => {
    const { patientId, slotId, consultationId } = req.body;
    const db = await loadDb();
    
    const slotIndex = db.slots.findIndex((s: any) => s.id === slotId);
    if (slotIndex === -1 || !db.slots[slotIndex].isAvailable) {
      return res.status(400).json({ error: "Slot not available" });
    }
    
    const appointment = {
      id: db.appointments.length + 1,
      patientId,
      slotId,
      consultationId,
      status: 'scheduled',
      createdAt: new Date()
    };
    
    db.slots[slotIndex].isAvailable = false;
    db.appointments.push(appointment);
    
    // Update consultation with slot info
    const consultationIndex = db.consultations.findIndex((c: any) => c.id === consultationId);
    if (consultationIndex !== -1) {
      db.consultations[consultationIndex].scheduledSlotId = slotId;
    }
    
    await saveDb(db);
    res.json({ success: true, appointment });
  });

  app.get("/api/appointments/:patientId", async (req, res) => {
    const { patientId } = req.params;
    const db = await loadDb();
    const patientAppointments = db.appointments.filter((a: any) => a.patientId === patientId).map((a: any) => {
      const slot = db.slots.find((s: any) => s.id === a.slotId);
      return { ...a, slot };
    });
    res.json(patientAppointments);
  });

  app.post("/api/feedback", async (req, res) => {
    const { appointmentId, patientId, doctorId, rating, comment } = req.body;
    const db = await loadDb();
    
    const feedback = {
      id: db.feedback.length + 1,
      appointmentId,
      patientId,
      doctorId,
      rating,
      comment,
      createdAt: new Date()
    };
    
    db.feedback.push(feedback);
    
    // Update appointment with feedbackId
    const appointmentIndex = db.appointments.findIndex((a: any) => a.id === appointmentId);
    if (appointmentIndex !== -1) {
      db.appointments[appointmentIndex].feedbackId = feedback.id;
    }
    
    // Update doctor rating
    const doctorIndex = db.doctorProfiles.findIndex((d: any) => d.id === doctorId);
    if (doctorIndex !== -1) {
      const doctorFeedback = db.feedback.filter((f: any) => f.doctorId === doctorId);
      const totalRating = doctorFeedback.reduce((sum: number, f: any) => sum + f.rating, 0);
      db.doctorProfiles[doctorIndex].rating = parseFloat((totalRating / doctorFeedback.length).toFixed(1));
    }
    
    await saveDb(db);
    res.json({ success: true, feedback });
  });

  app.get("/api/feedback/doctor/:doctorId", async (req, res) => {
    const { doctorId } = req.params;
    const db = await loadDb();
    const doctorFeedback = db.feedback.filter((f: any) => f.doctorId === doctorId).map((f: any) => {
      const patient = db.patients.find((p: any) => p.patientId === f.patientId);
      return { ...f, patientName: patient?.name || 'Anonymous' };
    });
    res.json(doctorFeedback);
  });

  app.get("/api/vitals/:patientId", async (req, res) => {
    const { patientId } = req.params;
    const db = await loadDb();
    const patientVitals = db.vitals.filter((v: any) => v.patientId === patientId);
    res.json(patientVitals);
  });

  app.post("/api/vitals", async (req, res) => {
    const { patientId, heartRate, bloodPressureSys, bloodPressureDia, temperature, oxygenLevel, weight } = req.body;
    const db = await loadDb();
    
    const vitalRecord = {
      id: db.vitals.length + 1,
      patientId,
      heartRate,
      bloodPressureSys,
      bloodPressureDia,
      temperature,
      oxygenLevel,
      weight,
      createdAt: new Date()
    };
    
    db.vitals.push(vitalRecord);
    await saveDb(db);
    res.json({ success: true, vitalRecord });
  });

  app.post("/api/doctor/update-specialization", async (req, res) => {
    const { email, specialization } = req.body;
    const db = await loadDb();
    const patientIndex = db.patients.findIndex((p: any) => p.email === email);
    if (patientIndex !== -1) {
      db.patients[patientIndex].specialization = specialization;
      await saveDb(db);
      const { password: _, ...patientWithoutPassword } = db.patients[patientIndex];
      res.json({ success: true, patient: patientWithoutPassword });
    } else {
      res.status(404).json({ error: "User not found" });
    }
  });

  // Vite middleware for development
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
