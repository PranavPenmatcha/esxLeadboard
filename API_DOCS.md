# ESX Leaderboard API Documentation

## Development Mode

By default, this project uses **mock data** for development. No backend connection is required.

To toggle between mock and real API:

```env
# .env.local
NEXT_PUBLIC_USE_MOCK_DATA=true   # Use mock data (default)
NEXT_PUBLIC_USE_MOCK_DATA=false  # Use production API
```

---

## Base URL

### Mock Mode (Default)
No API calls are made. Data is served from `lib/mockData.ts`.

### Production API
When `NEXT_PUBLIC_USE_MOCK_DATA=false`:

```env
NEXT_PUBLIC_API_URL=your-api-url-here
NEXT_PUBLIC_LEADERBOARD_TOKEN=your-token-here
```

**Note**: Production API URL and access token will be provided by the ESX team when you're ready to test with real data.

---

## Authentication

### Mock Mode
No authentication required. Mock data is served locally.

### Production API
Token-based authentication is required. The token will be provided to you by the ESX team.

**How to authenticate:**

1. **Query Parameter** (recommended):
```
GET /api/lb?token=YOUR_TOKEN_HERE&metric=netPnl
```

2. **Authorization Header**:
```http
Authorization: Bearer YOUR_TOKEN_HERE
```

3. **Custom Header**:
```http
X-Leaderboard-Token: YOUR_TOKEN_HERE
```

The API client in `lib/api.ts` automatically adds the token from your `.env.local` file.

---

## Endpoints

### 1. Get Leaderboard

**Endpoint**: `GET /api/lb`

**Description**: Fetch paginated leaderboard data sorted by a specific metric.

**Query Parameters**:

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `metric` | `'netPnl' \| 'equity' \| 'roi'` | No | `'netPnl'` | Sorting metric |
| `limit` | `number` | No | `50` | Items per page (max 100) |
| `offset` | `number` | No | `0` | Pagination offset |
| `token` | `string` | Yes* | - | Access token (*required for production API only) |

**Example Request**:
```typescript
import { fetchLeaderboard } from '@/services/leaderboardService'

const response = await fetchLeaderboard('netPnl', 50, 0)
```

**Response**:
```typescript
{
  success: true,
  data: [
    {
      walletAddress: "0x0000000000000000000000000000000000000001",
      equityCents: "4876543",      // $48,765.43
      netPnlCents: "3876543",       // $38,765.43
      roiPct: 3.876543,             // 387.65% ROI
      realizedPnlCents: "1234567",  // $12,345.67
      openPositionsCount: 12,
      updatedAt: "2025-10-04T12:34:56.789Z"
    }
    // ... more entries
  ],
  pagination: {
    total: 100,
    limit: 50,
    offset: 0,
    hasMore: true
  },
  metric: "netPnl"
}
```

---

### 2. Get User Rank

**Endpoint**: `GET /api/lb/user/:walletAddress`

**Description**: Get a specific user's rank and stats.

**Path Parameters**:

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `walletAddress` | `string` | Yes | Ethereum wallet address |

**Query Parameters**:

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `metric` | `'netPnl' \| 'equity' \| 'roi'` | No | `'netPnl'` | Sorting metric |
| `token` | `string` | Yes* | - | Access token (*required for production API only) |

**Example Request**:
```typescript
import { fetchUserRank } from '@/services/leaderboardService'

const response = await fetchUserRank(
  '0x0000000000000000000000000000000000000001',
  'netPnl'
)
```

**Response**:
```typescript
{
  success: true,
  walletAddress: "0x0000000000000000000000000000000000000001",
  rank: 1,
  entry: {
    walletAddress: "0x0000000000000000000000000000000000000001",
    equityCents: "4876543",
    netPnlCents: "3876543",
    roiPct: 3.876543,
    realizedPnlCents: "1234567",
    openPositionsCount: 12,
    updatedAt: "2025-10-04T12:34:56.789Z"
  },
  metric: "netPnl"
}
```

**Error Response (User Not Found)**:
```typescript
{
  error: "NOT_FOUND",
  message: "User not found on leaderboard"
}
```

