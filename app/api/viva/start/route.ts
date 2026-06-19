import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { getGeminiKey } from "@/lib/gemini";

export async function POST(request: NextRequest) {
  try {
    const {
      subject = "Computer Science",
      difficulty = "medium",
      totalQuestions = 3,
      uploadedContent = "",
    } = await request.json();

    const apiKey = getGeminiKey();

    if (!apiKey) {
      return NextResponse.json(
        { error: "No Gemini API keys configured" },
        { status: 500 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
    });

    const prompt = `Generate ${totalQuestions} viva questions on "${subject}" at "${difficulty}" level.

${uploadedContent ? uploadedContent : ""}

Return ONLY a JSON array:
[
  {
    "question": "",
    "expectedConcepts": [],
    "keyPoints": [],
    "idealAnswer": "",
    "maxMarks": 10
  }
]`;

    const result = await model.generateContent(prompt);

    const text = result.response.text();
    const cleanText = text.replace(/```json\n?|\n?```/gi, "").trim();

    const generatedQuestions = JSON.parse(cleanText);

    return NextResponse.json({
      questions: generatedQuestions,
      introMessage: `Welcome to your ${difficulty} viva on ${subject}. I am Professor Charles.`,
    });
  } catch (error) {
    console.error("Start API Error:", error);

    return NextResponse.json(
      { error: "Failed to start viva session" },
      { status: 500 }
    );
  }
}