
import { useEffect, useState } from 'react'
import './OfficerCompanies.css'

function OfficerCompanies() {
  const [companies, setCompanies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchCompanies()
  }, [])

  const fetchCompanies = async () => {
    try {
      const token = sessionStorage.getItem('access_token')

      if (!token) {
        throw new Error('Please login as Placement Officer.')
      }

      const response = await fetch(
        'http://127.0.0.1:8000/officer/companies',
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      if (!response.ok) {
        throw new Error('Unable to fetch companies.')
      }

      const data = await response.json()
      setCompanies(data.companies || [])

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="companies-page">

      <h1>Manage Companies</h1>

      <p className="companies-subtitle">
        View and manage recruiting companies registered in PlaceIQ.
      </p>

      <div className="companies-count">
        <p>TOTAL COMPANIES</p>
        <h2>{companies.length}</h2>
        <p>Registered companies</p>
      </div>

      {loading && (
        <p className="companies-message">
          Loading companies...
        </p>
      )}

      {error && (
        <p className="companies-message">
          {error}
        </p>
      )}

      {!loading && !error && companies.length === 0 && (
        <p className="companies-message">
          No companies found.
        </p>
      )}

      {!loading && !error && companies.length > 0 && (
        <div className="company-list">

          {companies.map((company) => (
            <div className="company-card" key={company.id}>

              <h3>{company.name}</h3>

              <p><strong>Location:</strong> {company.location}</p>

              <p><strong>Industry:</strong> {company.industry}</p>

              <p><strong>Website:</strong> {company.website}</p>

              <p><strong>Contact Person:</strong> {company.contact_person}</p>

              <p><strong>Email:</strong> {company.contact_email}</p>

              <p><strong>Phone:</strong> {company.contact_phone}</p>

              <p><strong>Description:</strong> {company.description}</p>

            </div>
          ))}

        </div>
      )}

    </div>
  )
}

export default OfficerCompanies
