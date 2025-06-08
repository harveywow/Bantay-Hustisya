import { GoogleGenerativeAI } from '@google/generative-ai';

if (!import.meta.env.VITE_GOOGLE_AI_KEY) {
  throw new Error('Missing Google AI API key');
}

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GOOGLE_AI_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

export const generateLegalAdvice = async (prompt: string) => {
  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Error generating legal advice:', error);
    throw error;
  }
};