---

## Data Types

### LeaderboardEntry

```typescript
type LeaderboardEntry = {
  walletAddress: string       // Full Ethereum address
  equityCents: string         // Current equity in cents (BigInt safe)
  netPnlCents: string         // Net P&L in cents (can be negative)
  roiPct: number | null       // ROI as decimal (0.1234 = 12.34%)
  realizedPnlCents: string    // Realized P&L in cents
  openPositionsCount: number  // Number of open positions
  updatedAt: string           // ISO 8601 timestamp
}
```

### LeaderboardResponse

```typescript
type LeaderboardResponse = {
  success: boolean
  data: LeaderboardEntry[]
  pagination: {
    total: number       // Total entries for pagination UI
    limit: number       // Items per page
    offset: number      // Current offset
    hasMore: boolean    // true if more pages exist
  }
  metric: 'netPnl' | 'equity' | 'roi'
}
```

### UserRankResponse

```typescript
type UserRankResponse = {
  success: boolean
  walletAddress: string
  rank: number              // User's position (1-indexed)
  entry: LeaderboardEntry   // User's leaderboard entry
  metric: 'netPnl' | 'equity' | 'roi'
}
```

---

## Metrics Explained

### 1. Net P&L (`netPnl`)
**Total profit or loss for the competition**

- Formula: `(current equity) - (baseline capital of $10,000)`
- Can be negative
- Measured in cents

Example:
- Current equity: $15,234.56 = 1,523,456 cents
- Baseline: $10,000 = 1,000,000 cents
- Net P&L: **$5,234.56** = 523,456 cents

---

### 2. Equity (`equity`)
**Current total account value**

- Formula: `cash balance + unrealized P&L from open positions`
- Always positive (cannot go below 0)
- Measured in cents

Example:
- Cash: $8,000
- Unrealized P&L from positions: +$2,500
- Equity: **$10,500** = 1,050,000 cents

---

### 3. ROI (`roi`)
**Return on Investment as percentage**

- Formula: `((equity - baseline) / baseline)`
- Baseline: $10,000 (1,000,000 cents)
- Can be `null` if calculation fails
- Stored as decimal (0.1234 = 12.34%)

Example:
- Current equity: $15,000
- Baseline: $10,000
- ROI: **50.00%** = 0.5

**Handling `null` ROI:**
```typescript
const displayROI = entry.roiPct !== null
  ? formatPercentage(entry.roiPct)
  : '—'
```

---

## Data Formatting Helpers

Use the provided helper functions in `lib/utils.ts`:

### Currency Formatting

```typescript
import { centsToUSD } from '@/lib/utils'

// Convert cents to USD string
centsToUSD('1234567')  // "$12,345.67"
centsToUSD('-50000')   // "-$500.00"
```

### Percentage Formatting

```typescript
import { formatPercentage } from '@/lib/utils'

// Convert decimal to percentage
formatPercentage(0.1234)   // "12.34%"
formatPercentage(-0.05)    // "-5.00%"
formatPercentage(null)     // "—"
```

### Relative Time

```typescript
import { formatRelativeTime } from '@/lib/utils'

formatRelativeTime('2025-10-04T12:00:00Z')  // "2 hours ago"
```

### Wallet Address Truncation

```typescript
function truncateAddress(address: string): string {
  return `${address.slice(0, 6)}...${address.slice(-4)}`
}

truncateAddress('0x1234567890abcdef1234567890abcdef12345678')
// "0x1234...5678"
```

---

## Sorting & Ranking

### Server-Side Sorting
Data is returned **pre-sorted** by the selected metric in descending order.

### Tie-Breakers
If two entries have the same metric value:
1. Sort by `equityCents` (descending)
2. If still tied, sort by `walletAddress` (ascending)

### Client-Side Ranking
Calculate rank as: `offset + index + 1`

```typescript
const rank = pagination.offset + index + 1
```

Example:
- Page 1 (offset=0): Ranks 1-50
- Page 2 (offset=50): Ranks 51-100

---

## Error Handling

