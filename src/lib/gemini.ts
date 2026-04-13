import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export type MediumType = 'billboard' | 'newspaper' | 'social';

export interface GenerationResult {
  imageUrl: string;
  medium: MediumType;
}

export async function generateBrandImage(productDescription: string, medium: MediumType): Promise<string> {
  const mediumPrompts: Record<MediumType, string> = {
    billboard: "A professional outdoor billboard advertisement design. The image is the advertisement itself, a wide-format commercial graphic with the product as the hero and bold, clean branding. High-end studio photography style.",
    newspaper: "A professional full-page print advertisement design for a premium magazine or newspaper. The image is the advertisement itself, a vertical-format commercial graphic with elegant typography, plenty of white space, and the product as the hero.",
    social: "A sleek, modern social media advertisement design. The image is the advertisement itself, a square-format commercial graphic with a clean aesthetic and the product as the hero."
  };

  const aspectRatios: Record<MediumType, "16:9" | "3:4" | "1:1"> = {
    billboard: "16:9",
    newspaper: "3:4",
    social: "1:1"
  };

  const prompt = `
    Generate a high-quality professional commercial image.
    PRODUCT: ${productDescription}
    MEDIUM: ${mediumPrompts[medium]}
    
    STRICT CONSTRAINTS:
    - NO PEOPLE. Do not include any humans, faces, or body parts.
    - Focus exclusively on the product and its presentation in the medium.
    - Maintain strict product consistency based on the description: ${productDescription}.
    - Commercial photography style, sharp focus, professional lighting.
  `.trim();

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatios[medium],
        },
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    
    throw new Error("No image data received from Gemini");
  } catch (error) {
    console.error("Error generating image:", error);
    throw error;
  }
}
