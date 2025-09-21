import { create } from 'zustand';
import { SEOAnalysisResult } from './api';

interface SEOAnalysisState {
  currentAnalysis: SEOAnalysisResult | null;
  isLoading: boolean;
  error: string | null;
  history: SEOAnalysisResult[];
}

interface SEOAnalysisActions {
  setAnalysis: (analysis: SEOAnalysisResult) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
  addToHistory: (analysis: SEOAnalysisResult) => void;
  clearHistory: () => void;
  reset: () => void;
}

const initialState: SEOAnalysisState = {
  currentAnalysis: null,
  isLoading: false,
  error: null,
  history: [],
};

export const useSEOStore = create<SEOAnalysisState & SEOAnalysisActions>((set, get) => ({
  ...initialState,

  setAnalysis: (analysis) =>
    set(() => ({
      currentAnalysis: analysis,
      error: null,
    })),

  setLoading: (loading) =>
    set(() => ({
      isLoading: loading,
      error: loading ? null : get().error,
    })),

  setError: (error) =>
    set(() => ({
      error,
      isLoading: false,
    })),

  clearError: () =>
    set(() => ({
      error: null,
    })),

  addToHistory: (analysis) =>
    set((state) => ({
      history: [analysis, ...state.history.slice(0, 9)], // Keep last 10 analyses
    })),

  clearHistory: () =>
    set(() => ({
      history: [],
    })),

  reset: () =>
    set(() => ({
      ...initialState,
    })),
}));