
import { useEffect, useState } from 'react'
import './Opportunities.css'

function Opportunities() {
  const [opportunities, setOpportunities] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchOpportunities = async () => {
      try {
        const response = await fetch('http://127.0.0.1:8000/opportunities')

        if (!response.ok) {
          throw new Error('Failed to fetch opportunities')
        }

        const data = await response.json()
        setOpportunities(data.opportunities || [])
      } catch (err) {
        setError('Unable to load opportunities. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    fetchOpportunities()
  }, [])

  return (
    <div className="opportunities-page">
      <header className="opportunities-header">
        <div>
          <span className="opportunities-label">CAREER DISCOVERY</span>
          <h1>Explore Opportunities.</h1>
          <p>Discover roles that could be the beginning of your career.</p>
        </div>

        <a href="/dashboard" className="back-dashboard">
          ← Dashboard
        </a>
      </header>

      <section className="opportunities-banner">
        <span>✦ YOUR NEXT CHAPTER</span>
        <h2>Find the opportunity that moves you forward.</h2>
        <p>
          Explore placement opportunities and discover roles
          that match your skills and department.
        </p>
      </section>

      <div className="opportunities-heading">
        <div>
          <h2>Available Opportunities</h2>
          <p>Explore the opportunities listed below.</p>
        </div>

        <span>{opportunities.length} Opportunities</span>
      </div>

      <section className="opportunities-list">

        {loading && (
          <p>Loading opportunities...</p>
        )}

        {!loading && error && (
          <p>{error}</p>
        )}

        {!loading && !error && opportunities.length === 0 && (
          <p>No opportunities are available right now.</p>
        )}

        {!loading && !error && opportunities.map((job, index) => (
          <article className="opportunity-card" key={job.id || index}>
            <div className="opportunity-top">
              <div className="company-icon">
                {job.company?.charAt(0) || 'C'}
              </div>

              <span className="job-status">
                {job.status || 'Open'}
              </span>
            </div>

            <h3>{job.role}</h3>
            <p className="company-name">{job.company}</p>

            <div className="job-details">
              <span>⌖ {job.location}</span>
              <span>◷ {job.type}</span>
              <span>◇ {job.eligibility}</span>
            </div>

            <div className="opportunity-bottom">
              <div>
                <small>PACKAGE / STIPEND</small>
                <strong>{job.package}</strong>
              </div>

              <button type="button" disabled>
                Apply Soon ↗
              </button>
            </div>
          </article>
        ))}

      </section>
    </div>
  )
}

export default Opportunities
