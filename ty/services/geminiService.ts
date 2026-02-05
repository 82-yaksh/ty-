
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeVideoContext = async (title: string, artist: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate a creative mood, short AI description, and a Tailwind color gradient (e.g., 'from-cyan-500 to-blue-500') for a music video titled '${title}' by '${artist}'. Respond in JSON format.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            mood: { type: Type.STRING },
            aiDescription: { type: Type.STRING },
            colorTheme: { type: Type.STRING }
          },
          required: ["mood", "aiDescription", "colorTheme"]
        }
      }
    });

    const aiData = JSON.parse(response.text);
    return {
      ...aiData,
      views: 0,
      likes: 0,
      dislikes: 0
    };
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return {
      mood: "Unknown",
      aiDescription: "Analysis failed, but the vibe remains.",
      colorTheme: "from-gray-700 to-gray-900",
      views: 0,
      likes: 0,
      dislikes: 0
    };
  }
};
