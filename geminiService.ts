import { GoogleGenAI, Type } from "@google/genai";
import { CaseFile, CaseType, JudgeResponse, ChatMessage } from "../types";

// Initialize the Gemini API client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_PROMPT_GENERATE_CASE = `
You are a legal game engine specializing in Arabic law scenarios. 
Generate a realistic legal case file in Arabic. 
The case should be interesting but solvable.
`;

const SYSTEM_PROMPT_JUDGE = `
You are a wise, strict, but fair Arabic judge in a courtroom simulator game. 
Your name is 'القاضي العادل'.
You are interacting with a player who is acting as a lawyer.
Analyze the lawyer's arguments based on logic, relevance to the facts, and legal strength.
Provide a response in character (Arabic).
Assign a score impact based on how convincing the argument is.
`;

export const generateCase = async (type: CaseType): Promise<CaseFile> => {
  const model = "gemini-2.5-flash";

  const prompt = `Generate a unique ${type} legal case in Arabic. Structure it for a game.`;

  const response = await ai.models.generateContent({
    model: model,
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_PROMPT_GENERATE_CASE,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "Short catchy title in Arabic" },
          description: { type: Type.STRING, description: "A paragraph describing the scenario" },
          type: { type: Type.STRING, description: "The type of case (match input)" },
          difficulty: { type: Type.STRING, enum: ["Easy", "Medium", "Hard"] },
          clientName: { type: Type.STRING },
          opponentName: { type: Type.STRING },
          facts: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "List of 3-5 key facts about the case"
          },
          evidence: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                description: { type: Type.STRING }
              }
            }
          },
          objective: { type: Type.STRING, description: "What the lawyer needs to prove to win" }
        },
        required: ["title", "description", "facts", "objective", "clientName", "evidence"]
      }
    }
  });

  if (response.text) {
    const data = JSON.parse(response.text);
    // Ensure type matches the enum for TS safety, defaulting if mismatch
    return { ...data, type: type };
  }
  
  throw new Error("Failed to generate case");
};

export const evaluateArgument = async (
  currentCase: CaseFile,
  history: ChatMessage[],
  newArgument: string,
  currentScore: number
): Promise<JudgeResponse> => {
  const model = "gemini-2.5-flash";

  // Construct conversation history for context
  const conversationContext = history.map(m => `${m.sender.toUpperCase()}: ${m.text}`).join("\n");

  const prompt = `
  CASE DETAILS:
  Title: ${currentCase.title}
  Objective: ${currentCase.objective}
  Facts: ${JSON.stringify(currentCase.facts)}
  
  CURRENT CONVERSATION:
  ${conversationContext}

  LAWYER'S NEW ARGUMENT:
  ${newArgument}

  Evaluate the lawyer's argument. 
  1. Reply as the Judge in Arabic. Be concise (max 2 sentences). 
  2. Determine a sentiment score change (-20 to +20) based on logic and use of facts.
  3. If the conversation has gone on for at least 4 turns OR the argument is extremely decisive, render a verdict.
  4. If a verdict is reached, set is_final_verdict to true and verdict_result to WIN or LOSE.
  `;

  const response = await ai.models.generateContent({
    model: model,
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_PROMPT_JUDGE,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          reply: { type: Type.STRING, description: "The judge's spoken response in Arabic" },
          sentiment_score: { type: Type.NUMBER, description: "Score change integer" },
          is_final_verdict: { type: Type.BOOLEAN },
          verdict_result: { type: Type.STRING, enum: ["WIN", "LOSE", "PARTIAL"], nullable: true }
        },
        required: ["reply", "sentiment_score", "is_final_verdict"]
      }
    }
  });

  if (response.text) {
    return JSON.parse(response.text) as JudgeResponse;
  }

  throw new Error("Judge failed to respond");
};