export interface ImageResult {
  id: string;
  url: string;
  title: string;
  sourceUrl: string;
  sourceTitle: string;
  description?: string;
}

export interface SearchState {
  isLoading: boolean;
  error: string | null;
  results: ImageResult[];
  groundingSources: GroundingSource[];
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export enum ViewMode {
  GRID = 'GRID',
  LIST = 'LIST'
}