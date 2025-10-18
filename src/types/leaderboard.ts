/**
 * Leaderboard TypeScript Types
 * These match the API response from the backend
 */

export interface LeaderboardEntry {
  walletAddress: string;
  name?: string;
  equityCents: string;
  netPnlCents: string;
  roiPct: number | null;
  realizedPnlCents: string;
  openPositionsCount: number;
  updatedAt: string;
  rank?: number;
}

export interface LeaderboardResponse {
  success: boolean;
  data: LeaderboardEntry[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
  metric: "netPnl" | "equity" | "roi";
}

export interface UserRankResponse {
  success: boolean;
  walletAddress: string;
  rank: number;
  entry: LeaderboardEntry;
  metric: "netPnl" | "equity" | "roi";
}

export type LeaderboardMetric = "netPnl" | "equity" | "roi";
