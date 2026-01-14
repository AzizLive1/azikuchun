
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Message } from "../types";

const API_KEY = process.env.API_KEY || "";

export const geminiService = {
  async chatStream(history: Message[], onChunk: (text: string) => void) {
    if (!API_KEY) {
      throw new Error("Gemini API Key is missing");
    }

    const ai = new GoogleGenAI({ apiKey: API_KEY });
    
    // Convert our internal message format to Gemini's history format
    const contents = history.map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }]
    }));

    // The user's last message is handled as the current prompt if we use sendMessageStream, 
    // but here we just pass the full contents to generateContentStream for control.
    const responseStream = await ai.models.generateContentStream({
      model: 'gemini-3-flash-preview',
      contents: contents,
      config: {
        systemInstruction: "You are 'Azizbek Mavlonov AI', a highly intelligent, professional, and friendly AI assistant. You help users with complex tasks, coding, and general inquiries. Always maintain a production-ready, enterprise-grade tone. Never refer to yourself as Gemini or a generic LLM. You are Azizbek Mavlonov AI.",
        temperature: 0.7,
      },
    });

    let fullText = "";
    for await (const chunk of responseStream) {
      const text = (chunk as GenerateContentResponse).text;
      if (text) {
        fullText += text;
        onChunk(text);
      }
    }
    
    return fullText;
  }
};