### Error Response Format

```typescript
type ApiError = {
  error: string        // Error code
  message: string      // User-friendly message
}
```

### Common Error Codes

| Status | Error | Message |
|--------|-------|---------|
| `401` | `UNAUTHORIZED` | Missing access token |
| `403` | `FORBIDDEN` | Invalid access token |
| `400` | `BAD_REQUEST` | Invalid parameters |
| `404` | `NOT_FOUND` | User not found |
| `500` | `SERVER_ERROR` | Internal server error |

### Handling Errors

```typescript
import { toast } from 'sonner'

try {
  const data = await fetchLeaderboard('netPnl')
  toast.success('Leaderboard loaded')
} catch (error) {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status

    if (status === 401 || status === 403) {
      toast.error('Invalid access token. Please contact support.')
    } else if (status === 500) {
      toast.error('Server error. Please try again later.')
    } else {
      toast.error('Failed to load leaderboard. Please retry.')
    }
  }
}
```

---

## Request Cancellation

All API functions support `AbortSignal` for request cancellation. This prevents race conditions when switching metrics or pages quickly.

### Using AbortController

```typescript
import { useEffect, useRef } from 'react'
import { fetchLeaderboard } from '@/services/leaderboardService'

function LeaderboardPage() {
  const abortControllerRef = useRef<AbortController | null>(null)

  useEffect(() => {
    // Cancel previous request
    abortControllerRef.current?.abort()
    abortControllerRef.current = new AbortController()

    // Make new request
    fetchLeaderboard('netPnl', 50, 0, abortControllerRef.current.signal)
      .then(data => setData(data))
      .catch(error => {
        // Don't show errors for aborted requests
        if (error.name !== 'AbortError') {
          toast.error('Failed to load leaderboard')
        }
      })

    // Cleanup on unmount
    return () => abortControllerRef.current?.abort()
  }, [metric, offset])
}
```

---

## Pagination

### Calculating Page Numbers

```typescript
const currentPage = Math.floor(offset / limit) + 1
const totalPages = Math.ceil(pagination.total / limit)
```

### Navigation Logic

```typescript
// Next page
const goNext = () => {
  if (pagination.hasMore) {
    setOffset(offset + limit)
  }
}

// Previous page
const goPrev = () => {
  if (offset > 0) {
    setOffset(Math.max(0, offset - limit))
  }
}
```

### Disable Buttons

```typescript
const canGoPrev = offset > 0
const canGoNext = pagination.hasMore
```

---

## Mock Data

### Using Mock Data

Mock data is enabled by default for development. No API calls are made.

**Enable mock mode**:
```env
NEXT_PUBLIC_USE_MOCK_DATA=true
```

**Mock data features**:
- 100 realistic trader entries
- Varied performance data
- Some `null` ROI values for edge case testing
- Network delay simulation (200-500ms)
- Proper sorting and pagination

### Advanced Challenge: Raw Mock Data

For advanced users, `lib/rawMockData.ts` provides raw database-level data:

- **RAW_ACCOUNTS**: Paper account balances (available + reserved cash)
- **RAW_POSITIONS**: Open positions with quantity and avg price
- **RAW_PRICE_TICKS**: Current market prices for each outcome
- **RAW_TRADES**: Complete trade history (buys and sells)

**Build your own metrics**:
```typescript
import {
  RAW_ACCOUNTS,
  RAW_POSITIONS,
  RAW_TRADES,
  calculateEquity,
  calculateNetPnl
} from '@/lib/rawMockData'

// Example: Calculate win rate
function calculateWinRate(walletAddress: string): number {
  const trades = RAW_TRADES.filter(
    t => t.walletAddress === walletAddress && t.side === 'sell'
  )
  const winningTrades = trades.filter(t => t.pnlCents > 0)
  return trades.length > 0 ? winningTrades.length / trades.length : 0
}

// Example: Total volume traded
function calculateVolume(walletAddress: string): number {
  return RAW_TRADES
    .filter(t => t.walletAddress === walletAddress)
    .reduce((sum, t) => sum + t.quantity * t.priceCents, 0)
}
```

