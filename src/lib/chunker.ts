import fs from "fs";
import path from "path";

interface ChunkResult {
    text: string;
    source: string;
    chunkIndex: number;
}

export async function chunkPDF(filePath: string): Promise<ChunkResult[]> {
    const buffer = fs.readFileSync(filePath);
    const fileName = path.basename(filePath);

    const { extractText } = await import('unpdf');
    const { text } = await extractText(new Uint8Array(buffer), { mergePages: true });

    const words = text.split(/\s+/).filter((w: string) => w.length > 0);

    const chunks: ChunkResult[] = [];
    const chunkSize = 500;
    const overlap = 50;

    for (let i = 0; i < words.length; i += chunkSize - overlap) {
        const chunkWords = words.slice(i, i + chunkSize);
        if (chunkWords.length < 20) break;
        chunks.push({
            text: chunkWords.join(" "),
            source: fileName,
            chunkIndex: chunks.length,
        });
    }

    return chunks;
}
