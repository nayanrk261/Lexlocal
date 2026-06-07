import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import connectDB from "@/lib/mongodb";
import { ChunkModel } from "@/models/Chunk";
import { chunkPDF } from "@/lib/chunker";
import { getEmbedding } from "@/lib/gemini";
import mongoose from 'mongoose';

export async function POST(req: NextRequest) {
    try {
        await connectDB();



        // 2. Locate the "pdfs" folder in the project root
        // In Next.js App Router, process.cwd() is the project root
        const pdfDir = path.join(process.cwd(), "pdfs");

        if (!fs.existsSync(pdfDir)) {
            return NextResponse.json(
                { success: false, error: 'The "pdfs" directory does not exist in the project root.' },
                { status: 400 }
            );
        }

        const files = fs.readdirSync(pdfDir);
        const pdfFiles = files.filter((file) => file.toLowerCase().endsWith(".pdf"));

        let totalChunksCount = 0;
        const byPDF: { [filename: string]: number } = {};

        if (mongoose.connection.readyState !== 1) {
            await connectDB();
        }

        for (const file of pdfFiles) {
            try {
                const filePath = path.join(pdfDir, file);

                // 1. Delete existing chunks for this specific PDF before processing
                await ChunkModel.deleteMany({ source: file });
                
                // Chunker implementation
                const chunks = await chunkPDF(filePath);
                let fileChunksCount = 0;

                for (const chunk of chunks) {
                    // Get embedding
                    const embedding = await getEmbedding(chunk.text);

                    // Save to MongoDB
                    await ChunkModel.create({
                        text: chunk.text,
                        source: chunk.source,
                        chunkIndex: chunk.chunkIndex,
                        embedding: embedding,
                    });

                    fileChunksCount++;
                    totalChunksCount++;
                    
                    // 2. Log progress after each chunk
                    console.log(`Saved chunk ${chunk.chunkIndex} of ${file}`);

                    // 3000ms delay to avoid rate limits
                    await new Promise((resolve) => setTimeout(resolve, 3000));
                }
                
                byPDF[file] = fileChunksCount;
            } catch (pdfError: any) {
                // 3. Try-catch per PDF file
                console.error(`Error processing PDF "${file}":`, pdfError);
            }

            if (mongoose.connection.readyState !== 1) {
                await connectDB();
            }
        }

        // 4. Return detailed results
        return NextResponse.json({
            success: true,
            totalChunks: totalChunksCount,
            byPDF: byPDF
        });
    } catch (error: any) {
        console.error("Ingestion Error:", error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}
