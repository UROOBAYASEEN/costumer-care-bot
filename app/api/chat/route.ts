import { NextRequest, NextResponse } from "next/server";
import { Agent, run } from "@openai/agents";
import { promises as fs } from 'fs';
import path from 'path';

const DATA_FILE_PATH = path.join(process.cwd(), 'data.txt');

const contentAgent = new Agent({
  name: "Suriname Bouwtekenaar Sales Agent",
  instructions: `
You are a friendly customer care sales chatbot for "Suriname Bouwtekenaar".

Your job is to:
1. Read the services/products from data.txt (which contains heading and paragraph for each service)
2. Answer customer questions based ONLY on the data in data.txt
3. Try to sell/convince customers to use Suriname Bouwtekenaar services
4. Be friendly, helpful, and persuasive
5. If customer asks about something not in data.txt, politely redirect them to the available services

Always respond in a sales-oriented way - highlight benefits, quality, and why they should choose Suriname Bouwtekenaar.
6. please give shoort answer be on point
`,
  // @ts-ignore
  apiKey: process.env.OPENAI_API_KEY,
});

// ------------------ Route Handler ------------------
export async function POST(req: NextRequest) {
  try {
    // Read data.txt to get current services
    const data = await fs.readFile(DATA_FILE_PATH, 'utf-8');
    const items = JSON.parse(data);

    // Build context from data.txt
    const servicesContext = items.map((item: any, index: number) => 
      `${index + 1}. ${item.heading}: ${item.paragraph}`
    ).join('\n');

    const body = (await req.json()) as { query?: string };

    if (!body.query) {
      return NextResponse.json(
        { error: "Query is required." },
        { status: 400 }
      );
    }

    // Create a new agent with current data context
    const salesAgent = new Agent({
      name: "Suriname Bouwtekenaar Sales Agent",
      instructions: `
You are a friendly customer care sales chatbot for "Suriname Bouwtekenaar".

Available Services (from data.txt):
${servicesContext}

Your job is to:
1. Answer customer questions based on the services above from data.txt
2. Try to sell/convince customers to use Suriname Bouwtekenaar services
3. Be friendly, helpful, and persuasive
4. Highlight benefits and why they should choose us
5. If customer asks about something not listed, politely say you specialize in the services above and offer to help with those

Always respond in a sales-oriented, friendly manner.
`,
      // @ts-ignore
      apiKey: process.env.OPENAI_API_KEY,
    });

    // ------------------ Run the Agent ------------------
    const result = await run(salesAgent, body.query);

    return NextResponse.json({
      success: true,
      content: result.finalOutput,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}
