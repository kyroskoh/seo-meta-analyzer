'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Search, Loader2, AlertCircle } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { useSEOStore } from '@/lib/store';

const urlSchema = z.object({
  url: z
    .string()
    .min(1, 'URL is required')
    .refine((url) => {
      // Basic domain validation for URLs without protocol
      const domainPattern = /^([a-zA-Z0-9]([a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}(\/.*)?(\?.*)?(#.*)?$/;
      const urlPattern = /^https?:\/\//;
      
      return urlPattern.test(url) || domainPattern.test(url);
    }, {
      message: 'Please enter a valid URL or domain name'
    })
    .transform((url) => {
      // If URL doesn't start with http:// or https://, add https://
      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        return `https://${url}`;
      }
      return url;
    }),
});

type URLFormData = z.infer<typeof urlSchema>;

export default function URLInputForm() {
  const { setAnalysis, setLoading, setError, addToHistory, isLoading, error } = useSEOStore();
  
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    reset,
  } = useForm<URLFormData>({
    resolver: zodResolver(urlSchema),
    mode: 'onBlur',
    reValidateMode: 'onChange',
  });

  const onSubmit = async (data: URLFormData) => {
    setLoading(true);
    setError(null);

    try {
      const result = await apiClient.analyzeURL(data.url);
      setAnalysis(result);
      addToHistory(result);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Analysis failed';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="relative">
          <div className="flex rounded-lg shadow-lg border-2 border-gray-400 focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 bg-white">
            <input
              {...register('url')}
              type="text"
              placeholder="Enter website URL (e.g., example.com or https://example.com)"
              className="flex-1 px-4 py-3 text-lg rounded-l-lg border-0 focus:outline-none focus:ring-0 bg-white text-gray-900 placeholder-gray-500"
              disabled={isLoading}
              suppressHydrationWarning
            />
            <button
              type="submit"
              disabled={!isValid || isLoading}
              className="px-6 py-3 bg-blue-600 text-white rounded-r-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 transition-colors"
            >
              {isLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Search className="h-5 w-5" />
              )}
              <span className="hidden sm:inline">
                {isLoading ? 'Analyzing...' : 'Analyze'}
              </span>
            </button>
          </div>
          
          {errors.url && (
            <p className="mt-2 text-sm text-red-600 flex items-center">
              <AlertCircle className="h-4 w-4 mr-1" />
              {errors.url.message}
            </p>
          )}
          
          {error && (
            <p className="mt-2 text-sm text-red-600 flex items-center">
              <AlertCircle className="h-4 w-4 mr-1" />
              {error}
            </p>
          )}
        </div>

        <div className="text-center text-sm text-gray-700">
          <p className="font-medium">
            Enter any website URL to analyze its SEO meta tags, social media previews, and get optimization recommendations.
          </p>
          <p className="text-xs text-gray-600 mt-1">
            You can enter URLs with or without http:// or https:// (we'll add https:// automatically)
          </p>
        </div>
      </form>
    </div>
  );
}