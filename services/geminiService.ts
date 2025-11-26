import { GoogleGenAI } from "@google/genai";
import { YugiohCardData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeCardStrategy = async (card: YugiohCardData): Promise<string> => {
  try {
    const prompt = `
      Analyze the Yu-Gi-Oh! card "${card.name}" (Type: ${card.type}, Desc: ${card.desc}).
      Provide a concise strategic analysis in markdown format. 
      Include:
      1. Its main strength in the current meta (or historical significance).
      2. Best synergy cards or archetypes.
      3. Primary counters/weaknesses.
      
      Keep it under 200 words. Be professional yet enthusiastic like a tournament commentator.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Analysis complete.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Unable to analyze card at this moment due to connection interference from the Shadow Realm.";
  }
};
