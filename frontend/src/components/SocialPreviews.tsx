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
      <div className="border border-gray-200 rounded-lg overflow-hidden w-full max-w-sm bg-white">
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
      <div className="border border-gray-200 rounded-2xl overflow-hidden w-full max-w-sm bg-white">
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
      <div className="border border-gray-200 rounded overflow-hidden w-full max-w-sm bg-white">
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
    <div className="space-y-8">
      {/* Facebook/Meta Section */}
      <div className="bg-white rounded-lg shadow-md p-8">
        <h3 className="text-xl font-semibold mb-6 text-gray-900 flex items-center">
          <div className="w-6 h-6 bg-blue-600 rounded mr-3"></div>
          Facebook / Meta Preview
        </h3>
        
        <div className="flex flex-col xl:flex-row xl:items-start xl:space-x-8 space-y-6 xl:space-y-0">
          <div className="xl:flex-shrink-0 xl:w-80">
            <FacebookPreview />
          </div>
          
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-gray-900 mb-4">Analysis & Recommendations</h4>
            <div className="space-y-3">
              {/* Status indicators */}
              <div className="grid gap-3">
                {!tags.ogTitle && (
                  <div className="flex items-center p-3 bg-red-50 border border-red-200 rounded-lg text-sm">
                    <div className="text-red-500 mr-2">⚠️</div>
                    <div>
                      <div className="font-medium text-red-800">Missing og:title</div>
                      <div className="text-red-600">Add an og:title meta tag for better Facebook sharing</div>
                    </div>
                  </div>
                )}
                {!tags.ogDescription && (
                  <div className="flex items-center p-3 bg-red-50 border border-red-200 rounded-lg text-sm">
                    <div className="text-red-500 mr-2">⚠️</div>
                    <div>
                      <div className="font-medium text-red-800">Missing og:description</div>
                      <div className="text-red-600">Add an og:description meta tag for better engagement</div>
                    </div>
                  </div>
                )}
                {!tags.ogImage && (
                  <div className="flex items-center p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm">
                    <div className="text-yellow-600 mr-2">⚠️</div>
                    <div>
                      <div className="font-medium text-yellow-800">Missing og:image</div>
                      <div className="text-yellow-700">Add an og:image for visual appeal when shared</div>
                    </div>
                  </div>
                )}
                {tags.ogTitle && tags.ogDescription && tags.ogImage && (
                  <div className="flex items-center p-3 bg-green-50 border border-green-200 rounded-lg text-sm">
                    <div className="text-green-500 mr-2">✅</div>
                    <div>
                      <div className="font-medium text-green-800">All required OG tags present</div>
                      <div className="text-green-700">Your page is optimized for Facebook sharing!</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Twitter/X Section */}
      <div className="bg-white rounded-lg shadow-md p-8">
        <h3 className="text-xl font-semibold mb-6 text-gray-900 flex items-center">
          <div className="w-6 h-6 bg-black rounded mr-3"></div>
          Twitter / X Preview
        </h3>
        
        <div className="flex flex-col xl:flex-row xl:items-start xl:space-x-8 space-y-6 xl:space-y-0">
          <div className="xl:flex-shrink-0 xl:w-80">
            <TwitterPreview />
          </div>
          
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-gray-900 mb-4">Analysis & Recommendations</h4>
            <div className="space-y-3">
              <div className="grid gap-3">
                {!tags.twitterCard && (
                  <div className="flex items-center p-3 bg-red-50 border border-red-200 rounded-lg text-sm">
                    <div className="text-red-500 mr-2">⚠️</div>
                    <div>
                      <div className="font-medium text-red-800">Missing twitter:card</div>
                      <div className="text-red-600">Add a twitter:card meta tag (summary or summary_large_image)</div>
                    </div>
                  </div>
                )}
                {!tags.twitterImage && !tags.ogImage && (
                  <div className="flex items-center p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm">
                    <div className="text-yellow-600 mr-2">⚠️</div>
                    <div>
                      <div className="font-medium text-yellow-800">Missing twitter:image</div>
                      <div className="text-yellow-700">Add a twitter:image or og:image for visual appeal</div>
                    </div>
                  </div>
                )}
                {tags.twitterCard && (
                  <div className="flex items-center p-3 bg-green-50 border border-green-200 rounded-lg text-sm">
                    <div className="text-green-500 mr-2">✅</div>
                    <div>
                      <div className="font-medium text-green-800">Card type: {tags.twitterCard}</div>
                      <div className="text-green-700">Twitter card is configured correctly</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* LinkedIn Section */}
      <div className="bg-white rounded-lg shadow-md p-8">
        <h3 className="text-xl font-semibold mb-6 text-gray-900 flex items-center">
          <div className="w-6 h-6 bg-blue-700 rounded mr-3"></div>
          LinkedIn Preview
        </h3>
        
        <div className="flex flex-col xl:flex-row xl:items-start xl:space-x-8 space-y-6 xl:space-y-0">
          <div className="xl:flex-shrink-0 xl:w-80">
            <LinkedInPreview />
          </div>
          
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-gray-900 mb-4">Analysis & Recommendations</h4>
            <div className="space-y-3">
              <div className="grid gap-3">
                {!tags.ogTitle && (
                  <div className="flex items-center p-3 bg-red-50 border border-red-200 rounded-lg text-sm">
                    <div className="text-red-500 mr-2">⚠️</div>
                    <div>
                      <div className="font-medium text-red-800">Missing og:title</div>
                      <div className="text-red-600">LinkedIn uses og:title for post titles</div>
                    </div>
                  </div>
                )}
                {!tags.ogDescription && (
                  <div className="flex items-center p-3 bg-red-50 border border-red-200 rounded-lg text-sm">
                    <div className="text-red-500 mr-2">⚠️</div>
                    <div>
                      <div className="font-medium text-red-800">Missing og:description</div>
                      <div className="text-red-600">LinkedIn uses og:description for post previews</div>
                    </div>
                  </div>
                )}
                {!tags.ogImage && (
                  <div className="flex items-center p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm">
                    <div className="text-yellow-600 mr-2">⚠️</div>
                    <div>
                      <div className="font-medium text-yellow-800">Missing og:image</div>
                      <div className="text-yellow-700">Professional images perform better on LinkedIn</div>
                    </div>
                  </div>
                )}
                {tags.ogTitle && tags.ogDescription && tags.ogImage && (
                  <div className="flex items-center p-3 bg-green-50 border border-green-200 rounded-lg text-sm">
                    <div className="text-green-500 mr-2">✅</div>
                    <div>
                      <div className="font-medium text-green-800">LinkedIn ready</div>
                      <div className="text-green-700">Your content is optimized for professional sharing</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}