import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import Cookies from 'js-cookie'
import Navbar from '../components/Navbar'

const BASE_URL = 'https://v9fes04dwf.execute-api.eu-north-1.amazonaws.com/api/referrals'
const PAGE_SIZE = 10

function formatDate(iso) {
  if (!iso) return ''
  return iso.replace(/-/g, '/')
}

function formatProfit(val) {
  const n = typeof val === 'number' ? val : Number(val)
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)
}

export default function DashboardPage() {
  const navigate = useNavigate()

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('desc')
  const [referrals, setReferrals] = useState([])
  const [page, setPage] = useState(1)

  const [copiedLink, setCopiedLink] = useState(false)
  const [copiedCode, setCopiedCode] = useState(false)

  const fetchData = useCallback(async (searchVal, sortVal) => {
    const token = Cookies.get('jwt_token')
    const params = new URLSearchParams()
    if (searchVal) params.set('search', searchVal)
    if (sortVal) params.set('sort', sortVal)
    const url = `${BASE_URL}${params.toString() ? '?' + params.toString() : ''}`

    try {
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const json = await res.json()
      if (!res.ok) {
        setError(`${json?.message || 'Failed to load referrals'} (${res.status})`)
        return
      }

      // Support both nested data.* and flat response shapes
      const payload = json?.data ?? json
      setData(payload)
      const rows = payload?.referrals ?? []
      setReferrals(Array.isArray(rows) ? rows : [])
      setPage(1)
      setError('')
    } catch (err) {
      setError('Network error: ' + err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  // Initial load
  useEffect(() => {
    fetchData('', 'desc')
  }, [fetchData])

  // On search change (debounced)
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchData(search, sort)
    }, 400)
    return () => clearTimeout(timer)
  }, [search, sort, fetchData])

  function handleSortChange(e) {
    setSort(e.target.value)
  }

  // Pagination
  const totalPages = Math.ceil(referrals.length / PAGE_SIZE) || 1
  const from = referrals.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1
  const to = Math.min(page * PAGE_SIZE, referrals.length)
  const visibleRows = referrals.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  function copyText(text, setter) {
    navigator.clipboard.writeText(text).then(() => {
      setter(true)
      setTimeout(() => setter(false), 1800)
    })
  }

  const metrics = data?.metrics ?? []
  const service = data?.serviceSummary ?? {}
  const referral = data?.referral ?? {}

  return (
    <>
      <Navbar />
      <main className="page-wrapper">
        <div className="dashboard-header">
          <h1>Referral Dashboard</h1>
          <p>Track your referrals, earnings, and partner activity in one place.</p>
        </div>

        {loading && <div className="loading-state">Loading dashboard…</div>}
        {error && <div className="error-alert" role="alert">{error}</div>}

        {!loading && !error && (
          <>
            {/* Overview */}
            <section role="region" aria-label="Overview metrics">
              <h2 className="section-title">Overview</h2>
              <div className="metrics-grid">
                {metrics.map(m => (
                  <div className="metric-card" key={m.id}>
                    <div className="metric-label">{m.label}</div>
                    <div className="metric-value">{m.value}</div>
                  </div>
                ))}
              </div>
            </section>

            {/* Service Summary */}
            <section className="card" aria-label="Service summary">
              <h2 className="section-title">Service summary</h2>
              <table className="service-table">
                <thead>
                  <tr>
                    <th>Service</th>
                    <th>Your Referrals</th>
                    <th>Active Referrals</th>
                    <th>Total Ref. Earnings</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>{service.service ?? '—'}</td>
                    <td>{service.yourReferrals ?? '—'}</td>
                    <td>{service.activeReferrals ?? '—'}</td>
                    <td>{service.totalRefEarnings ?? '—'}</td>
                  </tr>
                </tbody>
              </table>
            </section>

            {/* Share Referral */}
            <section className="share-panel" aria-label="Share referral">
              <h2 className="share-title">Refer friends and earn more</h2>
              <div className="share-field">
                <div className="share-label">Your Referral Link</div>
                <div className="share-input-row">
                  <input
                    className="share-input"
                    readOnly
                    value={referral.link ?? ''}
                    aria-label="Your referral link"
                  />
                  <button
                    className={`btn-copy${copiedLink ? ' copied' : ''}`}
                    onClick={() => copyText(referral.link ?? '', setCopiedLink)}
                  >
                    {copiedLink ? 'Copied!' : 'Copy'}
                  </button>
                </div>
              </div>
              <div className="share-field">
                <div className="share-label">Your Referral Code</div>
                <div className="share-input-row">
                  <input
                    className="share-input"
                    readOnly
                    value={referral.code ?? ''}
                    aria-label="Your referral code"
                  />
                  <button
                    className={`btn-copy${copiedCode ? ' copied' : ''}`}
                    onClick={() => copyText(referral.code ?? '', setCopiedCode)}
                  >
                    {copiedCode ? 'Copied!' : 'Copy'}
                  </button>
                </div>
              </div>
            </section>

            {/* Referrals Table */}
            <section className="card">
              <h2 className="section-title">All referrals</h2>
              <div className="table-controls">
                <input
                  className="search-input"
                  type="text"
                  placeholder="Name or service…"
                  value={search}
                  onChange={e => { setSearch(e.target.value) }}
                  aria-label="Search referrals"
                />
                <label className="sort-label">
                  Sort by date
                  <select
                    className="sort-select"
                    value={sort}
                    onChange={handleSortChange}
                  >
                    <option value="desc">Newest first</option>
                    <option value="asc">Oldest first</option>
                  </select>
                </label>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table className="referrals-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Service</th>
                      <th>Date</th>
                      <th>Profit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleRows.length === 0 ? (
                      <tr className="empty-row">
                        <td colSpan={4}>No matching entries</td>
                      </tr>
                    ) : (
                      visibleRows.map(row => (
                        <tr
                          key={row.id}
                          onClick={() => navigate(`/referral/${row.id}`)}
                          tabIndex={0}
                          onKeyDown={e => e.key === 'Enter' && navigate(`/referral/${row.id}`)}
                          aria-label={`View referral for ${row.name}`}
                        >
                          <td>{row.name}</td>
                          <td>{row.serviceName}</td>
                          <td>{formatDate(row.date)}</td>
                          <td className="profit-cell">{formatProfit(row.profit)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {referrals.length > 0 && (
                <div className="pagination-bar">
                  <div className="pagination-info">
                    Showing {from}–{to} of {referrals.length} entries
                  </div>
                  <div className="pagination-controls">
                    <button
                      className="btn-page"
                      disabled={page === 1}
                      onClick={() => setPage(p => p - 1)}
                    >
                      Previous
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                      <button
                        key={p}
                        className={`btn-page${p === page ? ' active' : ''}`}
                        onClick={() => setPage(p)}
                      >
                        {p}
                      </button>
                    ))}
                    <button
                      className="btn-page"
                      disabled={page === totalPages}
                      onClick={() => setPage(p => p + 1)}
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </section>
          </>
        )}
      </main>

      <footer className="footer">
        <div className="footer-brand">Go Business</div>
        <nav aria-label="Footer">
          <a href="#">About</a>
          <a href="#">Privacy</a>
        </nav>
        <div className="footer-copy">© 2024 Go Business</div>
      </footer>
    </>
  )
}
