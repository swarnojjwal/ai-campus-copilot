import { GoogleGenerativeAI } from "@google/generative-ai";
import { getGeminiKey, GEMINI_KEYS } from "@/lib/gemini";
import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  try {
    if (GEMINI_KEYS.length === 0) {
      return Response.json(
        {
          reply: "No Gemini API keys configured.",
        },
        { status: 500 }
      );
    }

    const apiKey = getGeminiKey();

    if (!apiKey) {
      return Response.json(
        {
          reply: "No Gemini API keys configured.",
        },
        { status: 500 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);

    const {
      message,
      history = [],
      systemPrompt,
    } = await req.json();

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      systemInstruction:
        systemPrompt ||
        "You are a helpful AI Study Assistant.",
    });

    const cleanHistory = history
      .filter((_: any, i: number) => {
        if (
          i === 0 &&
          history[0]?.role === "assistant"
        ) {
          return false;
        }
        return true;
      })
      .map(
        (m: {
          role: string;
          content: string;
        }) => ({
          role:
            m.role === "user"
              ? "user"
              : "model",
          parts: [{ text: m.content }],
        })
      );

    const chat = model.startChat({
      history: cleanHistory,
    });

    const result = await chat.sendMessage(message);

    return Response.json({
      reply: result.response.text(),
    });
  } catch (error: any) {
    console.error("Gemini Error:", error);

    return Response.json(
      {
        reply:
          "Sorry, something went wrong: " +
          (error?.message || "Unknown error"),
      },
      { status: 500 }
    );
  }
}