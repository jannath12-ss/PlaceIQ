
import { useEffect, useState } from 'react'
import './OfficerAnalytics.css'

const API_URL = 'http://127.0.0.1:8000'

function OfficerAnalytics() {
  const [analytics, setAnalytics] = useState({
    companies: 0,
    opportunities: 0,
    applicants: [],
    selected: 0,
    inProgress: 0,
    notSelected: 0
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function fetchAnalytics() {
    const token = sessionStorage.getItem('access_token')

    if (!token) {
      setError('Please log in again as a Placement Officer.')
      setLoading(false)
      return
    }

    const headers = {
      Authorization: `Bearer ${token}`
    }

    try {
      setError('')

      const [companiesResponse, opportunitiesResponse, applicantsResponse] =
        await Promise.all([
          fetch(`${API_URL}/officer/companies`, { headers }),
          fetch(`${API_URL}/officer/opportunities`, { headers }),
          fetch(`${API_URL}/officer/applicants`, { headers })
        ])

      const responses = [
        companiesResponse,
        opportunitiesResponse,
        applicantsResponse
      ]

      if (responses.some(response => !response.ok)) {
        throw new Error('Unable to load analytics. Please refresh or log in again.')
      }

      const [companiesData, opportunitiesData, applicantsData] =
        await Promise.all(responses.map(response => response.json()))

      const applicants = applicantsData.applicants || []

      setAnalytics({
        companies: companiesData.total ?? companiesData.companies?.length ?? 0,
        opportunities:
          opportunitiesData.total ?? opportunitiesData.opportunities?.length ?? 0,
        applicants,
        selected: applicants.filter(a => a.status === 'Selected').length,
        inProgress: applicants.filter(a => a.status === 'In Progress').length,
        notSelected: applicants.filter(a => a.status === 'Not Selected').length
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const total = analytics.applicants.length

  const getPercentage = (count) => {
    return total === 0 ? 0 : Math.round((count / total) * 100)
  }

  return (
    <div className="officer-analytics-page">

      <aside className="officer-analytics-sidebar">
        <h2>PlaceIQ<span>.</span></h2>
        <p className="officer-analytics-label">OFFICER WORKSPACE</p>

        <nav>
          <a href="/officer/dashboard">⌂ Dashboard</a>
          <a href="/officer/companies">◇ Companies</a>
          <a href="/officer/opportunities">↗ Opportunities</a>
          <a href="/officer/applicants">♙ Applicants</a>
          <a href="/officer/analytics" className="active">▥ Analytics</a>
        </nav>

        <a href="/login" className="officer-analytics-logout">
          Logout ↗
        </a>
      </aside>

      <main className="officer-analytics-main">

        <header className="officer-analytics-header">
          <span>PLACEIQ / PLACEMENT OFFICER</span>
          <span>OFFICER WORKSPACE</span>
        </header>

        <section className="officer-analytics-welcome">
          <p>✦ PLACEMENT MANAGEMENT</p>
          <h1>Placement <span>Analytics.</span></h1>
          <p>
            Understand placement activity and monitor student selection
            progress through real-time records.
          </p>

          <button
            type="button"
            onClick={fetchAnalytics}
            disabled={loading}
          >
            ↻ {loading ? 'Loading...' : 'Refresh Analytics'}
          </button>
        </section>

        {error && (
          <p className="officer-analytics-error">{error}</p>
        )}

        <section className="officer-analytics-stats">

          <div className="officer-analytics-card">
            <span>01 / COMPANIES</span>
            <h2>{loading ? '...' : analytics.companies}</h2>
            <p>Registered companies</p>
          </div>

          <div className="officer-analytics-card">
            <span>02 / OPPORTUNITIES</span>
            <h2>{loading ? '...' : analytics.opportunities}</h2>
            <p>Placement drives</p>
          </div>

          <div className="officer-analytics-card">
            <span>03 / APPLICANTS</span>
            <h2>{loading ? '...' : total}</h2>
            <p>Total applicants</p>
          </div>

        </section>

        <section className="officer-analytics-content">

          <div className="officer-analytics-section-heading">
            <p>APPLICANT OVERVIEW</p>
            <h2>Selection Statistics</h2>
          </div>

          <div className="officer-analytics-status-grid">

            <div className="officer-analytics-status-card">
              <span>✓ SELECTED</span>
              <h2>{loading ? '...' : analytics.selected}</h2>
              <p>{getPercentage(analytics.selected)}% of applicants</p>
              <div className="analytics-progress">
                <div
                  style={{ width: `${getPercentage(analytics.selected)}%` }}
                />
              </div>
            </div>

            <div className="officer-analytics-status-card">
              <span>◷ IN PROGRESS</span>
              <h2>{loading ? '...' : analytics.inProgress}</h2>
              <p>{getPercentage(analytics.inProgress)}% of applicants</p>
              <div className="analytics-progress">
                <div
                  style={{ width: `${getPercentage(analytics.inProgress)}%` }}
                />
              </div>
            </div>

            <div className="officer-analytics-status-card">
              <span>— NOT SELECTED</span>
              <h2>{loading ? '...' : analytics.notSelected}</h2>
              <p>{getPercentage(analytics.notSelected)}% of applicants</p>
              <div className="analytics-progress">
                <div
                  style={{ width: `${getPercentage(analytics.notSelected)}%` }}
                />
              </div>
            </div>

          </div>

          <div className="officer-analytics-summary">
            <p>PLACEMENT SUMMARY</p>
            <h2>Applicant Progress</h2>

            {loading ? (
              <p>Loading applicant information...</p>
            ) : total === 0 ? (
              <p>No applicant records available yet.</p>
            ) : (
              <>
                <div className="analytics-summary-row">
                  <span>Total Applicants</span>
                  <strong>{total}</strong>
                </div>

                <div className="analytics-summary-row">
                  <span>Selected Applicants</span>
                  <strong>{analytics.selected}</strong>
                </div>

                <div className="analytics-summary-row">
                  <span>Applicants In Progress</span>
                  <strong>{analytics.inProgress}</strong>
                </div>

                <div className="analytics-summary-row">
                  <span>Not Selected Applicants</span>
                  <strong>{analytics.notSelected}</strong>
                </div>
              </>
            )}
          </div>

        </section>

      </main>
    </div>
  )
}

export default OfficerAnalytics

