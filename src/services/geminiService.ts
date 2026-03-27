import { GoogleGenAI, Modality, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const getDiagnosis = async (data: {
  presentComplaint: string;
  pastComplaint: string;
  knownCase: string;
  drugHistory: string;
  age: number;
  sex: string;
  vitals?: {
    heartRate: number;
    bpSys: number;
    bpDia: number;
    temp: number;
    spo2: number;
    weight: number;
  };
  attachments?: { mimeType: string; data: string }[];
}) => {
  const vitalsInfo = data.vitals ? `
    Vitals:
    Heart Rate: ${data.vitals.heartRate} bpm
    Blood Pressure: ${data.vitals.bpSys}/${data.vitals.bpDia} mmHg
    Temperature: ${data.vitals.temp} °F
    Oxygen Level (SpO2): ${data.vitals.spo2}%
    Weight: ${data.vitals.weight} kg
  ` : 'Vitals: Not provided';

  const prompt = `
    You are a professional medical consultant. Based on the following patient information, vitals, and any attached visual evidence (images/videos), provide a detailed analysis.
    
    Patient Info:
    Age: ${data.age}
    Sex: ${data.sex}
    Present Complaint: ${data.presentComplaint}
    Past Complaint: ${data.pastComplaint}
    Known Case: ${data.knownCase}
    Drug History: ${data.drugHistory}
    ${vitalsInfo}
    
    Your task:
    1. Read the case carefully.
    2. Decide which medical domain(s) this case should be referred to (e.g., General Medicine, General Surgery, Orthopedics, Cardiology, etc.). It could be a single domain or multiple domains.
    3. For each recommended domain, provide:
       - The name of the domain.
       - A brief reason why this domain is relevant.
       - An estimated expense range (in INR).
       - A separate, detailed prescription (medicines, tests, or advice) specific to that domain.
    4. Provide a clear "Provisional Diagnosis" (the most likely condition).
    5. Provide an overall summary and urgency level.

    Return the response in a structured JSON format.
  `;

  const parts: any[] = [{ text: prompt }];
  
  if (data.attachments) {
    data.attachments.forEach(attachment => {
      parts.push({
        inlineData: {
          mimeType: attachment.mimeType,
          data: attachment.data
        }
      });
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ parts }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            primaryDiagnosis: { type: Type.STRING, description: "The most likely medical condition" },
            summary: { type: Type.STRING },
            urgency: { type: Type.STRING, description: "Low, Medium, or High" },
            domains: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  reason: { type: Type.STRING },
                  estimatedExpense: { type: Type.STRING },
                  prescription: { type: Type.STRING, description: "Detailed prescription for this domain" }
                },
                required: ["name", "reason", "estimatedExpense", "prescription"]
              }
            }
          },
          required: ["primaryDiagnosis", "summary", "urgency", "domains"]
        }
      }
    });
    return response.text;
  } catch (error) {
    console.error("Diagnosis Error:", error);
    return JSON.stringify({
      summary: "Unable to generate diagnosis at this time. Please consult a doctor directly.",
      urgency: "High",
      domains: []
    });
  }
};

export const startMedicalChat = async (patientInfo: { age: number; sex: string }) => {
  try {
    const chat = ai.chats.create({
      model: "gemini-3-flash-preview",
      config: {
        systemInstruction: `You are an empathetic and professional AI Doctor. Your goal is to gather detailed medical information from a patient (Age: ${patientInfo.age}, Sex: ${patientInfo.sex}) to help them prepare for a consultation. 
        Ask one clear, relevant question at a time. 
        Start by asking about their primary concern or symptoms. 
        Be concise, professional, and empathetic. 
        Do not provide a final diagnosis, but gather enough information (symptoms, duration, severity, aggravating/relieving factors). 
        After 5-6 questions, or when you have enough info, provide a summary of the gathered information and suggest they proceed to a formal consultation.`,
      },
    });
    const response = await chat.sendMessage({ message: "Hello, I am your AI Medical Assistant. How can I help you today?" });
    return { chat, text: response.text };
  } catch (error) {
    console.error("Chat Start Error:", error);
    return null;
  }
};

export const getSpeechFromText = async (text: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Read this medical diagnosis clearly: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    return base64Audio;
  } catch (error) {
    console.error("TTS Error:", error);
    return null;
  }
};
