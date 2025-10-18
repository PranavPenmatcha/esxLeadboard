/**
 * Raw Mock Data - Advanced Challenge
 *
 * This file provides raw paper trading data (accounts, positions, trades)
 * similar to what's stored in the database.
 *
 * CHALLENGE: Aggregate this raw data yourself to create custom leaderboard metrics!
 *
 * Use this if you want to:
 * - Create custom ranking metrics
 * - Calculate different statistics
 * - Build advanced aggregations
 * - Show off your data manipulation skills
 */

export interface RawPaperAccount {
  walletAddress: string;
  availableCents: number; // Cash available for trading
  reservedCents: number; // Cash reserved in open orders
  createdAt: string;
  updatedAt: string;
}

export interface RawPaperPosition {
  id: number;
  walletAddress: string;
  outcomeId: number; // Which outcome (e.g., "Lakers win")
  quantity: number; // Number of shares
  avgPriceCents: number; // Average purchase price in cents
  realizedPnlCents: number; // Realized profit/loss from closed trades
  createdAt: string;
  updatedAt: string;
}

export interface RawPaperTrade {
  id: number;
  walletAddress: string;
  outcomeId: number;
  side: "buy" | "sell";
  quantity: number;
  priceCents: number; // Execution price
  feeCents: number; // Trading fee paid
  pnlCents: number; // Profit/loss on this trade (for sells)
  timestamp: string;
}

export interface RawPriceTick {
  outcomeId: number;
  price: number; // Current market price in cents
  timestamp: string;
}

// Generate 50 mock wallets
const MOCK_WALLETS = Array.from({ length: 50 }, (_, i) => {
  const hex = (i + 1).toString(16).padStart(40, "0");
  return `0x${hex}`;
});

/**
 * Generate mock paper accounts
 */
export function generateRawAccounts(): RawPaperAccount[] {
  return MOCK_WALLETS.map((wallet, i) => {
    // Varied account sizes
    const totalCents = 500000 + Math.random() * 1500000; // $5k - $20k
    const reservedRatio = Math.random() * 0.3; // 0-30% reserved

    return {
      walletAddress: wallet,
      availableCents: Math.floor(totalCents * (1 - reservedRatio)),
      reservedCents: Math.floor(totalCents * reservedRatio),
      createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(
        Date.now() - Math.random() * 24 * 60 * 60 * 1000,
      ).toISOString(),
    };
  });
}

/**
 * Generate mock paper positions
 */
export function generateRawPositions(): RawPaperPosition[] {
  const positions: RawPaperPosition[] = [];
  let positionId = 1;

  MOCK_WALLETS.forEach((wallet, walletIndex) => {
    // Each wallet has 0-8 positions
    const numPositions = Math.floor(Math.random() * 9);

    for (let i = 0; i < numPositions; i++) {
      const outcomeId = 1000 + Math.floor(Math.random() * 100);
      const quantity = Math.floor(Math.random() * 200) + 10; // 10-210 shares
      const avgPriceCents = Math.floor(Math.random() * 9000) + 1000; // $0.10 - $1.00

      // Some positions have realized P&L from partial closes
      const realizedPnlCents =
        Math.random() > 0.5
          ? Math.floor((Math.random() - 0.5) * 50000) // -$250 to +$250
          : 0;

      positions.push({
        id: positionId++,
        walletAddress: wallet,
        outcomeId,
        quantity,
        avgPriceCents,
        realizedPnlCents,
        createdAt: new Date(
          Date.now() - Math.random() * 20 * 24 * 60 * 60 * 1000,
        ).toISOString(),
        updatedAt: new Date(
          Date.now() - Math.random() * 24 * 60 * 60 * 1000,
        ).toISOString(),
      });
    }
  });

  return positions;
}

/**
 * Generate mock price ticks (current market prices)
 */
export function generateRawPriceTicks(
  positions: RawPaperPosition[],
): RawPriceTick[] {
  // Get unique outcome IDs
  const uniqueOutcomes = [...new Set(positions.map((p) => p.outcomeId))];

  return uniqueOutcomes.map((outcomeId) => ({
    outcomeId,
    // Price fluctuates around 50 cents (5000)
    price: Math.floor(3000 + Math.random() * 4000), // $0.30 - $0.70
    timestamp: new Date(Date.now() - Math.random() * 60 * 1000).toISOString(),
  }));
}

/**
 * Generate mock trade history
 */
