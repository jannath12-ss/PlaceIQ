
import { useEffect, useState } from 'react'
import './OfficerDashboard.css'

const API_URL = 'http://127.0.0.1:8000'

function OfficerDashboard() {
  const [stats, setStats] = useState({
    companies: 0,
    opportunities: 0,
    applicants: 0
  })

  const [loading, setLoading] = useState(true)

  async function fetchDashboardStats() {
    const token = sessionStorage.getItem('access_token')

    if (!token) {
      setLoading(false)
      return
    }

    const headers = {
      Authorization: `Bearer ${token}`
    }

    try {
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
        throw new Error('Unable to fetch dashboard information.')
      }

      const [companiesData, opportunitiesData, applicantsData] =
        await Promise.all(responses.map(response => response.json()))

      setStats({
        companies: companiesData.total ?? companiesData.companies?.length ?? 0,
        opportunities:
          opportunitiesData.total ?? opportunitiesData.opportunities?.length ?? 0,
        applicants: applicantsData.total ?? applicantsData.applicants?.length ?? 0
      })
    } catch (error) {
      console.error('Dashboard error:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboardStats()
  }, [])

  return (
    <div className="officer-page">

      <aside className="officer-sidebar">
        <h2>PlaceIQ<span>.</span></h2>
        <p className="officer-label">OFFICER WORKSPACE</p>

        <nav>
          <a href="/officer/dashboard" className="active">⌂ Dashboard</a>
          <a href="/officer/companies">◇ Companies</a>
          <a href="/officer/opportunities">↗ Opportunities</a>
          <a href="/officer/applicants">♙ Applicants</a>
          <a href="/officer/analytics">▥ Analytics</a>
        </nav>

        <a href="/login" className="officer-logout">Logout ↗</a>
      </aside>

      <main className="officer-main">

        <header className="officer-header">
          <span>PLACEIQ / PLACEMENT OFFICER</span>
          <span>OFFICER WORKSPACE</span>
        </header>

        <section className="officer-welcome">
          <p>✦ PLACEMENT MANAGEMENT</p>
          <h1>Welcome to your <span>workspace.</span></h1>
          <p>
            Manage companies, placement opportunities and student applicants
            from one place.
          </p>
        </section>

        <section className="officer-stats">

          <div className="officer-card">
            <span>01 / COMPANIES</span>
            <h2>{loading ? '...' : stats.companies}</h2>
            <p>Registered companies</p>
          </div>

          <div className="officer-card">
            <span>02 / OPPORTUNITIES</span>
            <h2>{loading ? '...' : stats.opportunities}</h2>
            <p>Active placement drives</p>
          </div>

          <div className="officer-card">
            <span>03 / APPLICANTS</span>
            <h2>{loading ? '...' : stats.applicants}</h2>
            <p>Managed applicants</p>
          </div>

        </section>

        <section className="officer-actions">
          <p>MANAGEMENT TOOLS</p>
          <h2>Manage your placement activities.</h2>

          <div className="officer-action-grid">

            <a href="/officer/companies">
              <span>01</span>
              <h3>Manage Companies ↗</h3>
              <p>Add and maintain recruiting company details.</p>
            </a>

            <a href="/officer/opportunities">
              <span>02</span>
              <h3>Placement Opportunities ↗</h3>
              <p>Create and manage placement drives.</p>
            </a>

            <a href="/officer/applicants">
              <span>03</span>
              <h3>Manage Applicants ↗</h3>
              <p>Manage students and placement rounds.</p>
            </a>

          </div>
        </section>

      </main>
    </div>
  )
}

export default OfficerDashboard
