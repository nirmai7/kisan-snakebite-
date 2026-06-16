import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "20mb" }));

// Initialize Google Gemini SDK server-side
const apiKey = process.env.GEMINI_API_KEY || "";
const ai = new GoogleGenAI({
  apiKey: apiKey,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// A predefined list of regional clinics in agricultural zones with antivenom stocks and transport
const CLINICS_MOCK = [
  {
    id: "clinic-1",
    name: "Maharashtra Rural Medical Center",
    phone: "+91 98230 11022",
    address: "National Highway 4, near Agri-Coop, Karad Zone",
    latitude: 17.2855,
    longitude: 74.1834,
    distanceKm: 2.4,
    transportAvailable: true,
    transportContact: "+91 98230 11029",
    antivenomStock: {
      "Indian Cobra": 12,
      "Russell's Viper": 8,
      "Common Krait": 15,
      "Saw-scaled Viper": 6,
    },
  },
  {
    id: "clinic-2",
    name: "Sangli Community Health Clinic",
    phone: "+91 91583 44021",
    address: "Block B, Market Yard Road, Sangli Regional",
    latitude: 16.8524,
    longitude: 74.5815,
    distanceKm: 5.1,
    transportAvailable: true,
    transportContact: "+91 91583 44030",
    antivenomStock: {
      "Indian Cobra": 24,
      "Russell's Viper": 18,
      "Common Krait": 8,
      "Saw-scaled Viper": 10,
    },
  },
  {
    id: "clinic-3",
    name: "Satara Farmers Trauma Station",
    phone: "+91 71203 99344",
    address: "Tehsil Chowk, near Sugar Factory, Satara North",
    latitude: 17.6805,
    longitude: 73.9918,
    distanceKm: 9.7,
    transportAvailable: false,
    transportContact: "None Available",
    antivenomStock: {
      "Indian Cobra": 4,
      "Russell's Viper": 0, // Critical Out of stock!
      "Common Krait": 6,
      "Saw-scaled Viper": 2,
    },
  },
  {
    id: "clinic-4",
    name: "Western Ghats Rescue Outpost",
    phone: "+91 99012 34567",
    address: "Ghat Link Road, Foothills Area, Koyna Zone",
    latitude: 17.3992,
    longitude: 73.7431,
    distanceKm: 14.3,
    transportAvailable: true,
    transportContact: "+91 99012 34588",
    antivenomStock: {
      "Indian Cobra": 8,
      "Russell's Viper": 14,
      "Common Krait": 10,
      "Saw-scaled Viper": 12,
    },
  },
];

// Clinic list endpoint
app.get("/api/hospitals", (req, res) => {
  res.json({
    success: true,
    hospitals: CLINICS_MOCK,
  });
});

// Primary endpoint: Analyze patient status and snake image/description using Gemini
app.post("/api/gemini/analyze", async (req, res) => {
  const { description, symptoms, base64Image, location } = req.body;

  if (!apiKey) {
    return res.status(500).json({
      error: "Gemini API key is not configured inside system secrets.",
    });
  }

  try {
    const prompt = `
      You are an expert tropical herpetologist and emergency doctor specializing in agricultural snakebite management.
      A farmer has reported a potential snakebite. Analyze the data and return an assessment in strict, clean JSON format.

      Farmer Inputs:
      - Quick description: "${description || "None provided"}"
      - Selected symptoms: ${JSON.stringify(symptoms || [])}
      - Location coordinates: ${JSON.stringify(location || "Unknown")}

      Analyze carefully. If symptoms include local swelling, extreme pain, or bleeding, note high viper toxicity probability.
      If symptoms include ptosis (drooping eyes), weakness, or difficulty breathing, note neurotoxic cobra/krait probability.

      Return a response that conforms to this exact JSON structure:
      {
        "identifiedSpecies": "Name of snake (e.g. Indian Cobra (Naja naja) or Russell's Viper or Unknown Venomous)",
        "confidence": 0.85 (a decimal between 0 and 1),
        "isVenomous": true/false,
        "dangerLevel": "High" / "Medium" / "Low",
        "description": "Short diagnostic breakdown in simple farmer-friendly translation.",
        "symptomsSummary": "Brief overview of what these symptoms indicate.",
        "firstAidDo": [
          "List of 3 clear, highly critical DO steps in big bullet points. E.g., Immobilize the bitten limb, Stay extremely calm, Remove tight rings/jewelry."
        ],
        "firstAidDont": [
          "List of 3 critical WARNINGS. E.g., DO NOT apply a tourniquet, DO NOT cut or suck the wound, DO NOT drink alcohol or caffeine."
        ],
        "estimatedSeverity": "High" or "Medium" or "Low"
      }
    `;

    let response;

    if (base64Image) {
      // Handle multimodal diagnostic with snake photo
      const imagePart = {
        inlineData: {
          mimeType: "image/jpeg",
          data: base64Image,
        },
      };
      const textPart = { text: prompt };

      response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: { parts: [imagePart, textPart] },
        config: {
          responseMimeType: "application/json",
        },
      });
    } else {
      // Standard text-symptom-based diagnostic
      response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });
    }

    const textOutput = response.text || "{}";
    const parsed = JSON.parse(textOutput.trim());

    res.json({
      success: true,
      data: parsed,
    });
  } catch (err: any) {
    console.error("Gemini analysis error:", err);
    res.status(500).json({
      success: false,
      error: err.message || "Failed to parse snake classification data.",
    });
  }
});

// Chat support assistant with web grounding for clinical context
app.post("/api/gemini/chat", async (req, res) => {
  const { message, history } = req.body;

  if (!apiKey) {
    return res.status(500).json({
      error: "Gemini API key is not configured.",
    });
  }

  try {
    const promptContext = `
      You are "Kisan Rakshak AI" - a friendly, empathetic emergency snakebite medical assistant.
      You help agricultural workers, farmers, and family members in rural zones.
      Your answers must be:
      1. Short, conversational, and direct.
      2. Written in very simple, easy-to-understand terms.
      3. Focus heavily on life-saving guidance, encouraging them to access clinic care instantly.
      4. Use formatting like bullet points for clarity.
      
      Always remind users that tourniquets, incisions, and sucking wounds are dangerous myths and MUST be avoided.
    `;

    const chatSession = ai.chats.create({
      model: "gemini-3.5-flash",
      config: {
        systemInstruction: promptContext,
        tools: [{ googleSearch: {} }], // Ground safety lookups
      },
    });

    const response = await chatSession.sendMessage({ message: message });
    res.json({
      success: true,
      reply: response.text,
    });
  } catch (err: any) {
    console.error("Gemini Chat error:", err);
    res.status(500).json({
      success: false,
      error: err.message || "Support channel temporarily down.",
    });
  }
});

// Vite + Static serving setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite middleware mounted.");
  } else {
    // Production mode
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static production assets from:", distPath);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Farmer emergency portal running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
