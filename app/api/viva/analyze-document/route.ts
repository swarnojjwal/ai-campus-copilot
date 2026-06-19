// app/api/viva/analyze-document/route.ts

import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { getGeminiKey } from "@/lib/gemini";

export async function POST(request: NextRequest) {
    try {
        const { content = "" } = await request.json();

        if (!content || !content.trim()) {
            return NextResponse.json(
                { error: "No content provided" },
                { status: 400 }
            );
        }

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

        const excerpt = content.slice(0, 12000);

        const prompt = `You are preparing to conduct an oral examination (viva voce) on the study material below.

Read it and identify what it is actually about.

"""
${excerpt}
"""

Return ONLY a valid JSON object with this exact structure — no markdown formatting, no backticks, no extra commentary:
{
  "topic": "A short, specific subject title for this material",
  "subtopics": ["up to 5 key subtopics or themes actually covered in the text"],
  "suggestedDifficulty": "beginner, medium, or advanced"
}`;

        const result = await model.generateContent(prompt);

        const text = result.response.text();

        const cleanText = text
            .replace(/```json\n?|\n?```/gi, "")
            .trim();

        let analysis: any;

        try {
            analysis = JSON.parse(cleanText);
        } catch {
            console.error(
                "Failed to parse Gemini analysis JSON:",
                cleanText
            );
            throw new Error("Invalid JSON from Gemini");
        }

        return NextResponse.json({
            topic: analysis?.topic || "Uploaded Document",
            subtopics: Array.isArray(analysis?.subtopics)
                ? analysis.subtopics.slice(0, 5)
                : [],
            suggestedDifficulty:
                analysis?.suggestedDifficulty || "medium",
        });
    } catch (error) {
        console.error("Analyze Document API Error:", error);

        return NextResponse.json(
            {
                error: "Failed to analyze document",
            },
            { status: 500 }
        );
    }
}