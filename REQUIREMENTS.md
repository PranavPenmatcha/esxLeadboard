# ESX Leaderboard - Feature Requirements

## Overview

Build a functional leaderboard page that displays ESX trading competition rankings. **Focus on functionality first** - the design is being reworked, so keep styling simple and clean. You can reference the current ESX site for basic layout ideas.

---

## API Contract

### Endpoint
```
GET /api/lb?metric={metric}&limit={limit}&offset={offset}&token={token}
```

### Request Parameters
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `metric` | `'netPnl' \| 'equity' \| 'roi'` | No | `'netPnl'` | Sorting metric |
| `limit` | `number` | No | `50` | Items per page (max 100) |
| `offset` | `number` | No | `0` | Pagination offset |
| `token` | `string` | Yes | - | Access token (from .env.local) |

### Response Schema
```typescript
type LeaderboardResponse = {
  success: boolean;
  data: LeaderboardEntry[];
  pagination: {
    total: number;        // Total rows for pagination UI
    limit: number;        // Items per page
    offset: number;       // Current offset
    hasMore: boolean;     // true if more pages exist
  };
  metric: 'netPnl' | 'equity' | 'roi';
};

type LeaderboardEntry = {
  walletAddress: string;       // Full wallet address
  equityCents: string;         // String number (BigInt safe)
  netPnlCents: string;         // String number (can be negative)
  roiPct: number | null;       // Percentage as decimal (0.1234 = 12.34%)
  realizedPnlCents: string;    // String number
  openPositionsCount: number;  // Integer >= 0
  updatedAt: string;           // ISO timestamp
};
```

### Error Response
```typescript
type ApiError = {
  error: string;                               // Error type
  message: string;                             // User-safe message
};
```

**Common Error Codes:**
- `401 Unauthorized` - Missing or invalid token
- `403 Forbidden` - Invalid token
- `400 Bad Request` - Invalid parameters
- `500 Server Error` - Internal server error

### Sorting & Ranking
- **Server-side sorting**: Data returned pre-sorted by selected metric (descending)
- **Tie-breaker**: If same metric value, sort by `equityCents` desc, then `walletAddress` asc
- **Ranking**: Client-side numbering: `offset + index + 1`

---

## Metric Definitions

### 1. Net P&L (`netPnl`)
**Definition**: Total profit/loss for the competition period (lifetime)
- Formula: `(current equity) - (starting capital of $10,000)`
- Can be negative
- Measured in cents

