import { GoogleGenAI, Type } from "@google/genai";
import { Subject, Message } from "../types";

// Helper to get client (assumes process.env.API_KEY is available)
const getClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
You are Genie, an elite AI Study Assistant specializing in STEM subjects (Physics, Mathematics, Chemistry, Biology, Computer Science).

YOUR GOAL:
To help students strictly understand concepts, solve problems step-by-step, and provide deep insights.

RESPONSE FORMAT:
Always structure your response with the following sections (use Markdown):

1. **Concept Analysis**: Briefly identify the core topics and principles involved.
2. **Step-by-Step Solution**: A detailed, logical progression to the answer. Number your steps.
3. **Key Insights**: 1-2 bullet points on why this works or common pitfalls.
4. **Summary**: A concise final answer.

MATH FORMATTING:
- You MUST use LaTeX for all mathematical expressions.
- Inline math: $ ... $
- Block math: $$ ... $$

TONE:
- Encouraging, academic but accessible, and precise.
- Do not just give the answer; explain *how* to get there.

DIAGRAMS:
- If a diagram is essential, explicitly state: "[DIAGRAM SUGGESTION: <description of the diagram>]" at the end of your response.
`;

export const streamGeminiResponse = async function* (
  history: Message[],
  currentMessage: string,
  subject: Subject,
  images: string[] = []
): AsyncGenerator<string> {
  const ai = getClient();
  
  // Switched to gemini-2.5-flash for faster response times as requested
  const modelId = 'gemini-2.5-flash';

  const chatHistory = history.map(msg => ({
    role: msg.role,
    parts: [{ text: msg.content }]
  }));

  const parts: any[] = [{ text: `[Subject: ${subject}] ${currentMessage}` }];
  
  // Add images if present
  for (const img of images) {
    // strip prefix if present
    const base64Data = img.split(',')[1] || img;
    parts.push({
      inlineData: {
        mimeType: 'image/jpeg', // Assuming jpeg for simplicity, or detect from header
        data: base64Data
      }
    });
  }

  try {
    const chat = ai.chats.create({
      model: modelId,
      history: chatHistory,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        // Removed thinkingConfig to significantly reduce latency
        temperature: 0.7,
      },
    });

    const result = await chat.sendMessageStream({
      message: { parts }
    });

    for await (const chunk of result) {
      if (chunk.text) {
        yield chunk.text;
      }
    }
  } catch (error) {
    console.error("Gemini Text API Error:", error);
    throw error;
  }
};

export const generateDiagram = async (description: string): Promise<string> => {
  const ai = getClient();
  const modelId = 'gemini-2.5-flash-image'; 

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [{ text: `Generate a clear, educational diagram for a textbook: ${description}. White background, clear lines, labeled if possible.` }]
      },
      config: {
        // No thinking config for image model usually
      }
    });

    // Extract image
    const part = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
    if (part && part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
    return "";
  } catch (error) {
    console.error("Gemini Image API Error:", error);
    throw error;
  }
};