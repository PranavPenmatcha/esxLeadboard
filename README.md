# ESX Leaderboard - Intern Project

Welcome! This is a standalone Next.js project for building the ESX Trading Competition Leaderboard.

## 🎯 Project Goal

Build a responsive leaderboard page that displays top traders ranked by their trading performance (Net P&L, Equity, or ROI).

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env.local` and add your access token:

```bash
cp .env.example .env.local
```

Edit `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:9091
NEXT_PUBLIC_LEADERBOARD_TOKEN=your-token-provided-by-esx
```

### 3. Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
esx-leaderboard-intern/
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout with Header/Footer
│   │   ├── page.tsx            # Main page (YOUR WORK HERE)
│   │   └── globals.css         # Global styles with ESX branding
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.tsx      # ✅ Pre-built header
│   │   │   └── Footer.tsx      # ✅ Pre-built footer
│   │   └── ui/                 # Add your components here
│   ├── lib/
│   │   ├── api.ts             # ✅ Pre-configured API client
│   │   └── utils.ts           # ✅ Helper functions
│   ├── services/
│   │   └── leaderboardService.ts  # ✅ API service layer
│   └── types/
│       └── leaderboard.ts     # ✅ TypeScript types
├── .env.example               # Environment template
├── package.json
└── README.md
```

## 📋 Your Task

Implement the leaderboard page in `src/app/page.tsx`. See [REQUIREMENTS.md](./REQUIREMENTS.md) for detailed specifications.

### What's Already Done ✅

- Project setup with Next.js 15
- Header and Footer components
- API client with authentication
- TypeScript types for all data
- Helper functions for formatting
- Global styles with ESX brand colors

### What You Need to Build 🔨

1. **Metric Selector** - Switch between Net P&L, Equity, ROI
2. **Leaderboard Table** - Display ranked traders
3. **Pagination** - Navigate through pages of results
4. **Loading States** - Show spinners during data fetch
5. **Error Handling** - Display errors gracefully
6. **Responsive Design** - Works on mobile and desktop

## 🛠 Available Tools

### API Service

```typescript
import { fetchLeaderboard, fetchUserRank } from '@/services/leaderboardService'

// Fetch leaderboard
const data = await fetchLeaderboard('netPnl', 50, 0)

// Fetch specific user rank
const userRank = await fetchUserRank('wallet123', 'netPnl')
```

### Utility Functions

```typescript
import { centsToUSD, formatPercentage, formatRelativeTime } from '@/lib/utils'

centsToUSD(123456)        // "$1,234.56"
formatPercentage(0.15)     // "15.00%"
formatRelativeTime(date)   // "2 hours ago"
```

### TypeScript Types

```typescript
import type { LeaderboardEntry, LeaderboardMetric } from '@/types/leaderboard'
```

## 🎨 Styling

The project uses Tailwind CSS with ESX brand colors:

```css
/* ESX Brand Gradient */
.text-gradient-primary    /* Gold gradient text */
.gradient-primary         /* Gold gradient background */

/* Dark Theme Colors */
bg-zinc-900              /* Dark background */
text-zinc-400            /* Muted text */
border-zinc-800          /* Borders */
```

## 📚 Documentation

- [REQUIREMENTS.md](./REQUIREMENTS.md) - Detailed feature requirements
- [API_DOCS.md](./API_DOCS.md) - API endpoint documentation

## 🐛 Debugging

### Check API Connection

1. Ensure backend is running on `http://localhost:9091`
2. Verify your token in `.env.local`
3. Open DevTools Console to see API requests
4. Check Network tab for failed requests

### Common Issues

**"Failed to fetch leaderboard"**
- Check if backend is running
- Verify token in `.env.local`
- Check console for error details

**Styling not working**
- Make sure Tailwind classes are correct
- Check `globals.css` is imported in `layout.tsx`

## 📦 Scripts

```bash
npm run dev         # Start development server
npm run build       # Build for production
npm run start       # Start production server
npm run lint        # Run ESLint
npm run type-check  # Run TypeScript compiler
```

## 🎯 Acceptance Criteria

Your implementation will be reviewed for:

1. ✅ Functionality - All features working correctly
2. ✅ Code Quality - Clean, readable TypeScript
3. ✅ UI/UX - Responsive and visually appealing
4. ✅ Error Handling - Graceful error states
5. ✅ Performance - Efficient rendering and data fetching

## 💡 Tips

- Start with basic functionality, then add enhancements
- Use `console.log` to debug API responses
- Test with different metrics to see data changes
- Check the browser console for errors
- Read the TODO comments in `page.tsx` for guidance

## 🤝 Need Help?

- Review the code in `services/leaderboardService.ts` for API examples
- Check `lib/utils.ts` for helper functions
- Look at `types/leaderboard.ts` for data structures
- Reach out to your mentor if stuck!

Good luck! 🚀
