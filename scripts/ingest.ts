import * as dotenv from 'dotenv';
import * as path from 'path';
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });
console.log("MONGODB_URI:", process.env.MONGODB_URI);


async function runIngest() {
    console.log("Starting ingestion...");
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3600000); // 60 min timeout

    try {
        const response = await fetch('http://localhost:3000/api/ingest', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
        });
        clearTimeout(timeout);
        const data = await response.json();
        console.log('Response:', JSON.stringify(data, null, 2));
        if (data.success) {
            console.log('Done!');
        } else {
            console.log('Ingestion failed:', data.error);
        }
    } catch (error: any) {
        clearTimeout(timeout);
        if (error.name === 'AbortError') {
            console.log('Request timed out after 60 minutes');
        } else {
            console.log('Error during ingestion:', error.message);
            console.log('Tip: Make sure your Next.js server is running');
        }
    }
}

runIngest();
