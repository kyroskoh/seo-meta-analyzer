const axios = require('axios');
const cheerio = require('cheerio');
const { URL } = require('url');

class SEOAnalyzer {
  constructor() {
    this.maxTitleLength = 60;
    this.maxDescriptionLength = 160;
    this.minDescriptionLength = 120;
    this.maxH1Length = 70;
  }

  /**
   * Fetch HTML content from a URL with proper error handling
   */
  async fetchHtml(url) {
    try {
      // Validate URL format
      new URL(url);
      
      const response = await axios.get(url, {
        timeout: 10000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; SEO-Analyzer/1.0; +https://seo-analyzer.com)',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.5',
          'Accept-Encoding': 'gzip, deflate',
          'Connection': 'keep-alive'
        },
        maxRedirects: 5,
        validateStatus: (status) => status < 400
      });

      // Check if response is HTML
      const contentType = response.headers['content-type'] || '';
      if (!contentType.includes('text/html')) {
        throw new Error(`Expected HTML content, got: ${contentType}`);
      }

      return response.data;
    } catch (error) {
      if (error.code === 'ENOTFOUND') {
        throw new Error('Domain not found. Please check the URL.');
      }
      if (error.code === 'ECONNREFUSED') {
        throw new Error('Connection refused. The server is not responding.');
      }
      if (error.code === 'ETIMEDOUT') {
        throw new Error('Request timed out. The server took too long to respond.');
      }
      if (error.response) {
        throw new Error(`Server responded with ${error.response.status}: ${error.response.statusText}`);
      }
      throw error;
    }
  }

  /**
   * Extract SEO-relevant tags from HTML
   */
  extractTags(html) {
    const $ = cheerio.load(html);
    
    return {
      // Basic meta tags
      title: $('title').text().trim(),
      description: this.getMetaByName($, 'description'),
      keywords: this.getMetaByName($, 'keywords'),
      author: this.getMetaByName($, 'author'),
      robots: this.getMetaByName($, 'robots'),
      viewport: this.getMetaByName($, 'viewport'),
      
      // Open Graph tags
      ogTitle: this.getMetaByProperty($, 'og:title'),
      ogDescription: this.getMetaByProperty($, 'og:description'),
      ogImage: this.getMetaByProperty($, 'og:image'),
      ogUrl: this.getMetaByProperty($, 'og:url'),
      ogType: this.getMetaByProperty($, 'og:type'),
      ogSiteName: this.getMetaByProperty($, 'og:site_name'),
      
      // Twitter Card tags
      twitterCard: this.getMetaByName($, 'twitter:card'),
      twitterSite: this.getMetaByName($, 'twitter:site'),
      twitterCreator: this.getMetaByName($, 'twitter:creator'),
      twitterTitle: this.getMetaByName($, 'twitter:title'),
      twitterDescription: this.getMetaByName($, 'twitter:description'),
      twitterImage: this.getMetaByName($, 'twitter:image'),
      
      // Link tags
      canonical: this.getCanonical($),
      alternates: this.getAlternateLinks($),
      
      // Structure tags
      h1: $('h1').map((i, el) => $(el).text().trim()).get(),
      h2: $('h2').map((i, el) => $(el).text().trim()).get(),
      images: this.getImageInfo($),
      
      // Technical SEO
      lang: $('html').attr('lang') || '',
      charset: this.getCharset($),
      jsonLd: this.getStructuredData($)
    };
  }

  /**
   * Helper methods for tag extraction
   */
  getMetaByName($, name) {
    return $(`meta[name="${name}"]`).attr('content') || '';
  }

  getMetaByProperty($, property) {
    return $(`meta[property="${property}"]`).attr('content') || '';
  }

  getCanonical($) {
    return $('link[rel="canonical"]').attr('href') || '';
  }

  getAlternateLinks($) {
    return $('link[rel="alternate"]').map((i, el) => ({
      href: $(el).attr('href') || '',
      hreflang: $(el).attr('hreflang') || '',
      type: $(el).attr('type') || ''
    })).get();
  }

  getImageInfo($) {
    return $('img').map((i, el) => ({
      src: $(el).attr('src') || '',
      alt: $(el).attr('alt') || '',
      title: $(el).attr('title') || ''
    })).get().slice(0, 10); // Limit to first 10 images
  }

  getCharset($) {
    return $('meta[charset]').attr('charset') || $('meta[http-equiv="Content-Type"]').attr('content') || '';
  }

  getStructuredData($) {
    const jsonLdScripts = $('script[type="application/ld+json"]');
    const structuredData = [];
    
    jsonLdScripts.each((i, el) => {
      try {
        const json = JSON.parse($(el).html());
        structuredData.push(json);
      } catch (e) {
        // Invalid JSON-LD, skip
      }
    });
    
    return structuredData;
  }

  /**
   * Validate tags and generate issues
   */
  validateTags(tags) {
    const issues = [];

    // Title validation
    if (!tags.title) {
      issues.push({
        type: 'error',
        category: 'title',
        message: 'Missing page title. Add a <title> tag.',
        recommendation: 'Add a descriptive title between 30-60 characters.'
      });
    } else {
      if (tags.title.length > this.maxTitleLength) {
        issues.push({
          type: 'warning',
          category: 'title',
          message: `Title too long (${tags.title.length} chars). Google may truncate titles over ${this.maxTitleLength} characters.`,
          recommendation: `Shorten to under ${this.maxTitleLength} characters.`
        });
      }
      if (tags.title.length < 30) {
        issues.push({
          type: 'warning',
          category: 'title',
          message: `Title too short (${tags.title.length} chars). Consider expanding for better SEO.`,
          recommendation: 'Expand title to 30-60 characters for optimal length.'
        });
      }
    }

    // Meta description validation
    if (!tags.description) {
      issues.push({
        type: 'error',
        category: 'description',
        message: 'Missing meta description. Add a meta description tag.',
        recommendation: `Add a compelling meta description between ${this.minDescriptionLength}-${this.maxDescriptionLength} characters.`
      });
    } else {
      if (tags.description.length > this.maxDescriptionLength) {
        issues.push({
          type: 'warning',
          category: 'description',
          message: `Meta description too long (${tags.description.length} chars). May be truncated in search results.`,
          recommendation: `Shorten to under ${this.maxDescriptionLength} characters.`
        });
      }
      if (tags.description.length < this.minDescriptionLength) {
        issues.push({
          type: 'info',
          category: 'description',
          message: `Meta description could be longer (${tags.description.length} chars). Consider expanding.`,
          recommendation: `Expand to ${this.minDescriptionLength}-${this.maxDescriptionLength} characters.`
        });
      }
    }

    // H1 validation
    if (tags.h1.length === 0) {
      issues.push({
        type: 'error',
        category: 'accessibility',
        message: 'Missing H1 tag. Every page should have exactly one H1.',
        recommendation: 'Add a single H1 tag that describes the main topic of the page.'
      });
    } else if (tags.h1.length > 1) {
      issues.push({
        type: 'warning',
        category: 'accessibility',
        message: `Multiple H1 tags found (${tags.h1.length}). Use only one H1 per page.`,
        recommendation: 'Use only one H1 tag and use H2-H6 for subheadings.'
      });
    } else if (tags.h1[0].length > this.maxH1Length) {
      issues.push({
        type: 'warning',
        category: 'accessibility',
        message: `H1 too long (${tags.h1[0].length} chars). Keep under ${this.maxH1Length} characters.`,
        recommendation: `Shorten H1 to under ${this.maxH1Length} characters.`
      });
    }

    // Open Graph validation
    if (!tags.ogTitle && !tags.ogDescription) {
      issues.push({
        type: 'warning',
        category: 'social',
        message: 'Missing Open Graph tags. Add og:title and og:description for better social media sharing.',
        recommendation: 'Add Open Graph meta tags for Facebook and LinkedIn sharing.'
      });
    }

    // Twitter Card validation
    if (!tags.twitterCard) {
      issues.push({
        type: 'info',
        category: 'social',
        message: 'Missing Twitter Card tags. Add twitter:card for better Twitter sharing.',
        recommendation: 'Add Twitter Card meta tags for better Twitter sharing experience.'
      });
    }

    // Canonical URL validation
    if (!tags.canonical) {
      issues.push({
        type: 'warning',
        category: 'canonical',
        message: 'Missing canonical URL. Add a canonical link to avoid duplicate content issues.',
        recommendation: 'Add <link rel="canonical" href="..."> to specify the preferred URL.'
      });
    }

    // Image alt text validation
    const imagesWithoutAlt = tags.images.filter(img => !img.alt).length;
    if (imagesWithoutAlt > 0) {
      issues.push({
        type: 'warning',
        category: 'accessibility',
        message: `${imagesWithoutAlt} images missing alt text. Alt text improves accessibility and SEO.`,
        recommendation: 'Add descriptive alt text to all images.'
      });
    }

    // Language validation
    if (!tags.lang) {
      issues.push({
        type: 'warning',
        category: 'accessibility',
        message: 'Missing language declaration. Add lang attribute to <html> tag.',
        recommendation: 'Add lang="en" (or appropriate language code) to the HTML tag.'
      });
    }

    return issues;
  }

  /**
   * Calculate SEO score based on categories
   */
  calculateScore(tags, issues) {
    const weights = {
      title: 25,
      description: 20,
      social: 25,
      canonical: 15,
      accessibility: 15
    };

    const categoryScores = {};
    
    // Initialize all categories to perfect score
    Object.keys(weights).forEach(category => {
      categoryScores[category] = 100;
    });

    // Deduct points based on issues
    issues.forEach(issue => {
      const category = issue.category;
      if (categoryScores[category] !== undefined) {
        switch (issue.type) {
          case 'error':
            categoryScores[category] -= 40;
            break;
          case 'warning':
            categoryScores[category] -= 20;
            break;
          case 'info':
            categoryScores[category] -= 10;
            break;
        }
        // Don't let scores go below 0
        categoryScores[category] = Math.max(0, categoryScores[category]);
      }
    });

    // Calculate weighted total score
    const totalScore = Object.keys(weights).reduce((sum, category) => {
      return sum + (categoryScores[category] * weights[category] / 100);
    }, 0);

    return {
      total: Math.round(totalScore),
      breakdown: categoryScores
    };
  }

  /**
   * Main analyze function
   */
  async analyze(url) {
    try {
      const html = await this.fetchHtml(url);
      const tags = this.extractTags(html);
      const issues = this.validateTags(tags);
      const score = this.calculateScore(tags, issues);

      return {
        url,
        score: score.total,
        breakdown: score.breakdown,
        tags,
        issues,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      throw {
        status: 400,
        message: error.message || 'Failed to analyze URL',
        url
      };
    }
  }
}

module.exports = new SEOAnalyzer();