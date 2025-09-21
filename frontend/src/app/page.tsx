import URLInputForm from '@/components/URLInputForm';
import SEOResults from '@/components/SEOResults';
import ThreeBackground from '@/components/ThreeBackground';
import DashboardGauge from '@/components/DashboardGauge';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 relative">
      <ThreeBackground />
      {/* Header */}
      <header className="bg-white shadow-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              🔍 SEO Meta Tag Analyzer
            </h1>
            <p className="text-lg text-gray-700 max-w-2xl mx-auto font-medium">
              Analyze your website's SEO meta tags, get optimization recommendations,
              and preview how your site appears in search results and social media.
            </p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8 relative z-10">
        <URLInputForm />
        <div className="grid lg:grid-cols-2 gap-8 mt-8">
          <div>
            <DashboardGauge />
          </div>
          <div>
            <SEOResults />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
          <div className="text-center text-gray-600">
            <p>© 2024 SEO Meta Tag Analyzer. Built with Next.js, Express, and D3.js.</p>
            <p className="mt-2 text-sm">
              Analyze any website's SEO performance and get actionable insights.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
