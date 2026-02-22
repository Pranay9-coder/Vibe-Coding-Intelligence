export interface Company {
  id: string;
  name: string;
  sector: string;
  stage: string;
  location: string;
  website?: string;
  description?: string;
  founded?: number;
  teamSize?: string;
  fundingRaised?: string;
}

export interface EnrichmentResult {
  summary: string;
  whatTheyDo: string[];
  keywords: string[];
  derivedSignals: string[];
}

export interface EnrichedData extends EnrichmentResult {
  sources: Array<{
    url: string;
    timestamp: string;
  }>;
}

export interface EnrichmentRequest {
  url: string;
}

export interface ScoringResult {
  score: number;
  explanation: string[];
  matchedKeywords: string[];
}

export interface CompanyNote {
  id: string;
  companyId: string;
  content: string;
  createdAt: string;
}

export interface SavedList {
  id: string;
  name: string;
  description?: string;
  companyIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface SavedSearch {
  id: string;
  name: string;
  query: string;
  filters: {
    sector?: string;
    stage?: string;
    location?: string;
  };
  createdAt: string;
}

export interface Thesis {
  name: string;
  keywords: string[];
  sectors?: string[];
}
