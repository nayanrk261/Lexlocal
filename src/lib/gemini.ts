const LM_STUDIO_URL = process.env.LM_STUDIO_URL || "http://localhost:1234";
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY!;
const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY;

export async function getEmbedding(text: string): Promise<number[]> {
  const provider = process.env.EMBEDDING_PROVIDER || 'google';
  
  if (provider === 'lmstudio') {
    const LM_STUDIO_URL = process.env.LM_STUDIO_URL || 'http://localhost:1234';
    const response = await fetch(`${LM_STUDIO_URL}/v1/embeddings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        model: 'text-embedding-nomic-embed-text-v1.5',
        input: text 
      }),
    });
    const data = await response.json();
    return data.data[0].embedding;
  }
  
  // Google (default)
  const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY;
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent?key=${GOOGLE_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'models/gemini-embedding-001',
        content: { parts: [{ text }] },
        outputDimensionality: 768
      })
    }
  );
  const data = await response.json();
  if (!data.embedding?.values) {
    throw new Error(`Google embedding failed: ${JSON.stringify(data)}`);
  }
  return data.embedding.values;
}

export async function generateAnswer(
    question: string,
    contextChunks: {text: string, source: string}[],
    lang: 'en' | 'hi' | 'mr' = 'en'
): Promise<string> {
    const langInstruction = 
        lang === 'hi' ? "Respond in Hindi (Devanagari script)." :
        lang === 'mr' ? "Respond in Marathi (Devanagari script)." :
        "Respond in English.";

    const prompt = `You are LexLocal, a helpful civic rights 
assistant for Pune citizens. Answer clearly and practically.
${langInstruction}

Use the excerpts below as primary source. If they don't have 
the specific answer, use your knowledge of Maharashtra municipal 
law. Always give a useful answer — never say you don't know.

Format:
- Direct answer in 1-2 lines
- 1-2 practical steps
- Legal reference if available

Max 80 words total. No bold headers. Just clean bullet points.

If you know the answer from your training data about Maharashtra/Pune municipal laws, use it. Excerpts are priority but not the only source.

Excerpts:
${contextChunks.map((c, i) => `[${i+1}] (${c.source})\n${c.text}`).join('\n\n')}

Question: ${question}
Answer:`;

    console.log('Calling OpenRouter with', contextChunks.length, 'chunks');
    const models = [
      'google/gemma-4-31b-it:free',
      'meta-llama/llama-3.2-3b-instruct:free',
      'openrouter/free'
    ];
    
    for (const model of models) {
      try {
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`
          },
          body: JSON.stringify({
            model,
            messages: [{ role: "user", content: prompt }],
            temperature: 0.3,
            max_tokens: 250,
          }),
        });
        const data = await response.json();
        if (data.choices?.[0]?.message?.content) {
          console.log('Used model:', model);
          return data.choices[0].message.content;
        }
      } catch (e) {
        console.log(`Model ${model} failed, trying next...`);
      }
    }
    throw new Error('All models failed');
}
