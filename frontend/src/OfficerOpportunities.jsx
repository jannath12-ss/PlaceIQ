
import { useEffect, useState } from 'react'
import './OfficerOpportunities.css'

function OfficerOpportunities() {
  const [opportunities, setOpportunities] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)

  const [formData, setFormData] = useState({
    company: '',
    role: '',
    location: '',
    type: '',
    eligibility: '',
    package: '',
    status: 'Open'
  })

  // FETCH OPPORTUNITIES
  const fetchOpportunities = async () => {
    try {
      setError('')

      const token = sessionStorage.getItem('access_token')

      if (!token) {
        throw new Error('Please login as Placement Officer.')
      }

      const response = await fetch(
        'http://127.0.0.1:8000/officer/opportunities',
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to fetch opportunities.')
      }

      setOpportunities(data.opportunities || [])

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOpportunities()
  }, [])

  // HANDLE FORM INPUTS
  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }))
  }

  // RESET FORM
  const resetForm = () => {
    setFormData({
      company: '',
      role: '',
      location: '',
      type: '',
      eligibility: '',
      package: '',
      status: 'Open'
    })
  }

  // ADD OPPORTUNITY
  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setSuccess('')

    try {
      const token = sessionStorage.getItem('access_token')

      if (!token) {
        throw new Error('Please login as Placement Officer.')
      }

      setSaving(true)

      const response = await fetch(
        'http://127.0.0.1:8000/officer/opportunities',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(formData)
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to save opportunity.')
      }

      setSuccess('Opportunity added successfully!')
      resetForm()
      setShowForm(false)

      await fetchOpportunities()

    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const openCount = opportunities.filter(
    (item) => item.status === 'Open'
  ).length

  return (
    <div className="officer-opportunities-page">

      {/* PAGE HEADER */}
      <div className="opportunities-header">

        <div className="opportunities-heading">

          <p className="opportunities-label">
            PLACEMENT MANAGEMENT
          </p>

          <h1>Manage Opportunities</h1>

          <p className="opportunities-subtitle">
            Manage company drives and campus placement opportunities.
          </p>

        </div>

        <button
          className="refresh-button"
          onClick={() => {
            setLoading(true)
            fetchOpportunities()
          }}
          disabled={loading}
        >
          ↻ Refresh
        </button>

      </div>

      {/* SUMMARY CARDS */}
      <div className="opportunity-stats">

        <div className="stat-card">
          <div>
            <p className="stat-label">TOTAL OPPORTUNITIES</p>
            <h2>{opportunities.length}</h2>
            <span>Registered placement drives</span>
          </div>

          <div className="stat-icon">✦</div>
        </div>

        <div className="stat-card open-stat-card">
          <div>
            <p className="stat-label">OPEN OPPORTUNITIES</p>
            <h2>{openCount}</h2>
            <span>Currently active opportunities</span>
          </div>

          <div className="stat-icon">✓</div>
        </div>

      </div>

      {/* ADD OPPORTUNITY BUTTON */}
      <div className="add-opportunity-section">

        <div>
          <h2>Opportunity Management</h2>
          <p>Create and manage recruitment opportunities.</p>
        </div>

        <button
          className="add-opportunity-button"
          onClick={() => {
            setShowForm(!showForm)
            setError('')
            setSuccess('')
          }}
        >
          {showForm ? '− Close Form' : '+ Add Opportunity'}
        </button>

      </div>

      {/* SUCCESS MESSAGE */}
      {success && (
        <div className="opportunity-success">
          ✓ {success}
        </div>
      )}

      {/* ERROR MESSAGE */}
      {error && (
        <div className="opportunity-error">
          {error}
        </div>
      )}

      {/* ADD OPPORTUNITY FORM */}
      {showForm && (
        <div className="opportunity-form-card">

          <div className="form-heading">
            <div>
              <h2>Create New Opportunity</h2>
              <p>Enter the recruitment details below.</p>
            </div>

            <span className="form-heading-icon">✦</span>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="opportunity-form-grid">

              <div className="form-group">
                <label htmlFor="company">Company Name *</label>
                <input
                  id="company"
                  type="text"
                  name="company"
                  placeholder="Enter company name"
                  value={formData.company}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="role">Job Role *</label>
                <input
                  id="role"
                  type="text"
                  name="role"
                  placeholder="Enter job role"
                  value={formData.role}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="location">Location *</label>
                <input
                  id="location"
                  type="text"
                  name="location"
                  placeholder="Enter job location"
                  value={formData.location}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="type">Job Type *</label>
                <select
                  id="type"
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select job type</option>
                  <option value="Full-time">Full-time</option>
                  <option value="Internship">Internship</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Contract">Contract</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="package">Package *</label>
                <input
                  id="package"
                  type="text"
                  name="package"
                  placeholder="Example: 4.5 LPA"
                  value={formData.package}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="status">Opportunity Status *</label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  required
                >
                  <option value="Open">Open</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>

              <div className="form-group full-width">
                <label htmlFor="eligibility">Eligibility Criteria *</label>
                <textarea
                  id="eligibility"
                  name="eligibility"
                  placeholder="Enter eligibility requirements..."
                  value={formData.eligibility}
                  onChange={handleChange}
                  rows="4"
                  required
                />
              </div>

            </div>

            <div className="form-actions">

              <button
                type="button"
                className="cancel-button"
                onClick={() => {
                  setShowForm(false)
                  resetForm()
                  setError('')
                }}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="save-opportunity-button"
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save Opportunity'}
              </button>

            </div>

          </form>

        </div>
      )}

      {/* AVAILABLE OPPORTUNITIES */}
      <div className="available-opportunities-section">

        <div className="available-heading">
          <div>
            <h2>Available Opportunities</h2>
            <p>All placement opportunities registered in PlaceIQ.</p>
          </div>

          <span className="opportunity-total">
            {opportunities.length} Opportunities
          </span>
        </div>

        {loading && (
          <div className="opportunities-message">
            Loading opportunities...
          </div>
        )}

        {!loading && !error && opportunities.length === 0 && (
          <div className="empty-opportunities">
            <div className="empty-icon">✦</div>
            <h3>No Opportunities Yet</h3>
            <p>
              Start by adding your first campus placement opportunity.
            </p>
          </div>
        )}

        {!loading && opportunities.length > 0 && (
          <div className="officer-opportunities-grid">

            {opportunities.map((opportunity, index) => (
              <div
                className="officer-opportunity-card"
                key={opportunity.id || opportunity._id || index}
              >

                <div className="opportunity-card-top">
                  <div>
                    <h3>{opportunity.company}</h3>
                    <p className="opportunity-role">
                      {opportunity.role}
                    </p>
                  </div>

                  <span
                    className={`opportunity-status ${
                      opportunity.status === 'Open'
                        ? 'status-open'
                        : 'status-closed'
                    }`}
                  >
                    {opportunity.status || 'Open'}
                  </span>
                </div>

                <div className="opportunity-details">

                  <p>
                    <strong>Location:</strong> {opportunity.location}
                  </p>

                  <p>
                    <strong>Job Type:</strong> {opportunity.type}
                  </p>

                  <p>
                    <strong>Package:</strong> {opportunity.package}
                  </p>

                  <p>
                    <strong>Eligibility:</strong> {opportunity.eligibility}
                  </p>

                </div>

              </div>
            ))}

          </div>
        )}

      </div>

    </div>
  )
}

export default OfficerOpportunities
