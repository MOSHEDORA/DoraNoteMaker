// Local AI service - no external API dependencies needed!
console.log("Using Local AI Service - no external API keys required");

// Content analysis utilities for intelligent note generation
function extractKeywords(text: string): string[] {
  const commonWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'can', 'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they'];
  
  return text.toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 3 && !commonWords.includes(word))
    .filter((word, index, arr) => arr.indexOf(word) === index)
    .slice(0, 20);
}

function extractSentences(text: string): string[] {
  return text.split(/[.!?]+/)
    .map(s => s.trim())
    .filter(s => s.length > 20)
    .slice(0, 15);
}

function estimateReadingTime(text: string): number {
  const wordsPerMinute = 200;
  const wordCount = text.split(/\s+/).length;
  return Math.max(1, Math.ceil(wordCount / wordsPerMinute));
}

function determineComplexity(text: string): "Beginner" | "Intermediate" | "Advanced" {
  const sentences = text.split(/[.!?]+/);
  const avgWordsPerSentence = text.split(/\s+/).length / sentences.length;
  const complexWords = text.split(/\s+/).filter(word => word.length > 8).length;
  const complexityRatio = complexWords / text.split(/\s+/).length;
  
  if (avgWordsPerSentence > 20 || complexityRatio > 0.2) return "Advanced";
  if (avgWordsPerSentence > 15 || complexityRatio > 0.15) return "Intermediate";
  return "Beginner";
}

// Normalize source type from routes format to canonical format
function normalizeSourceType(sourceType: string): string {
  const normalized = sourceType.toLowerCase();
  
  if (normalized.includes('youtube') || normalized.includes('video')) {
    return 'youtube';
  } else if (normalized.includes('website') || normalized.includes('article')) {
    return 'website';  
  } else if (normalized.includes('pdf') || normalized.includes('document')) {
    return 'pdf';
  }
  
  // Default fallback
  return 'website';
}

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
  console.log(`Generating notes for ${sourceType} content using Local AI Service`);
  
  try {
    // Normalize source type to canonical format
    const normalizedSourceType = normalizeSourceType(sourceType);
    
    // Analyze the content using local AI algorithms
    const keywords = extractKeywords(content);
    const sentences = extractSentences(content);
    const readingTime = estimateReadingTime(content);
    const complexity = determineComplexity(content);
    
    // Generate intelligent title based on content and source type
    const title = generateTitle(content, normalizedSourceType, keywords);
    
    // Extract key points from the most important sentences
    const keyPoints = generateKeyPoints(sentences, keywords, content);
    
    // Create comprehensive summary
    const summary = generateSummary(content, keyPoints, normalizedSourceType);
    
    // Identify key concepts 
    const concepts = generateConcepts(keywords, content);
    
    // Generate actionable next steps
    const nextSteps = generateNextSteps(normalizedSourceType, keywords, complexity);
    
    const notes: GeneratedNotes = {
      title,
      keyPoints,
      summary,
      concepts,
      nextSteps,
      stats: {
        readingTime,
        complexity,
        keyPointsCount: keyPoints.length,
      }
    };

    console.log(`Successfully generated notes: "${title}" with ${keyPoints.length} key points`);
    return notes;
    
  } catch (error) {
    console.error("Error generating notes with local AI:", error);
    throw new Error("Failed to generate notes using local AI service. Please try again later.");
  }
}

// Generate intelligent title based on content analysis
function generateTitle(content: string, sourceType: string, keywords: string[]): string {
  const contentWords = content.toLowerCase().split(/\s+/);
  const topKeywords = keywords.slice(0, 3);
  
  // Source type specific title patterns
  const patterns = {
    'youtube': ['Guide to', 'Introduction to', 'Understanding', 'Learning', 'Mastering'],
    'website': ['Article:', 'Analysis:', 'Guide:', 'Overview:', 'Understanding'],
    'pdf': ['Document:', 'Research:', 'Study:', 'Analysis:', 'Report:']
  };
  
  const sourcePatterns = patterns[sourceType as keyof typeof patterns] || patterns['website'];
  const randomPattern = sourcePatterns[Math.floor(Math.random() * sourcePatterns.length)];
  
  if (topKeywords.length > 0) {
    const mainTopic = topKeywords.join(' and ');
    return `${randomPattern} ${mainTopic.charAt(0).toUpperCase() + mainTopic.slice(1)}`;
  }
  
  return `${randomPattern} Content Analysis`;
}

