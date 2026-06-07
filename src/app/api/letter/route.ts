import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
        const { name, address, issue, date, lang = 'en' } = await req.json();

        if (!name || !issue) {
            return NextResponse.json({ error: "Name and issue are required" }, { status: 400 });
        }

        const today = date || new Date().toLocaleDateString("en-IN");

        const langInstruction = 
            lang === 'hi' ? "Respond in Hindi (Devanagari script)." :
            lang === 'mr' ? "Respond in Marathi (Devanagari script)." :
            "Respond in English.";

        const prompt = `Generate a formal complaint letter to PMC (Pune Municipal Corporation) with these exact details:

Sender Name: ${name}
Sender Address: ${address}
Date: ${date || new Date().toLocaleDateString('en-IN')}
Issue: ${issue}

Format:
- Start directly with sender name and address (no placeholders)
- Date on next line
- Then: The Commissioner, Pune Municipal Corporation, Pune - 411001
- Subject line
- Body with 2-3 paragraphs citing relevant PMC rules
- Close with: Sincerely, [name], [address]

Do NOT add any placeholder text like [Your Phone Number] or [Your Email Address]. Use only the information provided above.

${langInstruction}`;

        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
                "HTTP-Referer": "http://localhost:3000",
                "X-Title": "LexLocal",
            },
            body: JSON.stringify({
                model: "google/gemma-3-4b-it:free",
                messages: [{ role: "user", content: prompt }],
                temperature: 0.3,
                max_tokens: 600,
            }),
        });

        const data = await response.json();
        const letter = data.choices[0].message.content;
        return NextResponse.json({ letter });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