### 2. Equity (`equity`)
**Definition**: Current account value
- Formula: `cash + unrealized P&L from open positions`
- Always positive (can't go below 0)
- Measured in cents

### 3. ROI (`roi`)
**Definition**: Return on Investment as percentage
- Formula: `((equity - baseline) / baseline)`
- Baseline: $10,000 (1,000,000 cents)
- Can be `null` if calculation fails
- Stored as decimal (0.1234 = 12.34%)

---

## Core Features (Required)

### 1. Metric Selector

**Requirements**:
- [ ] Three buttons/tabs for: Net P&L, Equity, ROI
- [ ] Visually highlight selected metric
- [ ] Cancel in-flight requests when switching metrics (use AbortController)
- [ ] Reset to page 1 when metric changes
- [ ] Maintain selection during pagination

**State Machine**:
```
idle → (select metric) → loading → success | error
```

---

### 2. Leaderboard Table

**Required Columns**:

| Column | Source | Format | Rules |
|--------|--------|--------|-------|
| **Rank** | `offset + index + 1` | `#1`, `#2` | Auto-numbered |
| **Wallet** | `walletAddress` | Truncated | `0x1234...ABCD` with copy button |
| **Equity** | `equityCents` | `centsToUSD()` | Always display |
| **Net P&L** | `netPnlCents` | `centsToUSD()` | Green if ≥ 0, Red if < 0 |
| **ROI** | `roiPct` | `formatPercentage()` | Green if ≥ 0, Red if < 0, `—` if null |
| **Positions** | `openPositionsCount` | Integer | Count of open trades |

**Formatting Rules**:
- **Wallet truncation**: Show first 6 and last 4 chars: `0x1234...ABCD`
- **Copy to clipboard**: Click wallet to copy full address
- **ROI null handling**: Display `—` with neutral color
- **Color contrast**: Ensure green/red meet WCAG AA standards
- **Aria labels**: Add sign for screen readers (`aria-label="+$1,234.56"`)

**Requirements**:
- [ ] All columns display correct data
- [ ] Numbers formatted with helper functions
- [ ] Colors applied correctly (green/red/neutral)
- [ ] Wallet addresses truncated with copy functionality
- [ ] Handle `roiPct === null` gracefully
- [ ] Semantic HTML table (`<table>`, `<thead>`, `<tbody>`)
- [ ] Responsive (doesn't break on mobile)

---

### 3. Pagination

**Requirements**:
- [ ] Show "Previous" and "Next" buttons
- [ ] Display current page and total pages
- [ ] Disable "Previous" on first page (`offset === 0`)
- [ ] Disable "Next" on last page (`!pagination.hasMore`)
- [ ] Cancel in-flight requests when changing pages (use AbortController)

**Calculation**:
```typescript
const currentPage = Math.floor(offset / limit) + 1;
const totalPages = Math.ceil(pagination.total / limit);
const canGoPrev = offset > 0;
const canGoNext = pagination.hasMore;
```

**Navigation**:
```typescript
// Next page
setOffset(offset + limit);

// Previous page
setOffset(Math.max(0, offset - limit));
```

---

### 4. Loading States

**Requirements**:
- [ ] Show loading indicator during fetch
- [ ] Use `AbortController` to cancel in-flight requests
- [ ] Minimum display time: 200ms (prevents flicker)
- [ ] Disable metric selector and pagination during load
- [ ] Show skeleton UI or spinner

**Implementation**:
```typescript
const abortControllerRef = useRef<AbortController | null>(null);

// Cancel previous request
abortControllerRef.current?.abort();
abortControllerRef.current = new AbortController();

// Pass signal to axios
await apiClient.get('/api/lb', {
  signal: abortControllerRef.current.signal
});
```

---

### 5. Error Handling & Toast Notifications

**Requirements**:
- [ ] Distinguish between empty data (0 traders) and fetch error
- [ ] Use `toast.error()` for error notifications
- [ ] Use `toast.success()` for successful loads (optional)
- [ ] Log full error details to console
- [ ] Provide "Retry" button that re-uses last request params
- [ ] Clear error state on successful retry

**Error States**:
```typescript
// Empty data (not an error)
if (response.data.length === 0) {
  return <EmptyState message="No traders found" />;
}

// Fetch error - use toast
if (error) {
  toast.error('Failed to load leaderboard. Please try again.');
  return <ErrorState message="Failed to load" onRetry={retryFetch} />;
}

// Success - optional toast
toast.success('Leaderboard loaded successfully');
```

**Toast Examples**:
```typescript
import { toast } from 'sonner';

// Success
toast.success('Leaderboard loaded successfully');

// Error
toast.error('Failed to load leaderboard. Please try again.');

// Info
toast.info('Refreshing data...');

// Loading (auto-dismiss)
const toastId = toast.loading('Loading leaderboard...');
// Later...
toast.dismiss(toastId);
```

**User Messages**:
- `401/403`: "Invalid access token. Please contact support."
- `500`: "Server error. Please try again later."
- Network error: "Connection failed. Check your internet."
- Default: "Failed to load leaderboard. Please retry."

---

## Optional Features (If Time Permits)

### Search by Wallet Prefix
- [ ] Input field with 250ms debounce
- [ ] Case-insensitive prefix match
- [ ] Clear button to reset
- [ ] Use `prefix` query parameter

### Auto-Refresh
- [ ] Refresh every 60 seconds
- [ ] Show "Updated at HH:MM:SS"
- [ ] Pause on user interaction
- [ ] Maintain current metric and page

### Enhanced UX
- [ ] Highlight top 3 with different colors
- [ ] Smooth transitions between states
- [ ] Keyboard shortcuts for pagination
- [ ] Toast notifications for all state changes

---

## Technical Requirements

### State Management
```typescript
const [data, setData] = useState<LeaderboardEntry[]>([]);
const [metric, setMetric] = useState<LeaderboardMetric>('netPnl');
const [offset, setOffset] = useState(0);
const [pagination, setPagination] = useState<PaginationInfo | null>(null);
const [loading, setLoading] = useState(true);
const [error, setError] = useState<string | null>(null);
```

### Request Cancellation
```typescript
const abortControllerRef = useRef<AbortController | null>(null);

useEffect(() => {
  abortControllerRef.current?.abort();
  abortControllerRef.current = new AbortController();

  fetchLeaderboard(metric, 50, offset, abortControllerRef.current.signal)
    .then(response => {
      setData(response.data);
      toast.success('Leaderboard loaded');
    })
    .catch(error => {
      if (error.name !== 'AbortError') {
        toast.error('Failed to load leaderboard');
      }
    });

  return () => abortControllerRef.current?.abort();
}, [metric, offset]);
```

### TypeScript
- [ ] Use types from `types/leaderboard.ts`
- [ ] No `any` types allowed
- [ ] Proper error typing with `unknown`

### Accessibility
- [ ] Semantic table markup
- [ ] `aria-live="polite"` for loading status
- [ ] Keyboard navigation for tabs and pagination
- [ ] Focus management after page change
- [ ] Color not sole indicator (icons + text)

### Performance
- [ ] First render < 200ms after API response
- [ ] Page switch < 150ms (client-side)
- [ ] No unnecessary re-renders
- [ ] Proper React keys on table rows

---

## API Call Example (Current Frontend Pattern)

See how the current ESX frontend makes API calls:

```typescript
// Pattern from esx-web/src/services/paperApi.ts
export const getPaperSummary = async (walletAddress: string) => {
  try {
    const response = await api.get<PaperSummaryResponse>(
      `/paper/${walletAddress}/summary`
    );
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error('API error:', error.response?.data);
      throw new Error(error.response?.data?.message || 'Failed to fetch');
    }
    throw error;
  }
};

// Usage in component with AbortController
useEffect(() => {
  const abortController = new AbortController();

  async function load() {
    try {
      setLoading(true);
      const data = await getPaperSummary(wallet);
      setData(data);
      toast.success('Data loaded');
    } catch (err) {
      if (err.name !== 'AbortError') {
        toast.error('Failed to load data');
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }

  load();
  return () => abortController.abort();
}, [wallet]);
```

**Apply this pattern** to your leaderboard service!

---

## Definition of Done

Before submitting, verify:

### Functionality
- [ ] All three metrics work correctly
- [ ] Pagination navigates forward and backward
- [ ] Sorting verified (server returns pre-sorted data)
- [ ] Handles `roiPct = null` gracefully
- [ ] Handles empty datasets (shows "No data")
- [ ] Handles errors (shows toast + retry)

### Data Display
- [ ] Currency formatted as USD ($1,234.56)
- [ ] Percentages formatted (15.00%)
- [ ] Positive/negative colors correct
- [ ] Wallet addresses truncated properly
- [ ] Copy to clipboard works

### Request Management
- [ ] Aborts in-flight requests on metric/page change
- [ ] No duplicate concurrent requests
- [ ] Proper cleanup in useEffect

### Toast Notifications
- [ ] Success toasts on successful load (optional)
- [ ] Error toasts on failures
- [ ] Toasts appear in bottom-right
- [ ] Toasts auto-dismiss

### Accessibility
- [ ] Keyboard navigation works
- [ ] `aria-live` for loading status
- [ ] Table semantics correct
- [ ] Focus order logical

### Code Quality
- [ ] TypeScript compiles: `npm run type-check`
- [ ] ESLint passes: `npm run lint`
- [ ] **Prettier formatted: `npm run prettier`**
- [ ] No console errors in browser
- [ ] Meaningful variable names
- [ ] Comments for complex logic

### Testing
- [ ] Works in Chrome, Firefox, Safari
- [ ] Responsive on mobile (320px width)
- [ ] Tested first page, middle page, last page
- [ ] Tested metric switching
- [ ] Tested error retry

---

## Code Formatting (Required)

Before submitting:
```bash
npm run prettier      # Format all code
npm run type-check    # Verify TypeScript
npm run lint          # Check ESLint
npm run build         # Ensure it builds
```

---

## Styling Guidelines

**Keep it simple!** The design is being reworked. Focus on:
- Basic dark theme (already configured)
- Readable text with proper spacing
- Don't spend hours on perfect styling

You can reference the current ESX website for layout ideas.

### Quick Styling Tips
```css
/* Use these existing classes */
.text-gradient-primary    /* ESX gold gradient */
bg-zinc-900               /* Dark background */
bg-zinc-800               /* Card background */
text-zinc-400             /* Muted text */
text-white                /* Primary text */
text-green-500            /* Positive values */
text-red-500              /* Negative values */
border-zinc-800           /* Borders */
```

---

## Quick Start

1. Install dependencies: `npm install`
2. Copy env: `cp .env.example .env.local`
3. Add your token to `.env.local`
4. Start dev server: `npm run dev`
5. Implement in this order:
   - State setup
   - Data fetching with AbortController
   - Metric selector
   - Table rendering
   - Pagination
   - Loading/error states with toast
6. Test and format before submitting

---

## Need Help?

**Check these files:**
- `services/leaderboardService.ts` - API calls
- `lib/utils.ts` - Formatting helpers
- `types/leaderboard.ts` - TypeScript types
- `API_DOCS.md` - Complete API reference

**Common Issues:**
- Token error? Check `.env.local` has correct token
- Data not showing? Console.log the API response
- TypeScript errors? Verify you're using correct types
- Toast not showing? Import `{ toast }` from 'sonner'

Focus on getting it **working correctly** first, then polish styling if you have time. Good luck! 🚀
