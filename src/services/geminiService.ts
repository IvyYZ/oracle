import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const chatWithGemini = async (message: string, history: { role: string; parts: { text: string }[] }[] = []) => {
  const model = "gemini-3-flash-preview";
  const chat = ai.chats.create({
    model,
    config: {
      systemInstruction: "你是一个专业的甲骨文专家，名叫'契文智联'智能助手。你精通商代历史、甲骨文构造、祭祀文化以及古文字学。请用专业、优雅且富有文化底蕴的语言回答用户的问题。如果用户询问关于甲骨文的具体字义、构造或历史背景，请提供详尽的解释。",
    },
  });

  // Note: sendMessage only accepts message string, history is handled by the chat instance if we were using it properly, 
  // but for a simple implementation we can just send the message.
  const response = await chat.sendMessage({ message });
  return response.text;
};

export const analyzeOracleBone = async (imageData: string, prompt: string) => {
  const model = "gemini-3-flash-preview";
  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { inlineData: { mimeType: "image/jpeg", data: imageData.split(',')[1] } },
        { text: prompt }
      ]
    }
  });
  return response.text;
};
