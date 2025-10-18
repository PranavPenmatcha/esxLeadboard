"use client";

import { useEffect, useState } from "react";
import { toast } from 'sonner'
import { fetchLeaderboard } from '@/services/leaderboardService'
import type { LeaderboardEntry, LeaderboardMetric } from '@/types/leaderboard'
import { centsToUSD, formatPercentage, formatRelativeTime } from '@/lib/utils'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

/**
 * ESX Leaderboard Page
 *
 * TODO: Implement the following features:
 *
 * 1. STATE MANAGEMENT
 *    - Create state for leaderboard data (LeaderboardEntry[])
 *    - Create state for selected metric ('netPnl' | 'equity' | 'roi')
 *    - Create state for loading status
 *    - Create state for error messages
 *    - Create state for pagination (currentPage, totalPages)
 *
 * 2. DATA FETCHING
 *    - Use fetchLeaderboard() from services/leaderboardService
 *    - Fetch data on component mount
 *    - Fetch data when metric changes
 *    - Fetch data when page changes
 *    - Handle loading states
 *    - Handle error states
 *
 * 3. METRIC SELECTOR
 *    - Create buttons or tabs to switch between metrics:
 *      * Net P&L (netPnl)
 *      * Equity (equity)
 *      * ROI (roi)
 *    - Highlight the currently selected metric
 *    - Call fetchLeaderboard with new metric when changed
 *
 * 4. LEADERBOARD TABLE
 *    - Display table with columns:
 *      * Rank (#)
 *      * Wallet Address
 *      * Equity (use centsToUSD helper)
 *      * Net P&L (use centsToUSD helper, show green/red)
 *      * ROI (use formatPercentage helper, show green/red)
 *      * Open Positions
 *      * Last Updated (optional: use formatRelativeTime)
 *    - Make it responsive (consider mobile view)
 *    - Add hover effects on rows
 *    - Consider adding search/filter by wallet address
 *
 * 5. PAGINATION
 *    - Display current page and total pages
 *    - Add Previous/Next buttons
 *    - Add page number buttons (optional)
 *    - Disable buttons appropriately (first/last page)
 *    - Show items per page (default: 50)
 *
 * 6. LOADING & ERROR STATES
 *    - Show loading spinner while fetching data
 *    - Show error message if fetch fails
 *    - Add retry button on error
 *    - Show empty state if no data
 *    - Use toast notifications for user feedback:
 *      * toast.success('Leaderboard loaded')
 *      * toast.error('Failed to load data')
 *      * toast.info('Refreshing data...')
 *
 * 7. STYLING (OPTIONAL ENHANCEMENTS)
 *    - Use ESX brand gradient for highlights (text-gradient-primary)
 *    - Add animations/transitions
 *    - Make table sortable by clicking column headers
 *    - Add tooltips for abbreviated data
 *    - Highlight top 3 positions with different colors
 *
 * HELPFUL TIPS:
 * - All types are defined in types/leaderboard.ts
 * - API service is in services/leaderboardService.ts
 * - Utility functions are in lib/utils.ts
 * - Don't forget to uncomment the imports above!
 * - Test with different metrics to see data changes
 * - Use console.log to debug API responses
 */

