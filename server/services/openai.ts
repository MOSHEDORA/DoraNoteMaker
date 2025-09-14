import OpenAI from "openai";

// Using OpenRouter API which provides access to multiple AI models
const openai = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY || process.env.OPENAI_API_KEY || "default_key",
  defaultHeaders: {
    "HTTP-Referer": process.env.REPLIT_DOMAIN ? `https://${process.env.REPLIT_DOMAIN}` : "http://localhost:5000",
    "X-Title": "NoteGenius - AI-Powered Learning"
  }
});

export interface GeneratedNotes {
  title: string;
  keyPoints: string[];
  summary: string;
  concepts: Array<{
    name: string;
    description: string;
  }>;
  nextSteps: string[];
  stats: {
    readingTime: number;
    complexity: "Beginner" | "Intermediate" | "Advanced";
    keyPointsCount: number;
  };
}

export async function generateNotes(content: string, sourceType: string): Promise<GeneratedNotes> {
  try {
    const prompt = `
Analyze the following ${sourceType} content and generate comprehensive notes in JSON format.

Content: ${content}

Please provide a detailed analysis with the following structure:
{
  "title": "A descriptive title for the content",
  "keyPoints": ["Array of 8-15 key points extracted from the content"],
  "summary": "A comprehensive 2-3 paragraph summary",
  "concepts": [
    {
      "name": "Important concept name",
      "description": "Clear explanation of the concept"
    }
  ],
  "nextSteps": ["Array of 3-5 actionable next steps for learning"],
  "stats": {
    "readingTime": "Estimated reading time in minutes (number)",
    "complexity": "Beginner, Intermediate, or Advanced",
    "keyPointsCount": "Number of key points (number)"
  }
}

Focus on:
- Extracting the most important information
- Creating actionable insights
- Organizing content for easy learning
- Providing clear, concise explanations
`;

    const response = await openai.chat.completions.create({
      model: "openai/gpt-4o-mini", // Using OpenRouter format for model specification
      messages: [
        {
          role: "system",
          content: "You are an expert educational content analyzer that creates comprehensive, well-structured notes for learning purposes. Always respond with valid JSON."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    // Validate and ensure all required fields are present
    const notes: GeneratedNotes = {
      title: result.title || "Generated Notes",
      keyPoints: Array.isArray(result.keyPoints) ? result.keyPoints : [],
      summary: result.summary || "No summary available",
      concepts: Array.isArray(result.concepts) ? result.concepts : [],
      nextSteps: Array.isArray(result.nextSteps) ? result.nextSteps : [],
      stats: {
        readingTime: result.stats?.readingTime || 5,
        complexity: ["Beginner", "Intermediate", "Advanced"].includes(result.stats?.complexity) 
          ? result.stats.complexity 
          : "Beginner",
        keyPointsCount: result.keyPoints?.length || 0,
      }
    };

    return notes;
  } catch (error) {
    console.error("Error generating notes:", error);
    throw new Error("Failed to generate notes using AI");
  }
}
