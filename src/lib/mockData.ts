import type {
  LeaderboardEntry,
  LeaderboardResponse,
  UserRankResponse,
  LeaderboardMetric,
} from "@/types/leaderboard";

/**
 * Mock Leaderboard Data
 * Simulates real API responses for development and testing
 */

// Generate realistic mock wallet addresses
const generateWallet = (index: number): string => {
  const hex = index.toString(16).padStart(40, "0");
  return `0x${hex}`;
};

// Generate random trader names
const traderNames = [
  'Alex Chen', 'Jordan Smith', 'Taylor Brown', 'Morgan Davis', 'Casey Wilson',
  'Riley Johnson', 'Avery Miller', 'Quinn Garcia', 'Skyler Martinez', 'Parker Anderson',
  'Drew Thompson', 'Cameron White', 'Reese Harris', 'Logan Clark', 'Jamie Lewis',
  'Robin Walker', 'Sage Hall', 'Phoenix Young', 'River King', 'Blaze Wright',
  'Storm Lee', 'Raven Green', 'Hunter Adams', 'Nova Baker', 'Echo Nelson',
  'Kai Carter', 'Rowan Mitchell', 'Finley Perez', 'Dakota Roberts', 'Jude Turner',
  'Emerson Phillips', 'Hayden Campbell', 'Charlie Parker', 'Jesse Evans', 'Frankie Edwards',
  'Pat Collins', 'Terry Stewart', 'Robin Sanchez', 'Lee Morris', 'Patty Rogers',
  'Chris Reed', 'Dana Cook', 'Kim Bailey', 'Jordan Bell', 'Taylor Murphy',
  'Morgan Rivera', 'Casey Cooper', 'Riley Richardson', 'Avery Cox', 'Quinn Howard'
];

const generateName = (): string => {
  return traderNames[Math.floor(Math.random() * traderNames.length)];
};

// Generate mock leaderboard entries with realistic data
const generateMockEntries = (count: number = 100): LeaderboardEntry[] => {
  const entries: LeaderboardEntry[] = [];
  const baselineCapital = 1000000; // $10,000 in cents

  for (let i = 0; i < count; i++) {
    // Generate varied performance data
    const performanceMultiplier = 1 - i / count; // Top players perform better
    const variance = Math.random() * 0.4 - 0.2; // ±20% variance

    // Calculate equity (between $5k and $50k)
    const equityCents = Math.floor(
      baselineCapital * (0.5 + performanceMultiplier * 4 + variance),
    );

    // Net P&L = equity - baseline
    const netPnlCents = equityCents - baselineCapital;

    // ROI = (netPnl / baseline)
    const roiPct = i % 7 === 0 ? null : netPnlCents / baselineCapital; // 1 in 7 is null

    // Realized P&L (some of the total P&L)
    const realizedPnlCents = Math.floor(
      netPnlCents * (0.3 + Math.random() * 0.4),
    );

    // Open positions (0-15)
    const openPositionsCount = Math.floor(Math.random() * 16);

    // Updated at (random time in last 24 hours)
    const hoursAgo = Math.floor(Math.random() * 24);
    const updatedAt = new Date(
      Date.now() - hoursAgo * 60 * 60 * 1000,
    ).toISOString();

    entries.push({
      walletAddress: generateWallet(i + 1),
      name: generateName(),
      equityCents: equityCents.toString(),
      netPnlCents: netPnlCents.toString(),
      roiPct,
      realizedPnlCents: realizedPnlCents.toString(),
      openPositionsCount,
      updatedAt,
    });
  }

  return entries;
};

// Generate 100 mock entries once
const ALL_MOCK_ENTRIES = generateMockEntries(100);

/**
 * Sort entries by specified metric
 */
function sortByMetric(
  entries: LeaderboardEntry[],
  metric: LeaderboardMetric,
): LeaderboardEntry[] {
  return [...entries].sort((a, b) => {
    let aValue: number;
    let bValue: number;

    switch (metric) {
      case "equity":
        aValue = Number(a.equityCents);
        bValue = Number(b.equityCents);
        break;
      case "roi":
        // Null ROI values go to bottom
        aValue = a.roiPct ?? -999999;
        bValue = b.roiPct ?? -999999;
        break;
      case "netPnl":
      default:
        aValue = Number(a.netPnlCents);
        bValue = Number(b.netPnlCents);
        break;
    }

    // Primary sort: descending by metric
    if (bValue !== aValue) {
      return bValue - aValue;
    }

    // Tie-breaker 1: equity (descending)
    const equityDiff = Number(b.equityCents) - Number(a.equityCents);
    if (equityDiff !== 0) return equityDiff;

    // Tie-breaker 2: wallet address (ascending)
    return a.walletAddress.localeCompare(b.walletAddress);
  });
}

/**
 * Mock API: Get Leaderboard
 * Simulates the real API endpoint with pagination and sorting
 */
export async function getMockLeaderboard(
  metric: LeaderboardMetric = "netPnl",
  limit: number = 50,
  offset: number = 0,
): Promise<LeaderboardResponse> {
  // Simulate network delay (200-500ms)
  await new Promise((resolve) =>
    setTimeout(resolve, 200 + Math.random() * 300),
  );

  // Validate and normalize inputs
  const safeLimit = Math.min(100, Math.max(1, limit));
  const safeOffset = Math.max(0, offset);

  // Sort entries by metric
  const sortedEntries = sortByMetric(ALL_MOCK_ENTRIES, metric);

  // Paginate
  const paginatedEntries = sortedEntries.slice(
    safeOffset,
    safeOffset + safeLimit,
  );

  // Build response
  return {
    success: true,
    data: paginatedEntries,
    pagination: {
      total: sortedEntries.length,
      limit: safeLimit,
      offset: safeOffset,
      hasMore: safeOffset + safeLimit < sortedEntries.length,
    },
    metric,
  };
}

/**
 * Mock API: Get User Rank
 * Simulates getting a specific user's rank
 */
export async function getMockUserRank(
  walletAddress: string,
  metric: LeaderboardMetric = "netPnl",
): Promise<UserRankResponse | null> {
  // Simulate network delay
  await new Promise((resolve) =>
    setTimeout(resolve, 200 + Math.random() * 300),
  );

  // Sort entries by metric
  const sortedEntries = sortByMetric(ALL_MOCK_ENTRIES, metric);

  // Find user
  const userIndex = sortedEntries.findIndex(
    (entry) =>
      entry.walletAddress.toLowerCase() === walletAddress.toLowerCase(),
  );

  if (userIndex === -1) {
    return null;
  }

  return {
    success: true,
    walletAddress: sortedEntries[userIndex].walletAddress,
    rank: userIndex + 1,
    entry: sortedEntries[userIndex],
    metric,
  };
}

/**
 * Mock API: Simulate Error
 * For testing error handling
 */
export async function getMockError(): Promise<never> {
  await new Promise((resolve) => setTimeout(resolve, 500));
  throw new Error("Mock API Error: Failed to fetch leaderboard");
}

/**
 * Mock API: Simulate Empty Data
 * For testing empty state
 */
export async function getMockEmptyLeaderboard(
  metric: LeaderboardMetric = "netPnl",
): Promise<LeaderboardResponse> {
  await new Promise((resolve) => setTimeout(resolve, 300));

  return {
    success: true,
    data: [],
    pagination: {
      total: 0,
      limit: 50,
      offset: 0,
      hasMore: false,
    },
    metric,
  };
}
