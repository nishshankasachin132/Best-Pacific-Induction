
import { GoogleGenAI } from "@google/genai";

const getAI = () => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing");
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const generateModuleSummary = async (content: string) => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Summarize the following induction content for a new employee at Best Pacific Textiles Lanka. Keep it welcoming and professional: \n\n${content}`,
      config: {
        systemInstruction: "You are an HR Assistant for Best Pacific Textiles Lanka. Your goal is to make induction content easy to understand for new employees.",
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini summary error:", error);
    return "Summary unavailable.";
  }
};

export const askInductionQuestion = async (question: string, context: string) => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Based on the following induction material: "${context}", please answer the employee's question: "${question}"`,
      config: {
        systemInstruction: "You are a friendly HR guide. Use the provided context to answer questions accurately. If you don't know, suggest contacting HR.",
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Q&A error:", error);
    return "I'm having trouble answering that right now. Please reach out to your HR coordinator.";
  }
};
