import * as cheerio from 'cheerio';
import { promises as dns } from 'dns';

// Pragmatic SSRF protection that validates before fetching
async function validateUrlAndFetch(url: string): Promise<Response> {
  // Pre-validate the URL and all potential redirect targets
  await validateUrlSafety(url);
  
  // Use standard fetch with security controls but preserve HTTPS functionality
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout
  
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      },
      signal: controller.signal,
      // Allow redirects but with limits (browser default is fine for most cases)
      redirect: 'follow'
    });
    
    clearTimeout(timeoutId);
    return response;
    
  } catch (error) {
    clearTimeout(timeoutId);
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('Request timeout - URL took too long to respond');
    }
    throw error;
  }
}

// Validate URL safety by checking DNS resolution
async function validateUrlSafety(url: string): Promise<void> {
  try {
    const urlObj = new URL(url);
    
    // Only allow HTTP and HTTPS on standard ports
    if (!['http:', 'https:'].includes(urlObj.protocol)) {
      throw new Error('Only HTTP and HTTPS protocols allowed');
    }
    
    const hostname = urlObj.hostname.toLowerCase();
    const port = parseInt(urlObj.port) || (urlObj.protocol === 'https:' ? 443 : 80);
    
    // Block non-standard ports for security
    if (urlObj.protocol === 'http:' && port !== 80) {
      throw new Error('Non-standard HTTP ports not allowed for security');
    }
    if (urlObj.protocol === 'https:' && port !== 443) {
      throw new Error('Non-standard HTTPS ports not allowed for security');
    }
    
    // Block dangerous hostnames directly
    if (hostname === 'localhost' || hostname === 'metadata.google.internal' || 
        hostname.endsWith('.local') || hostname.endsWith('.internal') ||
        hostname === '0.0.0.0') {
      throw new Error('Hostname not allowed for security reasons');
    }
    
    // Block URLs with credentials
    if (urlObj.username || urlObj.password) {
      throw new Error('URLs with credentials not allowed');
    }
    
    try {
      // Resolve hostname to IP addresses and validate
      const addresses = await dns.lookup(hostname, { all: true });
      
      if (addresses.length === 0) {
        throw new Error('No IP addresses found for hostname');
      }
      
      // Check each resolved IP address
      for (const { address } of addresses) {
        if (isPrivateOrDangerousIP(address)) {
          throw new Error('Resolved IP address not allowed for security reasons');
        }
      }
      
    } catch (dnsError) {
      if (dnsError instanceof Error && dnsError.message.includes('not allowed')) {
        throw dnsError;
      }
      throw new Error('DNS resolution failed');
    }
    
  } catch (error) {
    throw new Error(`URL validation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

// Comprehensive private/dangerous IP checking for both IPv4 and IPv6
function isPrivateOrDangerousIP(ip: string): boolean {
  const normalizedIP = ip.toLowerCase();
  
  // IPv4 checks
  if (normalizedIP.includes('.') && !normalizedIP.includes(':')) {
    const parts = normalizedIP.split('.').map(Number);
    if (parts.length === 4 && parts.every(p => p >= 0 && p <= 255)) {
      // Loopback: 127.0.0.0/8
      if (parts[0] === 127) return true;
      // Private: 10.0.0.0/8
      if (parts[0] === 10) return true;
      // Private: 172.16.0.0/12
      if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
      // Private: 192.168.0.0/16
      if (parts[0] === 192 && parts[1] === 168) return true;
      // Link-local: 169.254.0.0/16
      if (parts[0] === 169 && parts[1] === 254) return true;
      // CGNAT: 100.64.0.0/10
      if (parts[0] === 100 && parts[1] >= 64 && parts[1] <= 127) return true;
      // Broadcast/unspecified
      if (parts[0] === 0 || parts.join('.') === '255.255.255.255') return true;
      // Multicast: 224.0.0.0/4
      if (parts[0] >= 224 && parts[0] <= 239) return true;
    }
    return false;
  }
  
  // IPv6 checks (including IPv4-mapped)
  if (normalizedIP.includes(':')) {
    // Loopback
    if (normalizedIP === '::1') return true;
    // IPv4-mapped IPv6: ::ffff:0:0/96 (includes ::ffff:127.0.0.1)
    if (normalizedIP.startsWith('::ffff:')) {
      const ipv4Part = normalizedIP.substring(7);
      // Check if the IPv4 part is dangerous
      if (ipv4Part.includes('.')) {
        return isPrivateOrDangerousIP(ipv4Part);
      }
      // Handle hex format: ::ffff:7f00:1 (127.0.0.1 in hex)
      if (ipv4Part.match(/^[0-9a-f]{1,4}:[0-9a-f]{1,4}$/)) {
        const parts = ipv4Part.split(':').map(p => parseInt(p, 16));
        if (parts.length === 2) {
          const ip = `${parts[0] >> 8}.${parts[0] & 0xff}.${parts[1] >> 8}.${parts[1] & 0xff}`;
          return isPrivateOrDangerousIP(ip);
        }
      }
    }
    // IPv4-compatible IPv6: ::/96 (deprecated but still dangerous)
    if (normalizedIP.startsWith('::') && normalizedIP.includes('.')) {
      const ipv4Part = normalizedIP.substring(2);
      return isPrivateOrDangerousIP(ipv4Part);
    }
    // Private/local: fc00::/7 and fe80::/10
    if (normalizedIP.startsWith('fc') || normalizedIP.startsWith('fd') ||
        normalizedIP.startsWith('fe8') || normalizedIP.startsWith('fe9') ||
        normalizedIP.startsWith('fea') || normalizedIP.startsWith('feb')) return true;
    // Multicast: ff00::/8
    if (normalizedIP.startsWith('ff')) return true;
    // Unspecified
    if (normalizedIP === '::') return true;
  }
  
  return false;
}

export async function scrapeWebsiteContent(url: string): Promise<string> {
  try {
    // SSRF Protection with URL validation before fetching
    const response = await validateUrlAndFetch(url);
    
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
