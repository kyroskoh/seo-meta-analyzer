'use client';

import { useSEOStore } from '@/lib/store';
import { CheckCircle, AlertTriangle, XCircle, Info } from 'lucide-react';
import TagMap from './TagMap';
import SERPPreview from './SERPPreview';
import SocialPreviews from './SocialPreviews';

const getIssueIcon = (type: string) => {
  switch (type) {
    case 'error':
      return <XCircle className="h-5 w-5 text-red-600" />;
    case 'warning':
      return <AlertTriangle className="h-5 w-5 text-orange-600" />;
    case 'info':
      return <Info className="h-5 w-5 text-blue-600" />;
    default:
      return <Info className="h-5 w-5 text-gray-600" />;
  }
};

const getScoreColor = (score: number) => {
  if (score >= 80) return 'text-green-700';
  if (score >= 60) return 'text-orange-600';
  return 'text-red-700';
};

const getScoreBg = (score: number) => {
  if (score >= 80) return 'bg-green-50 border border-green-200';
  if (score >= 60) return 'bg-orange-50 border border-orange-200';
  return 'bg-red-50 border border-red-200';
};

export default function SEOResults() {
  const { currentAnalysis } = useSEOStore();

  if (!currentAnalysis) {
    return null;
  }

  const { score, breakdown, tags, issues, url } = currentAnalysis;

  return (
    <div className="w-full max-w-4xl mx-auto mt-8 space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">SEO Analysis Results</h2>
        <p className="text-gray-600">
          Analysis for: <span className="font-medium">{url}</span>
        </p>
      </div>

      {/* Overall Score */}
      <div className={`rounded-lg p-6 ${getScoreBg(score)}`}>
        <div className="text-center">
          <div className={`text-4xl font-bold ${getScoreColor(score)} mb-2`}>
            {score}/100
          </div>
          <p className="text-gray-700 font-medium">Overall SEO Score</p>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-xl font-semibold mb-4 text-gray-900">Score Breakdown</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {Object.entries(breakdown).map(([category, categoryScore]) => (
            <div key={category} className="text-center">
              <div className={`text-2xl font-bold ${getScoreColor(categoryScore)}`}>
                {categoryScore}
              </div>
              <p className="text-sm text-gray-800 capitalize font-medium">{category}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Tag Map */}
      <TagMap />

      {/* SERP Preview */}
      <SERPPreview />

      {/* Social Media Previews */}
      <SocialPreviews />

      {/* Issues */}
      {issues.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-semibold mb-4 text-gray-900">Issues & Recommendations</h3>
          <div className="space-y-4">
            {issues.map((issue, index) => (
              <div key={index} className="flex items-start space-x-3 p-4 rounded-lg border">
                {getIssueIcon(issue.type)}
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{issue.message}</p>
                  <p className="text-sm text-gray-600 mt-1">{issue.recommendation}</p>
                  <span className="inline-block mt-2 px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-700">
                    {issue.category}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Meta Tags Summary */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-xl font-semibold mb-4 text-gray-900">Meta Tags Summary</h3>
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Basic Tags</h4>
            <div className="space-y-3 text-sm">
              <div>
                <div className="font-semibold text-gray-900 mb-1">Title:</div>
                <div className="text-gray-700 break-words leading-relaxed">
                  {tags.title || 'Not found'}
                </div>
              </div>
              <div>
                <div className="font-semibold text-gray-900 mb-1">Description:</div>
                <div className="text-gray-700 break-words leading-relaxed">
                  {tags.description || 'Not found'}
                </div>
              </div>
              <div>
                <div className="font-semibold text-gray-900 mb-1">H1 Tags:</div>
                <div className="text-gray-700">
                  {tags.h1.length > 0 ? `${tags.h1.length} found` : 'None found'}
                </div>
              </div>
            </div>
          </div>
          
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Social Tags</h4>
            <div className="space-y-3 text-sm">
              <div>
                <div className="font-semibold text-gray-900 mb-1">Open Graph:</div>
                <div className="text-gray-700">
                  {tags.ogTitle || tags.ogDescription ? 'Present' : 'Missing'}
                </div>
              </div>
              <div>
                <div className="font-semibold text-gray-900 mb-1">Twitter Card:</div>
                <div className="text-gray-700">
                  {tags.twitterCard || 'Not found'}
                </div>
              </div>
              <div>
                <div className="font-semibold text-gray-900 mb-1">Canonical URL:</div>
                <div className="text-gray-700 break-all leading-relaxed">
                  {tags.canonical ? 'Present' : 'Missing'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}