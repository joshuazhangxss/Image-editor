import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

// Initialize the client with the API key from the environment
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const IMAGE_MODEL_ID = 'gemini-2.5-flash-image';
const TEXT_MODEL_ID = 'gemini-2.5-flash';

const SAFETY_SETTINGS = [
  { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
  { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
  { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
  { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
];

/**
 * Helper to parse the response and extract the image.
 */
const parseImageResponse = (response: GenerateContentResponse): string => {
  // Check if candidates exist
  if (!response.candidates || response.candidates.length === 0) {
    throw new Error("The model returned no candidates. This might be due to a temporary service issue.");
  }

  const candidate = response.candidates[0];

  // Handle cases where generation stopped without content
  if (!candidate.content) {
    if (candidate.finishReason === 'IMAGE_OTHER') {
      throw new Error("The model was unable to generate the image. This usually happens if the prompt contradicts internal generation policies or is too complex.");
    }
    if (candidate.finishReason === 'SAFETY') {
      throw new Error("The request was blocked by the AI model's hard-coded server-side safety filters.");
    }
    if (candidate.finishReason === 'PROHIBITED_CONTENT' || candidate.finishReason === 'RECITATION') {
      throw new Error("The request was blocked by the AI provider's strict server-side policies (Prohibited Content).");
    }
    if (candidate.finishReason) {
      throw new Error(`Generation stopped. Reason: ${candidate.finishReason}`);
    }
    throw new Error("The model returned no content.");
  }

  // Iterate through parts to find the image
  const parts = candidate.content.parts;
  
  if (!parts || parts.length === 0) {
     if (candidate.finishReason) {
       throw new Error(`Generation stopped with reason: ${candidate.finishReason}`);
     }
     throw new Error("No content parts generated from the model.");
  }

  let generatedImageUrl = '';

  for (const part of parts) {
    if (part.inlineData && part.inlineData.data) {
      const base64Data = part.inlineData.data;
      const outputMime = part.inlineData.mimeType || 'image/png';
      generatedImageUrl = `data:${outputMime};base64,${base64Data}`;
      break; 
    }
  }

  // If no image was found, check for text response
  if (!generatedImageUrl) {
    const textPart = parts.find(p => p.text);
    if (textPart && textPart.text) {
      throw new Error(`Model message: ${textPart.text}`);
    }
    throw new Error("The model processed the request but did not return an image.");
  }

  return generatedImageUrl;
};

/**
 * Edits an image based on a text prompt using Gemini 2.5 Flash Image.
 */
export const editImageWithGemini = async (
  base64Image: string,
  mimeType: string,
  prompt: string
): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: IMAGE_MODEL_ID,
      contents: [
        {
          parts: [
            {
              inlineData: {
                data: base64Image,
                mimeType: mimeType,
              },
            },
            {
              text: prompt,
            },
          ],
        }
      ],
      config: {
        systemInstruction: "You are an expert image editor. Edit the provided image exactly as described by the user.",
        safetySettings: SAFETY_SETTINGS,
      }
    });

    return parseImageResponse(response);

  } catch (error: any) {
    console.error("Error calling Gemini API (Edit):", error);
    if (error.message?.includes('SAFETY')) {
      throw new Error("The request was blocked by safety filters.");
    }
    throw error;
  }
};

/**
 * Generates a new image based on a text prompt using Gemini 2.5 Flash Image.
 */
export const generateImageWithGemini = async (
  prompt: string
): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: IMAGE_MODEL_ID,
      contents: [
        {
          parts: [
            {
              text: prompt,
            },
          ],
        }
      ],
      config: {
        systemInstruction: "You are an expert digital artist. Create a high-quality image exactly as described by the user.",
        safetySettings: SAFETY_SETTINGS,
      }
    });

    return parseImageResponse(response);

  } catch (error: any) {
    console.error("Error calling Gemini API (Create):", error);
    if (error.message?.includes('SAFETY')) {
      throw new Error("The request was blocked by safety filters.");
    }
    throw error;
  }
};

/**
 * Enhances a simple prompt into a descriptive, artistic one using Gemini 2.5 Flash.
 */
export const enhancePrompt = async (originalPrompt: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: TEXT_MODEL_ID,
      contents: [
        {
          parts: [
            {
              text: `Rewrite the following image generation prompt to be more descriptive, artistic, and detailed, suitable for a high-quality AI image generator. Keep it under 300 characters. Prompt: "${originalPrompt}"`,
            },
          ],
        }
      ],
      config: {
        safetySettings: SAFETY_SETTINGS,
      }
    });

    return response.text || originalPrompt;

  } catch (error: any) {
    console.error("Error calling Gemini API (Enhance Prompt):", error);
    return originalPrompt; // Fallback to original if API fails
  }
};
