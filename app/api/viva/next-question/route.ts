import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { getGeminiKey } from "@/lib/gemini";

export async function POST(request: NextRequest) {
    try {
        const {
            subject = "Computer Science",
            difficulty = "medium",
            uploadedContent = "",
            previousQuestions = [],
            questionNumber = 2,
            totalQuestions = 5,
            lastAnswer = "",
            lastScore = 5,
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

        const askedSoFar =
            Array.isArray(previousQuestions) && previousQuestions.length > 0
                ? previousQuestions
                    .map((q: any, i: number) => `${i + 1}. ${q.question}`)
                    .join("\n")
                : "(none yet)";

        const performanceNote =
            lastScore >= 7
                ? "The student answered the previous question well. Increase the depth slightly."
                : lastScore >= 5
                    ? "The student gave an adequate but incomplete answer."
                    : "The student struggled. Ask a more fundamental question.";

        const prompt = `You are Professor Charles, conducting a live oral examination on "${subject}" at "${difficulty}" level.

This is question ${questionNumber} of ${totalQuestions}.

${uploadedContent ? `Study Material:\n${uploadedContent}` : ""}

Questions already asked:
${askedSoFar}

Last answer:
${lastAnswer}

Score:
${lastScore}/10

${performanceNote}

Return ONLY valid JSON:
{
  "question": "",
  "expectedConcepts": [],
  "subtopic": "",
  "keyPoints": [],
  "idealAnswer": "",
  "maxMarks": 10
}`;

        const result = await model.generateContent(prompt);

        const text = result.response.text();
        const cleanText = text.replace(/```json\n?|\n?```/gi, "").trim();

        const nextQuestion = JSON.parse(cleanText);

        return NextResponse.json({
            question: nextQuestion.question,
            expectedConcepts: nextQuestion.expectedConcepts || [],
            subtopic: nextQuestion.subtopic || "",
            keyPoints: nextQuestion.keyPoints || [],
            idealAnswer: nextQuestion.idealAnswer || "",
            maxMarks: nextQuestion.maxMarks || 10,
        });
    } catch (error) {
        console.error("Next Question API Error:", error);

        return NextResponse.json(
            { error: "Failed to generate next question" },
            { status: 500 }
        );
    }
}