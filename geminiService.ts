
import { GoogleGenAI, Type } from "@google/genai";
import { ANALYSIS_SYSTEM_PROMPT } from "./constants";
import { ImageType } from "./types";

export const analyzeArticle = async (text: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze this article and suggest image placements: \n\n ${text}`,
    config: {
      systemInstruction: ANALYSIS_SYSTEM_PROMPT,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          slots: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                paragraphIndex: { type: Type.NUMBER },
                type: { type: Type.STRING },
                prompt: { type: Type.STRING },
                reason: { type: Type.STRING }
              },
              required: ["paragraphIndex", "type", "prompt", "reason"]
            }
          }
        },
        required: ["slots"]
      }
    }
  });

  try {
    return JSON.parse(response.text || '{"slots":[]}');
  } catch (e) {
    console.error("Failed to parse AI response", e);
    return { slots: [] };
  }
};

export const generateImage = async (prompt: string, aspectRatio: "1:1" | "16:9" | "4:3" = "16:9") => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [{ text: prompt }]
    },
    config: {
      imageConfig: {
        aspectRatio: aspectRatio
      }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image data returned from model");
};

export const editImageWithPrompt = async (base64Image: string, editPrompt: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const mimeType = 'image/png';
  const cleanBase64 = base64Image.replace(/^data:image\/\w+;base64,/, '');

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          inlineData: {
            data: cleanBase64,
            mimeType: mimeType,
          },
        },
        {
          text: editPrompt,
        },
      ],
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("Failed to edit image");
};
