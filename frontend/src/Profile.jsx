
import { useEffect, useState } from 'react'

function Profile() {
  const [student, setStudent] = useState(null)
  const [message, setMessage] = useState('Loading profile...')

  useEffect(() => {
    async function fetchProfile() {
      const token = sessionStorage.getItem('access_token')

      if (!token) {
        window.location.href = '/login'
        return
      }

      try {
        const response = await fetch(
          'http://127.0.0.1:8000/student/profile',
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.detail || 'Unable to load profile')
        }

        setStudent(data)
        setMessage('')
      } catch (error) {
        setMessage(error.message)
      }
    }

    fetchProfile()
  }, [])

  function handleLogout() {
    sessionStorage.removeItem('access_token')
    window.location.href = '/login'
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <span className="login-label">PLACEIQ / STUDENT</span>

        <h1>
          Your <span>Profile.</span>
        </h1>

        {student ? (
          <>
            <p>Welcome, {student.name}!</p>

            <div className="profile-details">
              <p><strong>Name:</strong> {student.name}</p>
              <p><strong>Email:</strong> {student.email}</p>
              <p><strong>Department:</strong> {student.department}</p>
              <p><strong>Admission Number:</strong> {student.admission_number}</p>
              <p><strong>Phone:</strong> {student.phone}</p>
            </div>

            <button onClick={handleLogout}>
              Logout ↗
            </button>
          </>
        ) : (
          <p role="status">{message}</p>
        )}
      </div>
    </div>
  )
}

export default Profile
