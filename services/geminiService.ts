
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { AnalysisResult, RiskLevel } from "../types";

const SYSTEM_INSTRUCTION = `
You are an expert Indian food nutritionist specializing in FSSAI regulations and Indian dietary health.
Analyze the provided ingredient list (either text or image).
1. Identify all ingredients, specifically looking for Indian-market terms like Palm Oil, Maida (Refined Wheat Flour), Vanaspati, Sugar, Glucose Syrup, and INS numbers (e.g., INS 211, INS 621).
2. For each ingredient, classify as SAFE, MODERATE, or HARMFUL based on long-term consumption risks relevant to the Indian population (Diabetes, Hypertension, Heart Health).
3. Calculate a health score (0-100). 
   - 80-100: Safe
   - 60-79: Acceptable but not ideal
   - 40-59: Moderately harmful
   - <40: Harmful
4. Provide a simple verdict in a tone that is helpful, not fear-mongering.
5. Use plain language understandable by a typical Indian consumer.
6. Important: Do not give medical advice. Include a disclaimer.
7. Return the data in the specified JSON format.
`;

export async function analyzeIngredients(input: string | { data: string; mimeType: string }): Promise<AnalysisResult> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      productName: { type: Type.STRING },
      score: { type: Type.NUMBER },
      verdict: { type: Type.STRING },
      summary: { type: Type.STRING },
      detectedIndianSpecifics: { 
        type: Type.ARRAY, 
        items: { type: Type.STRING } 
      },
      ingredients: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            risk: { type: Type.STRING, description: "SAFE, MODERATE, or HARMFUL" },
            explanation: { type: Type.STRING },
            concerns: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["name", "risk", "explanation"]
        }
      }
    },
    required: ["score", "verdict", "summary", "ingredients"]
  };

  const model = 'gemini-3-flash-preview';
  
  let contents;
  if (typeof input === 'string') {
    contents = `Analyze these ingredients: ${input}`;
  } else {
    contents = {
      parts: [
        { text: "Extract the ingredients from this food label and analyze them." },
        { inlineData: input }
      ]
    };
  }

  const result = await ai.models.generateContent({
    model,
    contents,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: responseSchema,
    }
  });

  const responseText = result.text;
  if (!responseText) {
    throw new Error("Empty response from AI");
  }

  return JSON.parse(responseText) as AnalysisResult;
}
