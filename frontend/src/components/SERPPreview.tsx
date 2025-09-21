'use client';

import { useSEOStore } from '@/lib/store';

export default function SERPPreview() {
  const { currentAnalysis } = useSEOStore();

  if (!currentAnalysis) {
    return null;
  }

  const { tags, url } = currentAnalysis;

  // Truncate title to Google's pixel width (approximately 60 characters)
  const truncateTitle = (title: string, maxLength = 60) => {
    if (title.length <= maxLength) return title;
    return title.substring(0, maxLength - 3) + '...';
  };

  // Truncate description to Google's pixel width (approximately 160 characters)
  const truncateDescription = (description: string, maxLength = 160) => {
    if (description.length <= maxLength) return description;
    return description.substring(0, maxLength - 3) + '...';
  };

  // Format URL for display (remove protocol, limit length)
  const formatDisplayURL = (url: string) => {
    try {
      const urlObj = new URL(url);
      const displayURL = urlObj.hostname + urlObj.pathname;
      if (displayURL.length > 50) {
        return displayURL.substring(0, 47) + '...';
      }
      return displayURL;
    } catch {
      return url;
    }
  };

  const displayTitle = truncateTitle(tags.title || 'Untitled Page');
  const displayDescription = truncateDescription(tags.description || 'No meta description available for this page.');
  const displayURL = formatDisplayURL(url);

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-xl font-semibold mb-4 text-gray-900">Google SERP Preview</h3>
      
      {/* SERP Result Container */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 max-w-2xl">
        {/* URL breadcrumb */}
        <div className="flex items-center text-sm text-gray-600 mb-1">
          <span className="text-gray-900 font-medium">{displayURL}</span>
        </div>
        
        {/* Title */}
        <h3 className="text-blue-700 text-xl hover:underline cursor-pointer leading-tight mb-1 font-medium">
          {displayTitle}
        </h3>
        
        {/* Description */}
        <p className="text-gray-700 text-sm leading-relaxed">
          {displayDescription}
        </p>
        
        {/* Additional SERP elements simulation */}
        <div className="mt-3 flex items-center text-xs text-gray-500 space-x-4">
          <span>Cached</span>
          <span>Similar</span>
        </div>
      </div>

      {/* Analysis */}
      <div className="mt-4 p-4 bg-gray-50 rounded-lg">
        <h4 className="font-semibold text-gray-900 mb-2">SERP Analysis</h4>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="font-medium text-gray-900">Title Length:</span>
            <span className={`font-semibold ${
              tags.title?.length > 60 ? 'text-red-700' : 
              tags.title?.length >= 30 ? 'text-green-700' : 'text-orange-600'
            }`}>
              {tags.title?.length || 0}/60 chars
              {tags.title && tags.title.length > 60 && ' (truncated)'}
            </span>
          </div>
          
          <div className="flex justify-between">
            <span className="font-medium text-gray-900">Description Length:</span>
            <span className={`font-semibold ${
              tags.description?.length > 160 ? 'text-red-700' : 
              tags.description?.length >= 120 ? 'text-green-700' : 'text-orange-600'
            }`}>
              {tags.description?.length || 0}/160 chars
              {tags.description && tags.description.length > 160 && ' (truncated)'}
            </span>
          </div>
          
          {(!tags.title || tags.title.length < 30) && (
            <div className="text-orange-600 text-xs font-medium">
              ⚠️ Title is shorter than recommended (30-60 characters)
            </div>
          )}
          
          {(!tags.description || tags.description.length < 120) && (
            <div className="text-orange-600 text-xs font-medium">
              ⚠️ Description is shorter than recommended (120-160 characters)  
            </div>
          )}
        </div>
      </div>
    </div>
  );
}