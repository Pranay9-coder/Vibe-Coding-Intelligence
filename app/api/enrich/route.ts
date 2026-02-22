import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';
import * as cheerio from 'cheerio';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { EnrichedData } from '@/types';

const enrichmentCache = new Map<string, { data: EnrichedData; timestamp: number }>();
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours
const MAX_RETRIES = 1;
const TIMEOUT = 10000;
const MAX_CONTENT_LENGTH = 8000;

// Test endpoint
export async function GET() {
  return NextResponse.json({ 
    status: 'ok', 
    message: 'Enrichment API is running',
    hasApiKey: !!process.env.GEMINI_API_KEY 
  });
}

function getGenAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable not set');
  }
  return new GoogleGenerativeAI(apiKey);
}

async function fetchWebContent(url: string): Promise<string> {
  try {
    const response = await axios.get(url, {
      timeout: TIMEOUT,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });

    const $ = cheerio.load(response.data);

    // Remove script and style elements
    $('script, style, noscript').remove();

    // Extract main content
    let content = $('main, article, [role="main"]').text();
    if (!content) {
      content = $('body').text();
    }

    // Clean text
    content = content
      .replace(/\s+/g, ' ')
      .replace(/[\n\r\t]/g, ' ')
      .trim();

    return content.substring(0, MAX_CONTENT_LENGTH);
  } catch (error) {
    console.error(`Error fetching ${url}:`, error);
    throw error;
  }
}

async function enrichWithGemini(
  content: string,
  url: string,
  retryCount: number = 0
): Promise<{ summary: string; whatTheyDo: string[]; keywords: string[]; derivedSignals: string[] }> {
  try {
    const genAI = getGenAI();
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `You are a VC research analyst. Analyze this company website content and return ONLY valid JSON (no markdown) in this exact format:

{
  "summary": "1-2 sentence summary of what the company does",
  "whatTheyDo": ["bullet1", "bullet2", "bullet3"],
  "keywords": ["kw1", "kw2", "kw3"],
  "derivedSignals": ["signal1", "signal2"]
}

Content to analyze:
${content}

Rules:
- Return ONLY JSON, no markdown formatting
- Each array must have exactly 3 items
- Keep summaries concise
- Use lowercase keywords
- Derived signals should be business indicators`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    // Parse JSON - handle potential markdown wrapping
    let jsonString = responseText.trim();
    if (jsonString.startsWith('```json')) {
      jsonString = jsonString.replace(/^```json\n?/, '').replace(/\n?```$/, '');
    } else if (jsonString.startsWith('```')) {
      jsonString = jsonString.replace(/^```\n?/, '').replace(/\n?```$/, '');
    }

    const parsed = JSON.parse(jsonString);

    // Validate structure
    if (!parsed.summary || !Array.isArray(parsed.whatTheyDo) || !Array.isArray(parsed.keywords) || !Array.isArray(parsed.derivedSignals)) {
      throw new Error('Invalid response structure');
    }

    return parsed;
  } catch (error) {
    if (retryCount < MAX_RETRIES) {
      console.log(`Retrying enrichment (attempt ${retryCount + 2})`);
      await new Promise(resolve => setTimeout(resolve, 1000));
      return enrichWithGemini(content, url, retryCount + 1);
    }
    throw error;
  }
}

export async function POST(request: NextRequest) {
  console.log('=== Enrichment API Called ===');
  
  try {
    const body = await request.json();
    const { url } = body;

    console.log('Request URL:', url);

    if (!url || typeof url !== 'string') {
      console.error('Invalid URL provided:', url);
      return NextResponse.json(
        { error: 'Invalid URL provided' },
        { status: 400 }
      );
    }

    // Validate URL format
    try {
      new URL(url);
    } catch (urlError) {
      console.error('Invalid URL format:', url, urlError);
      return NextResponse.json(
        { error: 'Invalid URL format', message: String(urlError) },
        { status: 400 }
      );
    }

    // Check API key
    if (!process.env.GEMINI_API_KEY) {
      console.error('GEMINI_API_KEY not configured');
      return NextResponse.json(
        { error: 'API key not configured', message: 'GEMINI_API_KEY environment variable is not set' },
        { status: 500 }
      );
    }

    // Check cache
    const cached = enrichmentCache.get(url);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      console.log('Returning cached result for:', url);
      return NextResponse.json(cached.data);
    }

    console.log('Fetching web content from:', url);
    // Fetch content
    const content = await fetchWebContent(url);

    if (!content || content.length === 0) {
      console.error('No content extracted from URL:', url);
      return NextResponse.json(
        { error: 'Could not extract content from URL', message: 'The webpage returned no readable content' },
        { status: 400 }
      );
    }

    console.log(`Extracted ${content.length} characters, enriching with Gemini...`);
    // Enrich with Gemini
    const enrichmentData = await enrichWithGemini(content, url);

    const result: EnrichedData = {
      ...enrichmentData,
      sources: [
        {
          url,
          timestamp: new Date().toISOString()
        }
      ]
    };

    // Cache result
    enrichmentCache.set(url, {
      data: result,
      timestamp: Date.now()
    });

    console.log('Enrichment successful for:', url);
    return NextResponse.json(result);
  } catch (error) {
    console.error('=== Enrichment Error ===');
    console.error('Error type:', error instanceof Error ? error.constructor.name : typeof error);
    console.error('Error message:', error instanceof Error ? error.message : String(error));
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');

    const message = error instanceof Error ? error.message : 'Unknown error';

    return NextResponse.json(
      {
        error: 'Enrichment failed',
        message,
        details: error instanceof Error ? error.stack : undefined
      },
      { status: 500 }
    );
  }
}
