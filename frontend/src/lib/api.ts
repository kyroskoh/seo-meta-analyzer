const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:4000';

export interface SEOAnalysisResult {
  url: string;
  score: number;
  breakdown: {
    title: number;
    description: number;
    social: number;
    canonical: number;
    accessibility: number;
  };
  tags: {
    title: string;
    description: string;
    keywords: string;
    author: string;
    robots: string;
    viewport: string;
    ogTitle: string;
    ogDescription: string;
    ogImage: string;
    ogUrl: string;
    ogType: string;
    ogSiteName: string;
    twitterCard: string;
    twitterSite: string;
    twitterCreator: string;
    twitterTitle: string;
    twitterDescription: string;
    twitterImage: string;
    canonical: string;
    alternates: Array<{
      href: string;
      hreflang: string;
      type: string;
    }>;
    h1: string[];
    h2: string[];
    images: Array<{
      src: string;
      alt: string;
      title: string;
    }>;
    lang: string;
    charset: string;
    jsonLd: any[];
  };
  issues: Array<{
    type: 'error' | 'warning' | 'info';
    category: string;
    message: string;
    recommendation: string;
  }>;
  timestamp: string;
}

export interface APIError {
  error: {
    message: string;
    status: number;
    url?: string;
  };
}

class APIClient {
  private baseURL: string;

  constructor() {
    this.baseURL = API_BASE;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || `HTTP ${response.status}`);
      }

      return data;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Network request failed');
    }
  }

  async analyzeURL(url: string): Promise<SEOAnalysisResult> {
    return this.request<SEOAnalysisResult>('/analyze', {
      method: 'POST',
      body: JSON.stringify({ url }),
    });
  }

  async healthCheck(): Promise<{ status: string; message: string }> {
    return this.request<{ status: string; message: string }>('/ping');
  }
}

export const apiClient = new APIClient();