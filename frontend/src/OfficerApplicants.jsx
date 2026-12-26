
import { useEffect, useState } from 'react'
import './OfficerApplicants.css'

const API_URL = 'http://127.0.0.1:8000'

function OfficerApplicants() {
  const [applicants, setApplicants] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editingApplicant, setEditingApplicant] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [success, setSuccess] = useState('')

  // FETCH APPLICANTS
  const fetchApplicants = async () => {
    setLoading(true)
    setError('')

    try {
      const token = sessionStorage.getItem('access_token')

      if (!token) {
        throw new Error('Please log in again as a Placement Officer.')
      }

      const response = await fetch(`${API_URL}/officer/applicants`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.status === 401 || response.status === 403) {
        throw new Error(
          'Access denied. Please log in again as a Placement Officer.'
        )
      }

      if (!response.ok) {
        throw new Error('Unable to fetch applicant records.')
      }

      const data = await response.json()
      setApplicants(data.applicants || [])

    } catch (err) {
      setError(err.message || 'Something went wrong.')
      setApplicants([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchApplicants()
  }, [])

  // OPEN EDIT FORM
  const handleEdit = (applicant) => {
    setSuccess('')
    setError('')

    setEditingApplicant({
      ...applicant,
      round: applicant.round || 'Not Started',
      status: applicant.status || 'In Progress'
    })
  }

  // SAVE APPLICANT CHANGES
  const handleUpdate = async (e) => {
    e.preventDefault()

    if (!editingApplicant) return

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const token = sessionStorage.getItem('access_token')

      if (!token) {
        throw new Error('Please log in again as a Placement Officer.')
      }

      const response = await fetch(
        `${API_URL}/officer/applicants/${editingApplicant.id}`,
        {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            round: editingApplicant.round,
            status: editingApplicant.status
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to update applicant.')
      }

      setEditingApplicant(null)
      setSuccess('Applicant updated successfully!')

      await fetchApplicants()

    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setSaving(false)
    }
  }

  // DELETE APPLICANT
  const handleDelete = async (applicant) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${applicant.name}?`
    )

    if (!confirmed) return

    setDeleting(true)
    setError('')
    setSuccess('')

    try {
      const token = sessionStorage.getItem('access_token')

      if (!token) {
        throw new Error('Please log in again as a Placement Officer.')
      }

      const response = await fetch(
        `${API_URL}/officer/applicants/${applicant.id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to delete applicant.')
      }

      setSuccess('Applicant deleted successfully!')

      await fetchApplicants()

    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setDeleting(false)
    }
  }

  // SEARCH AND STATUS FILTER
  const filteredApplicants = applicants.filter((applicant) => {
    const search = searchTerm.toLowerCase()

    const matchesSearch =
      applicant.name?.toLowerCase().includes(search) ||
      applicant.admission_number?.toLowerCase().includes(search) ||
      applicant.company?.toLowerCase().includes(search)

    const matchesStatus =
      selectedStatus === 'All' || applicant.status === selectedStatus

    return matchesSearch && matchesStatus
  })

  return (
    <div className="officer-applicants-page">

      {/* HEADER */}
      <header className="applicants-header">
        <div className="applicants-heading">
          <p className="applicants-label">
            PLACEMENT MANAGEMENT
          </p>

          <h1>Manage Applicants</h1>

          <p className="applicants-subtitle">
            View applicants and track their campus placement progress.
          </p>
        </div>

        <button
          className="applicants-refresh-button"
          onClick={() => {
            setSuccess('')
            fetchApplicants()
          }}
          disabled={loading || deleting || saving}
        >
          {loading ? 'Loading...' : '↻ Refresh'}
        </button>
      </header>

      {/* MESSAGES */}
      {error && (
        <div className="applicants-error">
          {error}
        </div>
      )}

      {success && (
        <div className="applicants-success">
          {success}
        </div>
      )}

      {/* STATISTICS */}
      <section className="applicant-stats">

        <div className="applicant-stat-card">
          <div>
            <p className="applicant-stat-label">Total Applicants</p>
            <h2>{applicants.length}</h2>
          </div>
          <div className="applicant-stat-icon">👥</div>
        </div>

        <div className="applicant-stat-card">
          <div>
            <p className="applicant-stat-label">Selected</p>
            <h2>
              {applicants.filter(a => a.status === 'Selected').length}
            </h2>
          </div>
          <div className="applicant-stat-icon">✓</div>
        </div>

        <div className="applicant-stat-card">
          <div>
            <p className="applicant-stat-label">In Progress</p>
            <h2>
              {applicants.filter(a => a.status === 'In Progress').length}
            </h2>
          </div>
          <div className="applicant-stat-icon">◷</div>
        </div>

        <div className="applicant-stat-card">
          <div>
            <p className="applicant-stat-label">Not Selected</p>
            <h2>
              {applicants.filter(a => a.status === 'Not Selected').length}
            </h2>
          </div>
          <div className="applicant-stat-icon">—</div>
        </div>

      </section>

      {/* APPLICANT RECORDS */}
      <section className="applicants-content">

        <div className="applicants-section-heading">
          <div>
            <h2>Applicant Records</h2>
            <p>Monitor student applications and selection status.</p>
          </div>

          <span className="applicants-total">
            {filteredApplicants.length} Applicants
          </span>
        </div>

        {/* SEARCH AND FILTER */}
        <div className="applicants-toolbar">

          <div className="applicants-search">
            <span>⌕</span>

            <input
              type="text"
              placeholder="Search by student, register number or company..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            className="applicants-status-filter"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="In Progress">In Progress</option>
            <option value="Selected">Selected</option>
            <option value="Not Selected">Not Selected</option>
          </select>

        </div>

        {/* APPLICANTS TABLE */}
        <div className="applicants-table-container">

          <table className="applicants-table">

            <thead>
              <tr>
                <th>STUDENT</th>
                <th>REGISTER NUMBER</th>
                <th>COMPANY</th>
                <th>JOB ROLE</th>
                <th>ROUND</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="7">
                    <div className="applicants-empty-state">
                      <h3>Loading Applicants...</h3>
                      <p>Please wait while records are fetched.</p>
                    </div>
                  </td>
                </tr>

              ) : filteredApplicants.length > 0 ? (

                filteredApplicants.map((applicant) => (
                  <tr key={applicant.id}>
                    <td>{applicant.name}</td>
                    <td>{applicant.admission_number}</td>
                    <td>{applicant.company}</td>
                    <td>{applicant.role}</td>
                    <td>{applicant.round}</td>

                    <td>
                      <span className="applicant-status">
                        {applicant.status}
                      </span>
                    </td>

                    <td>
                      <div className="applicant-action-buttons">

                        <button
                          type="button"
                          className="applicant-edit-button"
                          onClick={() => handleEdit(applicant)}
                          disabled={deleting || saving}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="applicant-delete-button"
                          onClick={() => handleDelete(applicant)}
                          disabled={deleting || saving}
                        >
                          {deleting ? 'Deleting...' : 'Delete'}
                        </button>

                      </div>
                    </td>
                  </tr>
                ))

              ) : (
                <tr>
                  <td colSpan="7">
                    <div className="applicants-empty-state">
                      <div className="applicants-empty-icon">👥</div>

                      <h3>No Applicants Found</h3>

                      <p>
                        {error
                          ? 'Applicant records could not be loaded.'
                          : 'Applicant records will appear here once they are added.'}
                      </p>
                    </div>
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>

      </section>

      {/* EDIT APPLICANT FORM */}
      {editingApplicant && (
        <div className="applicant-edit-overlay">

          <form
            className="applicant-edit-form"
            onSubmit={handleUpdate}
          >
            <h2>Edit Applicant</h2>

            <p className="applicant-edit-name">
              {editingApplicant.name} — {editingApplicant.admission_number}
            </p>

            <label>Interview Round</label>

            <select
              value={editingApplicant.round}
              onChange={(e) =>
                setEditingApplicant({
                  ...editingApplicant,
                  round: e.target.value
                })
              }
            >
              <option value="Not Started">Not Started</option>
              <option value="Aptitude Test">Aptitude Test</option>
              <option value="Technical Interview">Technical Interview</option>
              <option value="HR Interview">HR Interview</option>
              <option value="Final Interview">Final Interview</option>
              <option value="Completed">Completed</option>
            </select>

            <label>Selection Status</label>

            <select
              value={editingApplicant.status}
              onChange={(e) =>
                setEditingApplicant({
                  ...editingApplicant,
                  status: e.target.value
                })
              }
            >
              <option value="In Progress">In Progress</option>
              <option value="Selected">Selected</option>
              <option value="Not Selected">Not Selected</option>
            </select>

            <div className="applicant-edit-actions">

              <button
                type="button"
                className="applicant-cancel-button"
                onClick={() => setEditingApplicant(null)}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="applicant-save-button"
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>

            </div>

          </form>
        </div>
      )}

    </div>
  )
}

export default OfficerApplicants
