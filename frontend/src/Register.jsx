
import { useState } from 'react'

function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    department: '',
    admission_number: '',
    phone: ''
  })

  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  async function handleRegister(e) {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      const response = await fetch('http://127.0.0.1:8000/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Registration failed')
      }

      setMessage('Account created successfully! You can now sign in.')

      setFormData({
        name: '',
        email: '',
        password: '',
        department: '',
        admission_number: '',
        phone: ''
      })

    } catch (error) {
      setMessage(error.message || 'Unable to connect to server.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <span className="login-label">JOIN PLACEIQ</span>

        <h1>
          Create your<br />
          <span>account.</span>
        </h1>

        <p>Start your placement journey with us.</p>

        <form onSubmit={handleRegister}>
          <label>Full Name</label>
          <input
            name="name"
            placeholder="Enter your full name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <label>Password</label>
          <input
            type="password"
            name="password"
            placeholder="Create a password"
            value={formData.password}
            onChange={handleChange}
            required
          />

          <label>Department</label>
          <input
            name="department"
            placeholder="Enter your department"
            value={formData.department}
            onChange={handleChange}
            required
          />

          <label>Admission Number</label>
          <input
            name="admission_number"
            placeholder="Enter admission number"
            value={formData.admission_number}
            onChange={handleChange}
            required
          />

          <label>Phone Number</label>
          <input
            type="tel"
            name="phone"
            placeholder="Enter your phone number"
            value={formData.phone}
            onChange={handleChange}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account ↗'}
          </button>

          {message && (
            <p role="status">{message}</p>
          )}
        </form>

        <a href="/login">Already have an account? Sign In</a>
        <br />
        <a href="/">← Back to Home</a>
      </div>
    </div>
  )
}

export default Register
