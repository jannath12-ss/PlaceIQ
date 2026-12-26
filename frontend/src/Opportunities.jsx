
import { useEffect, useState } from 'react'
import './Opportunities.css'

function Opportunities() {
  const [opportunities, setOpportunities] = useState([])
  const [appliedIds, setAppliedIds] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [applyingId, setApplyingId] = useState('')
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('')

  const token = sessionStorage.getItem('access_token')

  useEffect(() => {
    const fetchData = async () => {
      try {
        const headers = token
          ? { Authorization: `Bearer ${token}` }
          : {}

        const [opportunitiesResponse, applicationsResponse] =
          await Promise.all([
            fetch('http://127.0.0.1:8000/opportunities'),
            token
              ? fetch('http://127.0.0.1:8000/student/applications', {
                  headers
                })
              : Promise.resolve(null)
          ])

        if (!opportunitiesResponse.ok) {
          throw new Error('Failed to fetch opportunities')
        }

        const opportunitiesData = await opportunitiesResponse.json()
        setOpportunities(opportunitiesData.opportunities || [])

        if (applicationsResponse) {
          if (applicationsResponse.ok) {
            const applicationsData = await applicationsResponse.json()

            const ids = (applicationsData.applications || []).map(
              (application) => String(application.opportunity_id)
            )

            setAppliedIds(ids)
          } else if (applicationsResponse.status === 401) {
            setMessage('Please log in again to check your applications.')
            setMessageType('error')
          }
        }
      } catch (err) {
        setError('Unable to load opportunities. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  async function handleApply(job) {
    const accessToken = sessionStorage.getItem('access_token')

    if (!accessToken) {
      setMessage('Please log in as a student before applying.')
      setMessageType('error')
      return
    }

    if (!job.id) {
      setMessage('Opportunity ID is missing. Please contact the Placement Officer.')
      setMessageType('error')
      return
    }

    setApplyingId(String(job.id))
    setMessage('')
    setMessageType('')

    try {
      const response = await fetch(
        'http://127.0.0.1:8000/student/applications',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`
          },
          body: JSON.stringify({
            opportunity_id: String(job.id)
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to submit application.')
      }

      setAppliedIds((previous) => [...previous, String(job.id)])
      setMessage('Application submitted successfully!')
      setMessageType('success')
    } catch (err) {
      setMessage(err.message || 'Something went wrong. Please try again.')
      setMessageType('error')
    } finally {
      setApplyingId('')
    }
  }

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

      {message && (
        <p
          role="status"
          style={{
            color: messageType === 'success' ? 'green' : '#b42318',
            margin: '15px 0',
            fontWeight: '600'
          }}
        >
          {message}
        </p>
      )}

      <section className="opportunities-list">
        {loading && <p>Loading opportunities...</p>}

        {!loading && error && <p>{error}</p>}

        {!loading && !error && opportunities.length === 0 && (
          <p>No opportunities are available right now.</p>
        )}

        {!loading && !error && opportunities.map((job, index) => {
          const jobId = String(job.id || '')
          const alreadyApplied = appliedIds.includes(jobId)
          const isOpen = (job.status || 'Open').toLowerCase() === 'open'

          return (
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

                <button
                  type="button"
                  disabled={
                    alreadyApplied ||
                    !isOpen ||
                    applyingId === jobId
                  }
                  onClick={() => handleApply(job)}
                >
                  {alreadyApplied
                    ? 'Applied ✓'
                    : applyingId === jobId
                      ? 'Applying...'
                      : !isOpen
                        ? 'Closed'
                        : 'Apply Now ↗'}
                </button>
              </div>
            </article>
          )
        })}
      </section>
    </div>
  )
}

export default Opportunities