**Custom metric ideas**:
- Win rate (% of profitable trades)
- Average trade size
- Total volume traded
- Most active trader (# of trades)
- Sharpe ratio
- Max drawdown
- Position concentration (HHI index)

**See `lib/rawMockData.ts` for helper functions and examples!**

---

## Example Implementation

Here's a complete example of fetching and displaying leaderboard data:

```typescript
'use client'

import { useEffect, useState, useRef } from 'react'
import { fetchLeaderboard } from '@/services/leaderboardService'
import { centsToUSD, formatPercentage } from '@/lib/utils'
import { toast } from 'sonner'
import type { LeaderboardEntry, LeaderboardMetric } from '@/types/leaderboard'

export default function LeaderboardPage() {
  const [data, setData] = useState<LeaderboardEntry[]>([])
  const [metric, setMetric] = useState<LeaderboardMetric>('netPnl')
  const [offset, setOffset] = useState(0)
  const [loading, setLoading] = useState(true)
  const abortControllerRef = useRef<AbortController | null>(null)

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true)

        // Cancel previous request
        abortControllerRef.current?.abort()
        abortControllerRef.current = new AbortController()

        const response = await fetchLeaderboard(
          metric,
          50,
          offset,
          abortControllerRef.current.signal
        )

        setData(response.data)
        toast.success('Leaderboard loaded')
      } catch (error) {
        if (error.name !== 'AbortError') {
          toast.error('Failed to load leaderboard')
        }
      } finally {
        setLoading(false)
      }
    }

    loadData()
    return () => abortControllerRef.current?.abort()
  }, [metric, offset])

  return (
    <div>
      {/* Metric selector */}
      <div className="flex gap-2">
        {(['netPnl', 'equity', 'roi'] as const).map(m => (
          <button
            key={m}
            onClick={() => {
              setMetric(m)
              setOffset(0) // Reset to page 1
            }}
            className={metric === m ? 'active' : ''}
          >
            {m}
          </button>
        ))}
      </div>

      {/* Table */}
      <table>
        <thead>
          <tr>
            <th>Rank</th>
            <th>Wallet</th>
            <th>Equity</th>
            <th>Net P&L</th>
            <th>ROI</th>
          </tr>
        </thead>
        <tbody>
          {data.map((entry, index) => (
            <tr key={entry.walletAddress}>
              <td>#{offset + index + 1}</td>
              <td>{entry.walletAddress.slice(0, 6)}...{entry.walletAddress.slice(-4)}</td>
              <td>{centsToUSD(entry.equityCents)}</td>
              <td className={Number(entry.netPnlCents) >= 0 ? 'text-green-500' : 'text-red-500'}>
                {centsToUSD(entry.netPnlCents)}
              </td>
              <td className={entry.roiPct && entry.roiPct >= 0 ? 'text-green-500' : 'text-red-500'}>
                {formatPercentage(entry.roiPct)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Pagination */}
      <div className="flex gap-2">
        <button onClick={() => setOffset(Math.max(0, offset - 50))} disabled={offset === 0}>
          Previous
        </button>
        <button onClick={() => setOffset(offset + 50)}>
          Next
        </button>
      </div>
    </div>
  )
}
```

---

## Tips & Best Practices

1. **Always use AbortController** to prevent race conditions
2. **Reset to page 1** when changing metrics (`setOffset(0)`)
3. **Handle `roiPct === null`** gracefully with `—` display
4. **Use toast notifications** for user feedback (success/error)
5. **Format all numbers** using helper functions
6. **Add loading states** to disable buttons during fetch
7. **Test with mock data first** before switching to production API
8. **Color-code positive/negative** values (green/red)
9. **Truncate wallet addresses** for readability
10. **Add copy-to-clipboard** functionality for wallet addresses

---

## Need Help?

- Check `REQUIREMENTS.md` for full feature requirements
- Check `lib/mockData.ts` for pre-aggregated mock data
- Check `lib/rawMockData.ts` for raw database mock data and custom metric examples
- If you encounter issues with the production API, contact the ESX team
