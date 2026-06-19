import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import Cookies from 'js-cookie'
import Navbar from '../components/Navbar'

const BASE_URL = 'https://v9fes04dwf.execute-api.eu-north-1.amazonaws.com/api/referrals'

function formatDate(iso) {
  if (!iso) return ''
  return iso.replace(/-/g, '/')
}

function formatProfit(val) {
  const n = typeof val === 'number' ? val : Number(val)
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)
}

export default function ReferralDetailPage() {
  const { id } = useParams()
  const [referral, setReferral] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    async function load() {
      const token = Cookies.get('jwt_token')
      try {
        const res = await fetch(`${BASE_URL}?id=${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        const json = await res.json()
        if (!res.ok) { setNotFound(true); return }

        const payload = json?.data ?? json
        // Could be a single object with id, or wrapped in referrals array
        let row = null
        if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
          if (payload.id !== undefined && String(payload.id) === String(id)) {
            row = payload
          } else if (Array.isArray(payload.referrals)) {
            row = payload.referrals.find(r => String(r.id) === String(id)) ?? null
          } else if (payload.name) {
            row = payload
          }
        } else if (Array.isArray(payload)) {
          row = payload.find(r => String(r.id) === String(id)) ?? null
        }

        if (!row) setNotFound(true)
        else setReferral(row)
      } catch {
        setNotFound(true)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="page-wrapper">
          <div className="loading-state">Loading referral…</div>
        </div>
      </>
    )
  }

  if (notFound || !referral) {
    return (
      <>
        <Navbar />
        <div className="page-wrapper">
          <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1rem' }}>Referral not found</h1>
            <Link to="/" className="detail-back">← Back to dashboard</Link>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <Navbar />
      <main className="page-wrapper">
        <Link to="/" className="detail-back">← Back to dashboard</Link>

        <div className="card">
          <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.25rem', letterSpacing: '-0.02em' }}>
            Referral Details
          </h1>
          <h2 className="detail-name">{referral.name}</h2>

          <dl className="detail-grid">
            <div className="detail-row">
              <dt className="detail-label">Referral ID</dt>
              <dd className="detail-value">#{referral.id}</dd>
            </div>
            <div className="detail-row">
              <dt className="detail-label">Service Name</dt>
              <dd className="detail-value">{referral.serviceName}</dd>
            </div>
            <div className="detail-row">
              <dt className="detail-label">Date</dt>
              <dd className="detail-value">{formatDate(referral.date)}</dd>
            </div>
            <div className="detail-row">
              <dt className="detail-label">Profit</dt>
              <dd className="detail-value" style={{ color: 'var(--accent)' }}>{formatProfit(referral.profit)}</dd>
            </div>
          </dl>
        </div>
      </main>
    </>
  )
}
