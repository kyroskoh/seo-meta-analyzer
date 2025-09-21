'use client';

import { useSEOStore } from '@/lib/store';

export default function SocialPreviews() {
  const { currentAnalysis } = useSEOStore();

  if (!currentAnalysis) {
    return null;
  }

  const { tags, url } = currentAnalysis;

  // Facebook/LinkedIn (Open Graph) Preview
  const FacebookPreview = () => {
    const title = tags.ogTitle || tags.title || 'No title available';
    const description = tags.ogDescription || tags.description || 'No description available';
    const image = tags.ogImage || '/placeholder-social.jpg';
    const siteName = tags.ogSiteName || new URL(url).hostname;

    return (
      <div className="border border-gray-200 rounded-lg overflow-hidden max-w-md bg-white">
        {/* Image */}
        <div className="relative h-48 bg-gray-100 flex items-center justify-center">
          {image ? (
            <img 
              src={image} 
              alt="Open Graph Preview" 
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
                e.currentTarget.parentElement!.innerHTML = '<div class="text-gray-400 text-sm">Image not found</div>';
              }}
            />
          ) : (
            <div className="text-gray-400 text-sm">No image</div>
          )}
        </div>
        
        {/* Content */}
        <div className="p-3">
          <div className="text-xs text-gray-500 mb-1 uppercase">{siteName}</div>
          <h4 className="font-semibold text-gray-900 text-sm mb-1 line-clamp-2">
            {title}
          </h4>
          <p className="text-gray-600 text-xs leading-relaxed line-clamp-2">
            {description}
          </p>
        </div>
      </div>
    );
  };

  // Twitter Card Preview
  const TwitterPreview = () => {
    const title = tags.twitterTitle || tags.ogTitle || tags.title || 'No title available';
    const description = tags.twitterDescription || tags.ogDescription || tags.description || 'No description available';
    const image = tags.twitterImage || tags.ogImage || '/placeholder-social.jpg';
    const cardType = tags.twitterCard || 'summary';

    return (
      <div className="border border-gray-200 rounded-2xl overflow-hidden max-w-md bg-white">
        {cardType === 'summary_large_image' && (
          <div className="relative h-48 bg-gray-100 flex items-center justify-center">
            {image ? (
              <img 
                src={image} 
                alt="Twitter Card Preview" 
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                  e.currentTarget.parentElement!.innerHTML = '<div class="text-gray-400 text-sm">Image not found</div>';
                }}
              />
            ) : (
              <div className="text-gray-400 text-sm">No image</div>
            )}
          </div>
        )}
        
        <div className="p-3">
          <div className="flex items-start space-x-3">
            {cardType === 'summary' && (
              <div className="w-16 h-16 bg-gray-100 rounded flex items-center justify-center flex-shrink-0">
                {image ? (
                  <img 
                    src={image} 
                    alt="Twitter Preview" 
                    className="w-full h-full object-cover rounded"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                      e.currentTarget.parentElement!.innerHTML = '<div class="text-gray-400 text-xs">No img</div>';
                    }}
                  />
                ) : (
                  <div className="text-gray-400 text-xs">No img</div>
                )}
              </div>
            )}
            
            <div className="flex-1 min-w-0">
              <div className="text-xs text-gray-500 mb-1">{new URL(url).hostname}</div>
              <h4 className="font-medium text-gray-900 text-sm mb-1 leading-tight">
                {title}
              </h4>
              <p className="text-gray-600 text-xs leading-relaxed line-clamp-2">
                {description}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // LinkedIn Preview (similar to Facebook but slightly different styling)
  const LinkedInPreview = () => {
    const title = tags.ogTitle || tags.title || 'No title available';
    const description = tags.ogDescription || tags.description || 'No description available';
    const image = tags.ogImage || '/placeholder-social.jpg';

    return (
      <div className="border border-gray-200 rounded overflow-hidden max-w-md bg-white">
        {/* Image */}
        <div className="relative h-40 bg-gray-100 flex items-center justify-center">
          {image ? (
            <img 
              src={image} 
              alt="LinkedIn Preview" 
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
                e.currentTarget.parentElement!.innerHTML = '<div class="text-gray-400 text-sm">Image not found</div>';
              }}
            />
          ) : (
            <div className="text-gray-400 text-sm">No image</div>
          )}
        </div>
        
        {/* Content */}
        <div className="p-3">
          <h4 className="font-medium text-gray-900 text-sm mb-1 leading-tight">
            {title}
          </h4>
          <p className="text-gray-600 text-xs leading-relaxed mb-2 line-clamp-2">
            {description}
          </p>
          <div className="text-xs text-gray-500">{new URL(url).hostname}</div>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-xl font-semibold mb-6">Social Media Previews</h3>
      
      <div className="grid gap-8 md:grid-cols-1 lg:grid-cols-3">
        {/* Facebook/Meta */}
        <div>
          <h4 className="font-medium text-gray-900 mb-3 flex items-center">
            <div className="w-5 h-5 bg-blue-600 rounded mr-2"></div>
            Facebook / Meta
          </h4>
          <FacebookPreview />
          
          {/* Analysis */}
          <div className="mt-3 p-3 bg-gray-50 rounded text-xs">
            <div className="space-y-1">
              {!tags.ogTitle && <div className="text-red-600">⚠️ Missing og:title</div>}
              {!tags.ogDescription && <div className="text-red-600">⚠️ Missing og:description</div>}
              {!tags.ogImage && <div className="text-yellow-600">⚠️ Missing og:image</div>}
              {tags.ogTitle && tags.ogDescription && tags.ogImage && (
                <div className="text-green-600">✅ All required OG tags present</div>
              )}
            </div>
          </div>
        </div>

        {/* Twitter */}
        <div>
          <h4 className="font-medium text-gray-900 mb-3 flex items-center">
            <div className="w-5 h-5 bg-black rounded mr-2"></div>
            Twitter / X
          </h4>
          <TwitterPreview />
          
          {/* Analysis */}
          <div className="mt-3 p-3 bg-gray-50 rounded text-xs">
            <div className="space-y-1">
              {!tags.twitterCard && <div className="text-red-600">⚠️ Missing twitter:card</div>}
              {!tags.twitterImage && !tags.ogImage && <div className="text-yellow-600">⚠️ Missing twitter:image</div>}
              {tags.twitterCard && (
                <div className="text-green-600">✅ Card type: {tags.twitterCard}</div>
              )}
            </div>
          </div>
        </div>

        {/* LinkedIn */}
        <div>
          <h4 className="font-medium text-gray-900 mb-3 flex items-center">
            <div className="w-5 h-5 bg-blue-700 rounded mr-2"></div>
            LinkedIn
          </h4>
          <LinkedInPreview />
          
          {/* Analysis */}
          <div className="mt-3 p-3 bg-gray-50 rounded text-xs">
            <div className="space-y-1">
              {!tags.ogTitle && <div className="text-red-600">⚠️ Missing og:title</div>}
              {!tags.ogDescription && <div className="text-red-600">⚠️ Missing og:description</div>}
              {!tags.ogImage && <div className="text-yellow-600">⚠️ Missing og:image</div>}
              {tags.ogTitle && tags.ogDescription && tags.ogImage && (
                <div className="text-green-600">✅ LinkedIn ready</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}