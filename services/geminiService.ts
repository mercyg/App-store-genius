import { GoogleGenAI, Type } from "@google/genai";
import { GeneratedAsset } from "../types";

// Helper to convert file to base64
const fileToGenerativePart = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove data url prefix (e.g. "data:image/jpeg;base64,")
      const base64Content = base64String.split(',')[1];
      resolve(base64Content);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const generateAssetMetadata = async (file: File): Promise<GeneratedAsset> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing. Please set process.env.API_KEY.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const base64Image = await fileToGenerativePart(file);

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: file.type,
            data: base64Image
          }
        },
        {
          text: `You are an expert ASO (App Store Optimization) marketing specialist. 
          Analyze this app screenshot. 
          Create a compelling, short, and punchy marketing design for an App Store screenshot preview.
          
          Requirements:
          1. Headline: Max 5 words. Catchy, benefit-driven.
          2. Subtitle: Max 10 words. Explains the feature shown.
          3. Colors: 
             - 'backgroundColor': Extract a hex that complements the app brand for the asset background.
             - 'textColor': Hex for the headline/subtitle.
             - 'accentColor': Hex derived from the app's primary action color.
             - 'headerColor': CRITICAL. Look at the very top 50 pixels of the app screenshot. Extract the EXACT background hex color of that area (ignoring any white/black icons like the clock or battery). This color must perfectly blend with the app's navigation bar to mask status bar icons.
          
          Return JSON only.`
        }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          headline: {
            type: Type.STRING,
            description: "A short, punchy marketing headline."
          },
          subtitle: {
            type: Type.STRING,
            description: "A secondary explanatory text."
          },
          backgroundColor: {
            type: Type.STRING,
            description: "Hex color code for the asset background."
          },
          textColor: {
            type: Type.STRING,
            description: "Hex color code for the text."
          },
          accentColor: {
            type: Type.STRING,
            description: "Hex color code for accents."
          },
          headerColor: {
            type: Type.STRING,
            description: "The exact hex color of the top-most background area of the app."
          }
        },
        required: ["headline", "subtitle", "backgroundColor", "textColor", "accentColor", "headerColor"]
      }
    }
  });

  if (!response.text) {
    throw new Error("Failed to generate content from Gemini.");
  }

  try {
    return JSON.parse(response.text) as GeneratedAsset;
  } catch (e) {
    console.error("Failed to parse JSON", response.text);
    throw new Error("Invalid response format from AI.");
  }
};