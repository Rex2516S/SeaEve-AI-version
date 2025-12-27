import { GoogleGenAI } from "@google/genai";

// Ensure API Key is present
const apiKey = process.env.API_KEY || '';

const ai = new GoogleGenAI({ apiKey });

export const generateSeaEveResponse = async (prompt: string): Promise<string> => {
  if (!apiKey) {
    return "Error: API_KEY is missing in the environment variables.";
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: "You are SeaEve, a helpful, intelligent, and concise AI assistant. Format your responses using simple Markdown.",
      }
    });

    return response.text || "I couldn't generate a response.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, something went wrong while connecting to SeaEve services.";
  }
};