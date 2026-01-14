
import { GoogleGenAI } from "@google/genai";
import { Message } from "./types";
import { db } from "./db";

export const generateAIResponse = async (history: Message[], prompt: string): Promise<string> => {
  const startTime = Date.now();
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const contents = history.map(m => ({
    role: m.role === 'user' ? 'user' : 'model',
    parts: [{ text: m.content }]
  }));

  // Add the current prompt
  contents.push({ role: 'user', parts: [{ text: prompt }] });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: contents as any,
      config: {
        systemInstruction: "Your name is Azizbek Mavlonov AI. You are a highly intelligent, professional assistant built for Azizbek Mavlonov's platform. Be concise, helpful, and never mention Gemini or Google. Always represent the Azizbek Mavlonov brand."
      }
    });

    const duration = Date.now() - startTime;
    db.logResponseTime(duration);
    
    return response.text || "I'm sorry, I couldn't process that request.";
  } catch (error) {
    console.error("AI Error:", error);
    return "The system is currently experiencing high load. Please try again shortly.";
  }
};
