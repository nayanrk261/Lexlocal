import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import { ChunkModel } from "@/models/Chunk";
import { getEmbedding, generateAnswer } from "@/lib/gemini";

function cosineSimilarity(a: number[], b: number[]): number {
    const dot = a.reduce((sum, val, i) => sum + val * b[i], 0);
    const magA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
    const magB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
    return dot / (magA * magB);
}

const translateToEnglish = async (question: string): Promise<string> => {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        },
        body: JSON.stringify({
            model: 'qwen2.5-coder-3b-instruct',
            messages: [
                { 
                    role: 'user', 
                    content: `Translate this question to English. Return ONLY the translated question, nothing else: "${question}"` 
                }
            ],
            max_tokens: 100,
        }),
    });
    const data = await response.json();
    console.log('LM Studio translation response:', JSON.stringify(data, null, 2));
    
    const text = data?.choices?.[0]?.message?.content 
        || data?.content 
        || data?.text 
        || null;
        
    if (!text) throw new Error('No translation text in response');
    
    return text.trim();
};

export async function POST(req: NextRequest) {
    try {
        const { question, lang = 'en' } = await req.json();

        if (!question || typeof question !== "string" || question.trim() === "") {
            return NextResponse.json(
                { success: false, error: "Question is missing or empty" },
                { status: 400 }
            );
        }

        await connectDB();

        // 1. Translate question to English if needed for better retrieval
        let retrievalQuestion = question;
        if (lang !== 'en') {
            try {
                retrievalQuestion = await translateToEnglish(question);
                console.log(`Translated "${question}" to "${retrievalQuestion}"`);
            } catch (err) {
                console.error("Translation failed, using original question:", err);
            }
        }

        // 2. Get embedding for the question (using translated version)
        const questionEmbedding = await getEmbedding(retrievalQuestion);

        // 3. Fetch all chunks from MongoDB
        const chunks = await ChunkModel.find({}, 'text source embedding').lean();

        if (chunks.length === 0) {
            return NextResponse.json({
                answer: "No documents have been ingested yet. Please run the ingestion process first.",
                source: "N/A",
                sources: []
            });
        }

        // 4. Compute cosine similarity
        const scoredChunks = chunks.map((chunk: any) => ({
            text: chunk.text,
            source: chunk.source,
            score: cosineSimilarity(questionEmbedding, chunk.embedding),
        }));

        // 5. Take top 8 chunks
        const top8 = scoredChunks
            .sort((a, b) => b.score - a.score)
            .slice(0, 8);

        // 6. Generate AI answer using top chunks as context
        const rawAnswer = await generateAnswer(
            question,
            top8.map((c: any) => ({text: c.text, source: c.source})),
            lang
        );

        // Add this null check:
        if (!rawAnswer || rawAnswer.trim() === '') {
          return NextResponse.json({ 
            answer: 'Sorry, could not generate an answer. Please try again.',
            source: 'Official PMC Documents',
            sources: []
          });
        }

        // 7. Parse source from AI response
        const parts = rawAnswer.split("SOURCE:");
        const answerText = parts[0].trim();
        const sourceText = parts[1]?.trim() || "Information retrieved from document context";

        // 8. Collect unique source filenames from top 8 chunks
        const uniqueSources = Array.from(new Set(top8.map((c) => c.source)));

        return NextResponse.json({
            answer: answerText,
            source: sourceText,
            sources: uniqueSources,
        });
    } catch (error: any) {
        console.error("Ask API Error:", error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}
