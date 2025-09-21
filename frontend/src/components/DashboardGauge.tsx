'use client';

import { useSEOStore } from '@/lib/store';
import CopyToClipboard from './CopyToClipboard';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

// SVG Gauge Component
function ScoreGauge({ score }: { score: number }) {
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  
  const getColor = (score: number) => {
    if (score >= 80) return '#059669'; // green-600
    if (score >= 60) return '#d97706'; // orange-600
    return '#dc2626'; // red-600
  };

  return (
    <div className="flex items-center justify-center">
      <div className="relative">
        <svg width="200" height="200" className="transform -rotate-90">
          {/* Background circle */}
          <circle
            cx="100"
            cy="100"
            r={radius}
            stroke="#e5e7eb"
            strokeWidth="12"
            fill="none"
          />
          {/* Progress circle */}
          <circle
            cx="100"
            cy="100"
            r={radius}
            stroke={getColor(score)}
            strokeWidth="12"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        {/* Score text */}
        <div className="absolute inset-0 flex items-center justify-center flex-col">
          <span className="text-4xl font-bold text-gray-900">{score}</span>
          <span className="text-lg text-gray-700 font-medium">/100</span>
          <span className="text-sm text-gray-700 font-semibold">SEO Score</span>
        </div>
      </div>
    </div>
  );
}

// Collapsible recommendation section
function RecommendationCategory({ category, issues, tags }: { 
  category: string; 
  issues: any[]; 
  tags: any;
}) {
  const [isOpen, setIsOpen] = useState(true);
  
  const categoryIssues = issues.filter(issue => issue.category === category);
  if (categoryIssues.length === 0) return null;

  // Generate optimized meta tag templates
  const getOptimizedTag = (category: string, currentValue: string) => {
    switch (category) {
      case 'title':
        const optimizedTitle = currentValue ? 
          currentValue.substring(0, 55) + (currentValue.length > 55 ? '...' : '') :
          'Your Page Title - Brand Name';
        return `<title>${optimizedTitle}</title>`;
      
      case 'description':
        const optimizedDesc = currentValue ?
          currentValue.substring(0, 155) + (currentValue.length > 155 ? '...' : '') :
          'Write a compelling meta description that accurately describes your page content and includes relevant keywords. Keep it between 150-160 characters.';
        return `<meta name="description" content="${optimizedDesc}" />`;
      
      case 'social':
        return `<meta property="og:title" content="${tags.title || 'Your Page Title'}" />
<meta property="og:description" content="${tags.description || 'Your page description'}" />
<meta property="og:image" content="https://yoursite.com/image.jpg" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${tags.title || 'Your Page Title'}" />`;
      
      case 'canonical':
        return `<link rel="canonical" href="https://yoursite.com/current-page" />`;
      
      default:
        return `<!-- ${category} optimization needed -->`;
    }
  };

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 bg-gray-50 hover:bg-gray-100 flex items-center justify-between text-left"
      >
        <div className="flex items-center">
          <span className="font-medium text-gray-900 capitalize">{category}</span>
          <span className="ml-2 px-2 py-1 text-xs bg-orange-100 text-orange-700 rounded-full">
            {categoryIssues.length} {categoryIssues.length === 1 ? 'issue' : 'issues'}
          </span>
        </div>
        {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
      </button>
      
      {isOpen && (
        <div className="p-4 space-y-4">
          {categoryIssues.map((issue, index) => (
            <div key={index} className="space-y-2">
              <div className="flex items-start space-x-3">
                <div className={`w-2 h-2 rounded-full mt-2 ${
                  issue.type === 'error' ? 'bg-red-500' : 
                  issue.type === 'warning' ? 'bg-orange-500' : 'bg-blue-500'
                }`} />
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{issue.message}</p>
                  <p className="text-sm text-gray-600 mt-1">{issue.recommendation}</p>
                </div>
              </div>
              
              {/* Copy optimized tag button */}
              <div className="ml-5">
                <CopyToClipboard 
                  text={getOptimizedTag(category, tags[category] || '')}
                  className="text-xs"
                >
                  Copy optimized {category} tag
                </CopyToClipboard>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function DashboardGauge() {
  const { currentAnalysis } = useSEOStore();

  if (!currentAnalysis) {
    return null;
  }

  const { score, breakdown, issues, tags } = currentAnalysis;
  
  // Group issues by category for better organization
  const categoryNames = ['title', 'description', 'social', 'canonical', 'accessibility'];

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-xl font-semibold mb-6 text-center text-gray-900">SEO Dashboard</h3>
      
      {/* Score Gauge */}
      <div className="mb-8">
        <ScoreGauge score={score} />
      </div>

      {/* Category Breakdown */}
      <div className="mb-6">
        <h4 className="text-lg font-semibold text-gray-900 mb-4">Category Scores</h4>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {Object.entries(breakdown).map(([category, categoryScore]) => (
            <div key={category} className="text-center p-3 bg-gray-50 rounded-lg">
              <div className={`text-2xl font-bold ${
                categoryScore >= 80 ? 'text-green-700' : 
                categoryScore >= 60 ? 'text-orange-600' : 'text-red-700'
              }`}>
                {categoryScore}
              </div>
              <p className="text-sm text-gray-700 font-medium capitalize">{category}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Recommendations by Category */}
      <div className="space-y-3">
        <h4 className="text-lg font-semibold text-gray-900">Recommendations & Quick Fixes</h4>
        {categoryNames.map(category => (
          <RecommendationCategory
            key={category}
            category={category}
            issues={issues}
            tags={tags}
          />
        ))}
      </div>

      {/* Overall Meta Tags Template */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-lg font-semibold text-gray-900">Complete Meta Tags Template</h4>
          <CopyToClipboard 
            text={`<title>${tags.title || 'Your Page Title - Brand Name'}</title>
<meta name="description" content="${tags.description || 'Your compelling meta description here (150-160 characters)'}" />
<meta property="og:title" content="${tags.title || 'Your Page Title'}" />
<meta property="og:description" content="${tags.description || 'Your page description'}" />
<meta property="og:image" content="https://yoursite.com/image.jpg" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="canonical" href="https://yoursite.com/current-page" />
<meta name="robots" content="index, follow" />`}
          >
            Copy All Meta Tags
          </CopyToClipboard>
        </div>
        <p className="text-sm text-gray-600">
          Copy the complete meta tags template and customize it for your website. 
          This includes all essential SEO and social media tags.
        </p>
      </div>
    </div>
  );
}