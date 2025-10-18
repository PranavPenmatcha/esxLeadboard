import { apiClient } from "@/lib/api";
import { getMockLeaderboard, getMockUserRank } from "@/lib/mockData";
import type {
  LeaderboardResponse,
  UserRankResponse,
  LeaderboardMetric,
} from "@/types/leaderboard";

/**
 * Leaderboard API Service
 * Supports both real API and mock data for development
 *
 * To use mock data, set in .env.local:
 * NEXT_PUBLIC_USE_MOCK_DATA=true
 *
 * ADVANCED: Use raw mock data from rawMockData.ts to build custom metrics!
 */

// Check if we should use mock data
const USE_MOCK_DATA = process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true";

/**
 * Fetch leaderboard data
 * @param metric - Sorting metric: 'netPnl' | 'equity' | 'roi'
 * @param limit - Number of entries per page (max 100)
 * @param offset - Pagination offset
 * @param signal - Optional AbortSignal for request cancellation
 * @returns Leaderboard data with pagination
 */
export async function fetchLeaderboard(
  metric: LeaderboardMetric = "netPnl",
  limit: number = 50,
  offset: number = 0,
  signal?: AbortSignal,
): Promise<LeaderboardResponse> {
  // Use mock data if configured
  if (USE_MOCK_DATA) {
    return getMockLeaderboard(metric, limit, offset);
  }

  // Real API call
  const response = await apiClient.get<LeaderboardResponse>("/api/lb", {
    params: {
      metric,
      limit,
      offset,
    },
    signal,
  });
  return response.data;
}

/**
 * Fetch user rank on leaderboard
 * @param walletAddress - Wallet address to look up
 * @param metric - Sorting metric: 'netPnl' | 'equity' | 'roi'
 * @param signal - Optional AbortSignal for request cancellation
 * @returns User rank and data
 */
export async function fetchUserRank(
  walletAddress: string,
  metric: LeaderboardMetric = "netPnl",
  signal?: AbortSignal,
): Promise<UserRankResponse> {
  // Use mock data if configured
  if (USE_MOCK_DATA) {
    const result = await getMockUserRank(walletAddress, metric);
    if (!result) {
      throw new Error("User not found");
    }
    return result;
  }

  // Real API call
  const response = await apiClient.get<UserRankResponse>(
    `/api/lb/user/${walletAddress}`,
    {
      params: {
        metric,
      },
      signal,
    },
  );
  return response.data;
}
