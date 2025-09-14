import * as cheerio from 'cheerio';

export async function scrapeWebsiteContent(url: string): Promise<string> {
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    // Remove script and style elements
    $('script, style, nav, footer, aside, .advertisement, .ads, .sidebar').remove();

    // Extract main content - try common content selectors
    let content = '';
    
    // Try to find main content area
    const contentSelectors = [
      'main',
      'article',
      '.content',
      '.main-content',
      '.post-content',
      '.entry-content',
      '#content',
      '.article-body',
      '.story-body'
    ];

    for (const selector of contentSelectors) {
      const element = $(selector);
      if (element.length > 0 && element.text().trim().length > content.length) {
        content = element.text().trim();
      }
    }

    // If no main content found, extract from body but be more selective
    if (!content) {
      $('header, nav, footer, aside, .header, .navigation, .sidebar, .widget').remove();
      content = $('body').text().trim();
    }

    // Clean up the content
    content = content
      .replace(/\s+/g, ' ') // Replace multiple whitespace with single space
      .replace(/\n+/g, '\n') // Replace multiple newlines with single newline
      .trim();

    if (!content || content.length < 100) {
      throw new Error('Unable to extract meaningful content from the website');
    }

    return content;
  } catch (error) {
    console.error('Error scraping website:', error);
    throw new Error(`Failed to scrape content from website: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