export function generateRawTrades(): RawPaperTrade[] {
  const trades: RawPaperTrade[] = [];
  let tradeId = 1;

  MOCK_WALLETS.forEach((wallet, walletIndex) => {
    // Each wallet has 5-30 trades
    const numTrades = Math.floor(Math.random() * 26) + 5;

    for (let i = 0; i < numTrades; i++) {
      const side: "buy" | "sell" = Math.random() > 0.5 ? "buy" : "sell";
      const quantity = Math.floor(Math.random() * 100) + 10;
      const priceCents = Math.floor(Math.random() * 8000) + 1000;
      const feeCents = Math.floor(quantity * priceCents * 0.005); // 0.5% fee

      // P&L only for sells
      const pnlCents =
        side === "sell"
          ? Math.floor((Math.random() - 0.4) * 30000) // Slight positive bias
          : 0;

      trades.push({
        id: tradeId++,
        walletAddress: wallet,
        outcomeId: 1000 + Math.floor(Math.random() * 100),
        side,
        quantity,
        priceCents,
        feeCents,
        pnlCents,
        timestamp: new Date(
          Date.now() - Math.random() * 25 * 24 * 60 * 60 * 1000,
        ).toISOString(),
      });
    }
  });

  return trades.sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
  );
}

// Generate all raw data once
export const RAW_ACCOUNTS = generateRawAccounts();
export const RAW_POSITIONS = generateRawPositions();
export const RAW_PRICE_TICKS = generateRawPriceTicks(RAW_POSITIONS);
export const RAW_TRADES = generateRawTrades();

/**
 * Helper Functions (Optional - you can use these or write your own!)
 */

/**
 * Calculate current equity for a wallet
 * Equity = available + reserved + unrealized P&L
 */
export function calculateEquity(walletAddress: string): number {
  // Get account balance
  const account = RAW_ACCOUNTS.find((a) => a.walletAddress === walletAddress);
  if (!account) return 0;

  const cashBalance = account.availableCents + account.reservedCents;

  // Get positions
  const positions = RAW_POSITIONS.filter(
    (p) => p.walletAddress === walletAddress,
  );

  // Calculate unrealized P&L
  const unrealizedPnl = positions.reduce((sum, position) => {
    // Find current market price
    const priceTick = RAW_PRICE_TICKS.find(
      (t) => t.outcomeId === position.outcomeId,
    );
    const currentPrice = priceTick?.price || position.avgPriceCents;

    // Unrealized P&L = (current_price - avg_price) * quantity
    const positionValue = currentPrice * position.quantity;
    const costBasis = position.avgPriceCents * position.quantity;
    return sum + (positionValue - costBasis);
  }, 0);

  return cashBalance + unrealizedPnl;
}

/**
 * Calculate net P&L for a wallet
 * Net P&L = equity - baseline capital ($10,000)
 */
export function calculateNetPnl(walletAddress: string): number {
  const BASELINE_CAPITAL = 1000000; // $10,000 in cents
  return calculateEquity(walletAddress) - BASELINE_CAPITAL;
}

/**
 * Calculate ROI for a wallet
 * ROI = (equity - baseline) / baseline
 */
export function calculateROI(walletAddress: string): number | null {
  const BASELINE_CAPITAL = 1000000;
  const equity = calculateEquity(walletAddress);
  return (equity - BASELINE_CAPITAL) / BASELINE_CAPITAL;
}

/**
 * Calculate total realized P&L for a wallet
 */
export function calculateRealizedPnl(walletAddress: string): number {
  // Sum realized P&L from positions
  const positionsPnl = RAW_POSITIONS.filter(
    (p) => p.walletAddress === walletAddress,
  ).reduce((sum, p) => sum + p.realizedPnlCents, 0);

  // Add P&L from closed trades
  const tradesPnl = RAW_TRADES.filter(
    (t) => t.walletAddress === walletAddress && t.side === "sell",
  ).reduce((sum, t) => sum + t.pnlCents, 0);

  return positionsPnl + tradesPnl;
}

/**
 * Count open positions for a wallet
 */
export function countOpenPositions(walletAddress: string): number {
  return RAW_POSITIONS.filter(
    (p) => p.walletAddress === walletAddress && p.quantity > 0,
  ).length;
}

/**
 * CHALLENGE: Build your own aggregation!
 *
 * Ideas for custom metrics:
 * - Win rate (% of profitable trades)
 * - Average trade size
 * - Total volume traded
 * - Most active trader (# of trades)
 * - Best performing outcome
 * - Sharpe ratio
 * - Max drawdown
 * - Position concentration (HHI index)
 *
 * Example:
 *
 * export function calculateWinRate(walletAddress: string): number {
 *   const trades = RAW_TRADES.filter(t => t.walletAddress === walletAddress && t.side === 'sell')
 *   const winningTrades = trades.filter(t => t.pnlCents > 0)
 *   return trades.length > 0 ? winningTrades.length / trades.length : 0
 * }
 */
