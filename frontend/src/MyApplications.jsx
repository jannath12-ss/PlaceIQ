
import { useEffect, useState } from 'react'
import './MyApplications.css'

function MyApplications() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchApplications() {
      const token = sessionStorage.getItem('access_token')

      if (!token) {
        setError('Please log in as a student to view your applications.')
        setLoading(false)
        return
      }

      try {
        const response = await fetch(
          'http://127.0.0.1:8000/student/applications',
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.detail || 'Unable to load applications.')
        }

        setApplications(data.applications || [])
      } catch (err) {
        setError(err.message || 'Unable to connect to server.')
      } finally {
        setLoading(false)
      }
    }

    fetchApplications()
  }, [])

  return (
    <div className="my-applications-page">
      <header className="my-applications-header">
        <div>
          <span className="applications-label">CAREER TRACKING</span>
          <h1>My Applications.</h1>
          <p>Keep track of your campus placement journey.</p>
        </div>

        <a href="/dashboard" className="applications-back">
          ← Dashboard
        </a>
      </header>

      <section className="applications-banner">
        <span>✦ YOUR PLACEMENT JOURNEY</span>
        <h2>Every application brings you one step forward.</h2>
        <p>
          View your submitted applications and monitor
          your placement progress in one place.
        </p>
      </section>

      <section className="applications-summary">
        <div>
          <span>TOTAL APPLICATIONS</span>
          <h2>{applications.length}</h2>
        </div>

        <div>
          <span>SELECTED</span>
          <h2>
            {applications.filter(
              app => app.status?.toLowerCase() === 'selected'
            ).length}
          </h2>
        </div>

        <div>
          <span>IN PROGRESS</span>
          <h2>
            {applications.filter(
              app => app.status?.toLowerCase() === 'in progress'
            ).length}
          </h2>
        </div>
      </section>

      <section className="applications-records">
        <div className="applications-title">
          <div>
            <h2>Application Records</h2>
            <p>Track the status of your submitted applications.</p>
          </div>

          <span>{applications.length} Records</span>
        </div>

        {loading && <p className="applications-message">Loading applications...</p>}

        {!loading && error && (
          <p className="applications-message">{error}</p>
        )}

        {!loading && !error && applications.length === 0 && (
          <div className="applications-empty">
            <span>✧</span>
            <h3>No applications yet.</h3>
            <p>Explore available opportunities and apply for your first role.</p>
            <a href="/opportunities">Explore Opportunities ↗</a>
          </div>
        )}

        {!loading && !error && applications.length > 0 && (
          <div className="applications-list">
            {applications.map((app, index) => (
              <article
                className="application-card"
                key={app.id || index}
              >
                <div className="application-company-icon">
                  {app.company?.charAt(0) || 'C'}
                </div>

                <div className="application-information">
                  <h3>{app.role || 'Position not available'}</h3>
                  <p>{app.company || 'Company not available'}</p>
                  <span>
                    {app.location || 'Location not specified'}
                  </span>
                </div>

                <div className="application-status">
                  <span>APPLICATION STATUS</span>
                  <strong>{app.status || 'In Progress'}</strong>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default MyApplications
