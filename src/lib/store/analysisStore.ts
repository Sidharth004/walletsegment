import { create } from 'zustand';
import { WalletAnalysis } from '@/types';

/**
 * Analysis workflow states
 */
export type AnalysisStatus = 'idle' | 'uploading' | 'analyzing' | 'completed' | 'error';

/**
 * Analysis store state
 */
interface AnalysisState {
  // Current workflow status
  status: AnalysisStatus;

  // Uploaded wallet addresses
  addresses: string[];

  // Analysis results
  results: WalletAnalysis[];

  // Progress tracking
  totalAddresses: number;
  analyzedCount: number;
  cachedCount: number;
  errorCount: number;

  // Error messages
  errors: Array<{ address: string; reason: string }>;

  // Selected cohort filter
  selectedCohortId: string | null;

  // Actions
  setAddresses: (addresses: string[]) => void;
  setStatus: (status: AnalysisStatus) => void;
  setResults: (results: WalletAnalysis[]) => void;
  updateProgress: (analyzed: number, cached: number, errors: number) => void;
  addErrors: (errors: Array<{ address: string; reason: string }>) => void;
  setSelectedCohort: (cohortId: string | null) => void;
  reset: () => void;
}

/**
 * Initial state
 */
const initialState = {
  status: 'idle' as AnalysisStatus,
  addresses: [],
  results: [],
  totalAddresses: 0,
  analyzedCount: 0,
  cachedCount: 0,
  errorCount: 0,
  errors: [],
  selectedCohortId: null,
};

/**
 * Global analysis store using Zustand
 */
export const useAnalysisStore = create<AnalysisState>((set) => ({
  ...initialState,

  setAddresses: (addresses) =>
    set({
      addresses,
      totalAddresses: addresses.length,
      status: 'uploading',
    }),

  setStatus: (status) => set({ status }),

  setResults: (results) =>
    set({
      results,
      status: 'completed',
    }),

  updateProgress: (analyzed, cached, errors) =>
    set({
      analyzedCount: analyzed,
      cachedCount: cached,
      errorCount: errors,
    }),

  addErrors: (errors) =>
    set((state) => ({
      errors: [...state.errors, ...errors],
    })),

  setSelectedCohort: (cohortId) =>
    set({ selectedCohortId: cohortId }),

  reset: () => set(initialState),
}));
