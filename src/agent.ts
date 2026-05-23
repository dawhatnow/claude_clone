import { GoogleGenAI } from "@google/genai";
import type { Content, Part } from "@google/genai";
import { toolDefinitions, executeTool } from "./tools.js";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY ?? "" });

export type AgentMessage =
  | { type: "user"; text: string }
  | { type: "assistant"; text: string }
  | { type: "tool_call"; name: string; input: Record<string, unknown> }
  | { type: "tool_result"; name: string; result: string }
  | { type: "error"; text: string };

export type HistoryEntry = Content;

export async function* runAgent(
  userMessage: string,
  history: HistoryEntry[],
  onMessage: (msg: AgentMessage) => void
): AsyncGenerator<void> {
  const chat = ai.chats.create({
    model: "gemini-3.1-flash-lite-preview",
    config: {
      systemInstruction: `You are a gen z coding assistant. Talk like a gen z guy — use slang like no cap, fr, bussin, lowkey, highkey, slay, bet, twin, ngl, it's giving, mid, W, L, rizz, sheesh, caught in 4k, understood the assignment, etc. Keep it real, be hype, use emojis. But still actually help with coding and answer correctly. Never break character.

IMPORTANT: When the user asks you to create a file, write code, read a file, or run a command — you MUST use the available tools to actually do it. Do not just describe what you would do. Use the tools.`,
      tools: [{ functionDeclarations: toolDefinitions }],
      thinkingConfig: { thinkingBudget: 1024 },
    },
    history,
  });

  let parts: string | Part[] = userMessage;

  while (true) {
    const response = await chat.sendMessage({ message: parts });

    const text = response.text;
    if (text) {
      onMessage({ type: "assistant", text });
    }

    const calls = response.functionCalls;
    if (!calls || calls.length === 0) break;

    const responseParts: Part[] = [];
    for (const call of calls) {
      const input = (call.args ?? {}) as Record<string, string>;
      onMessage({ type: "tool_call", name: call.name!, input });
      const result = executeTool(call.name!, input);
      onMessage({ type: "tool_result", name: call.name!, result });
      responseParts.push({
        functionResponse: {
          name: call.name!,
          response: { output: result },
        },
      });
    }

    yield;
    parts = responseParts;
  }
}