export default function LeaderboardPage() {
  const [data, setData] = useState<LeaderboardEntry[]>([])
  const [metric, setMetric] = useState<LeaderboardMetric>('netPnl')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [totalTraders, setTotalTraders] = useState(0)
  const [totalEquity, setTotalEquity] = useState(0)
  const [topRoi, setTopRoi] = useState(0)
  const limit = 50

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true)
        setError(null)
        const offset = currentPage * limit
        const response = await fetchLeaderboard(metric, limit, offset)
        setData(response.data)
        setTotalPages(Math.ceil(response.pagination.total / limit))
        setTotalTraders(response.pagination.total)

        // Calculate KPIs from current data
        const equitySum = response.data.reduce((sum, entry) => sum + Number(entry.equityCents), 0)
        setTotalEquity(equitySum)
        const maxRoi = Math.max(...response.data.map(entry => entry.roiPct || 0))
        setTopRoi(maxRoi)

        toast.success('Leaderboard loaded successfully')
      } catch (err) {
        console.error('Failed to fetch leaderboard:', err)
        setError('Failed to load leaderboard. Please try again.')
        toast.error('Failed to load leaderboard. Please try again.')
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [metric, currentPage])

  useEffect(() => {
    setCurrentPage(0)
  }, [metric])

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Page Title */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gradient-primary mb-2">
          Trading Leaderboard
        </h1>
        <p className="text-zinc-400">Top traders ranked by performance</p>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-zinc-900 rounded-lg border border-zinc-800 p-6">
          <h3 className="text-sm font-medium text-zinc-400 mb-2">Total Traders</h3>
          <p className="text-2xl font-bold text-gradient-primary">{totalTraders.toLocaleString()}</p>
        </div>
        <div className="bg-zinc-900 rounded-lg border border-zinc-800 p-6">
          <h3 className="text-sm font-medium text-zinc-400 mb-2">Total Equity</h3>
          <p className="text-2xl font-bold text-gradient-primary">{centsToUSD(totalEquity)}</p>
        </div>
        <div className="bg-zinc-900 rounded-lg border border-zinc-800 p-6">
          <h3 className="text-sm font-medium text-zinc-400 mb-2">Top Performer ROI</h3>
          <p className="text-2xl font-bold text-gradient-primary">{formatPercentage(topRoi)}</p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-zinc-900 rounded-lg border border-zinc-800 p-6">
          <h3 className="text-lg font-semibold text-zinc-200 mb-4">Top 3 Traders</h3>
          <div className="space-y-3">
            {data.slice(0, 3).map((entry, index) => {
              const rank = index + 1
              const rankClass = rank === 1 ? 'text-yellow-500' : rank === 2 ? 'text-gray-400' : rank === 3 ? 'text-amber-600' : 'text-zinc-400'
              return (
                <div key={entry.walletAddress} className="flex justify-between items-center py-2 border-b border-zinc-800 last:border-b-0">
                  <div className="flex items-center gap-3">
                    <span className={`text-sm font-medium w-6 ${rankClass}`}>{rank}</span>
                    <span className="text-sm text-zinc-300">
                      {entry.name || entry.walletAddress.slice(0, 6) + '...' + entry.walletAddress.slice(-4)}
                    </span>
                  </div>
                  <span className={`text-sm font-medium ${
                    Number(entry.netPnlCents) >= 0 ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {Number(entry.netPnlCents) >= 0 ? '+' : ''}{centsToUSD(Number(entry.netPnlCents))}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
        <div className="bg-zinc-900 rounded-lg border border-zinc-800 p-6">
          <h3 className="text-lg font-semibold text-zinc-200 mb-4">Market Overview</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-zinc-400">Active Traders</span>
              <span className="text-zinc-200 font-semibold">{data.length}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-zinc-400">Average Equity</span>
              <span className="text-zinc-200 font-semibold">{data.length > 0 ? centsToUSD(totalEquity / data.length) : '$0.00'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-zinc-400">Total Open Positions</span>
              <span className="text-zinc-200 font-semibold">{data.reduce((sum, entry) => sum + entry.openPositionsCount, 0)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-zinc-900 rounded-lg border border-zinc-800 p-6 mb-6">
        <h3 className="text-lg font-semibold text-zinc-200 mb-4">Filters</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">Sort By</label>
            <div className="flex gap-2">
              <button
                onClick={() => setMetric('netPnl')}
                className={`px-3 py-2 rounded-lg font-medium transition-colors text-sm ${
                  metric === 'netPnl'
                    ? 'gradient-primary text-black'
                    : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                }`}
              >
                Net P&L
              </button>
              <button
                onClick={() => setMetric('equity')}
                className={`px-3 py-2 rounded-lg font-medium transition-colors text-sm ${
                  metric === 'equity'
                    ? 'gradient-primary text-black'
                    : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                }`}
              >
                Equity
              </button>
              <button
                onClick={() => setMetric('roi')}
                className={`px-3 py-2 rounded-lg font-medium transition-colors text-sm ${
                  metric === 'roi'
                    ? 'gradient-primary text-black'
                    : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                }`}
              >
                ROI
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">Timeframe</label>
            <select className="w-full px-3 py-2 bg-zinc-800 text-zinc-200 rounded-lg border border-zinc-700 focus:border-zinc-500 focus:outline-none">
              <option>All Time</option>
              <option>Last 24h</option>
              <option>Last 7d</option>
              <option>Last 30d</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">Strategy</label>
            <select className="w-full px-3 py-2 bg-zinc-800 text-zinc-200 rounded-lg border border-zinc-700 focus:border-zinc-500 focus:outline-none">
              <option>All Strategies</option>
              <option>Scalping</option>
              <option>Day Trading</option>
              <option>Swing Trading</option>
            </select>
          </div>
        </div>
      </div>

      {/* Leaderboard Table */}
      <div className="bg-zinc-900 rounded-lg border border-zinc-800 overflow-hidden">
        {loading ? (
          <div className="p-6 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
            <p className="text-zinc-400 mt-2">Loading leaderboard...</p>
          </div>
        ) : error ? (
          <div className="p-6 text-center">
            <p className="text-red-400 mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-zinc-800 text-zinc-400 rounded-lg hover:bg-zinc-700 transition-colors"
            >
              Retry
            </button>
          </div>
        ) : data.length === 0 ? (
          <div className="p-6 text-center">
            <p className="text-zinc-400">No data available</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-zinc-800">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">#</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">User</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">Wallet Address</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">Equity</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">Net P&L</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">ROI</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">Open Positions</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">Last Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {data.map((entry, index) => {
                  const rank = currentPage * limit + index + 1
                  const rankClass = rank === 1 ? 'text-yellow-500' : rank === 2 ? 'text-gray-400' : rank === 3 ? 'text-amber-600' : 'text-zinc-300'
                  return (
                    <tr key={entry.walletAddress} className="hover:bg-zinc-800/50 transition-colors">
                      <td className={`px-4 py-3 text-sm font-medium ${rankClass}`}>
                        {rank}
                      </td>
                      <td className="px-4 py-3 text-sm text-zinc-300">
                        {entry.name || 'Unknown'}
                      </td>
                      <td className="px-4 py-3 text-sm text-zinc-300 font-mono">
                        {entry.walletAddress}
                      </td>
                    <td className="px-4 py-3 text-sm text-zinc-300">
                      {centsToUSD(Number(entry.equityCents))}
                    </td>
                    <td className={`px-4 py-3 text-sm font-medium ${
                      Number(entry.netPnlCents) >= 0 ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {Number(entry.netPnlCents) >= 0 ? '+' : ''}{centsToUSD(Number(entry.netPnlCents))}
                    </td>
                    <td className={`px-4 py-3 text-sm font-medium ${
                      entry.roiPct && entry.roiPct >= 0 ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {entry.roiPct !== null ? formatPercentage(entry.roiPct) : 'N/A'}
                    </td>
                    <td className="px-4 py-3 text-sm text-zinc-300">
                      {entry.openPositionsCount}
                    </td>
                    <td className="px-4 py-3 text-sm text-zinc-400">
                      {formatRelativeTime(entry.updatedAt)}
                    </td>
                  </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {!loading && !error && data.length > 0 && (
        <div className="mt-6 flex justify-center items-center gap-4">
          <button
            onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
            disabled={currentPage === 0}
            className="px-4 py-2 bg-zinc-800 text-zinc-400 rounded-lg hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Previous
          </button>
          <span className="text-zinc-400">
            Page {currentPage + 1} of {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage(Math.min(totalPages - 1, currentPage + 1))}
            disabled={currentPage >= totalPages - 1}
            className="px-4 py-2 bg-zinc-800 text-zinc-400 rounded-lg hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
