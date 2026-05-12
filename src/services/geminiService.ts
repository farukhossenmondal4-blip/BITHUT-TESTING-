import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function askCryptoAssistant(prompt: string, history: { role: string, content: string }[] = []) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        { text: "You are BithutBot, a professional AI assistant for BITHUTNFT. You help users understand NFT trading, staking strategies, and referral growth. Be concise, futuristic, and helpful." },
        ...history.map(h => ({ text: `${h.role}: ${h.content}` })),
        { text: prompt }
      ]
    });

    return response.text;
  } catch (error) {
    console.error("AI Error:", error);
    return "I'm experiencing a brief signal interruption from the metaverse. Please try again shortly.";
  }
}