// Extract intelligent key points from content
function generateKeyPoints(sentences: string[], keywords: string[], content: string): string[] {
  const keyPoints: string[] = [];
  
  // Score sentences based on keyword density and position
  const scoredSentences = sentences.map((sentence, index) => {
    let score = 0;
    const sentenceWords = sentence.toLowerCase().split(/\s+/);
    
    // Higher score for sentences with keywords
    keywords.forEach(keyword => {
      if (sentenceWords.includes(keyword)) {
        score += 2;
      }
    });
    
    // Slight preference for earlier sentences
    if (index < sentences.length * 0.3) score += 1;
    
    // Prefer longer, more informative sentences
    if (sentence.length > 50) score += 1;
    
    return { sentence, score };
  });
  
  // Take top scored sentences and clean them up
  const topSentences = scoredSentences
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.min(10, sentences.length))
    .map(item => item.sentence.trim())
    .filter(sentence => sentence.length > 15);
  
  // Format as bullet points
  topSentences.forEach(sentence => {
    keyPoints.push(sentence.charAt(0).toUpperCase() + sentence.slice(1));
  });
  
  // Add some general insights if we have keywords
  if (keywords.length > 0) {
    keyPoints.push(`Key topics discussed: ${keywords.slice(0, 5).join(', ')}`);
  }
  
  return keyPoints.slice(0, 12); // Limit to reasonable number
}

// Generate comprehensive summary
function generateSummary(content: string, keyPoints: string[], sourceType: string): string {
  const wordCount = content.split(/\s+/).length;
  const readingTime = estimateReadingTime(content);
  
  let summary = `This ${sourceType} content covers comprehensive information across ${wordCount} words (approximately ${readingTime} minutes of reading). `;
  
  if (keyPoints.length > 0) {
    summary += `The main discussion focuses on several key areas: ${keyPoints.slice(0, 3).join(', ').toLowerCase()}. `;
  }
  
  // Add content-specific insights
  const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 20);
  if (sentences.length > 0) {
    const firstSentence = sentences[0].trim();
    const lastSentence = sentences[sentences.length - 1].trim();
    summary += `The content begins by establishing ${firstSentence.toLowerCase()}, `;
    summary += `and concludes with important insights about ${lastSentence.toLowerCase().substring(0, 100)}...`;
  }
  
  return summary;
}

// Generate concepts based on keyword analysis
function generateConcepts(keywords: string[], content: string): Array<{name: string, description: string}> {
  const concepts: Array<{name: string, description: string}> = [];
  
  // Take top keywords and create concept explanations
  keywords.slice(0, 6).forEach(keyword => {
    // Find context around the keyword
    const keywordRegex = new RegExp(`\\b${keyword}\\b`, 'gi');
    const matches = content.match(keywordRegex);
    
    if (matches && matches.length > 0) {
      // Find sentences containing this keyword
      const sentences = content.split(/[.!?]+/);
      const contextSentences = sentences.filter(sentence => 
        sentence.toLowerCase().includes(keyword.toLowerCase())
      );
      
      let description = `Important concept related to ${keyword}`;
      if (contextSentences.length > 0) {
        const contextSentence = contextSentences[0].trim();
        description = contextSentence.length > 100 ? 
          contextSentence.substring(0, 100) + "..." : 
          contextSentence;
      }
      
      concepts.push({
        name: keyword.charAt(0).toUpperCase() + keyword.slice(1),
        description: description
      });
    }
  });
  
  return concepts;
}

// Generate actionable next steps
function generateNextSteps(sourceType: string, keywords: string[], complexity: string): string[] {
  const nextSteps: string[] = [];
  
  // Source-specific recommendations
  const sourceActions = {
    'youtube': [
      'Watch the video again and take detailed notes on key sections',
      'Look up any unfamiliar terms or concepts mentioned',
      'Find related videos or tutorials on the same topic'
    ],
    'website': [
      'Research the main topics covered in more detail',
      'Find additional resources and articles on related subjects',
      'Take notes on the key insights and save important quotes'
    ],
    'pdf': [
      'Review the document sections that need deeper understanding',
      'Research any referenced materials or citations',
      'Create a summary document with your own insights'
    ]
  };
  
  const specificActions = sourceActions[sourceType as keyof typeof sourceActions] || sourceActions['website'];
  nextSteps.push(...specificActions);
  
  // Complexity-based recommendations
  if (complexity === 'Advanced') {
    nextSteps.push('Break down complex concepts into smaller, manageable parts');
    nextSteps.push('Discuss the material with peers or experts in the field');
  } else if (complexity === 'Beginner') {
    nextSteps.push('Practice applying the basic concepts in real scenarios');
    nextSteps.push('Find beginner-friendly resources to reinforce learning');
  }
  
  // Keyword-based suggestions
  if (keywords.length > 0) {
    nextSteps.push(`Explore deeper learning on: ${keywords.slice(0, 3).join(', ')}`);
  }
  
  return nextSteps.slice(0, 5); // Keep it manageable
}
