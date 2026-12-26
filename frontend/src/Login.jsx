
import { useState } from 'react'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(e) {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      const response = await fetch('http://127.0.0.1:8000/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password, role })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Login failed')
      }

      if (!data.access_token) {
        throw new Error('Login succeeded, but no access token was received.')
      }

      sessionStorage.setItem('access_token', data.access_token)
      sessionStorage.setItem('user_role', data.role || role)

      setMessage('Login successful!')

      if (data.role === 'Student') {
        window.location.href = '/dashboard'
      } else if (data.role === 'Placement Officer') {
        window.location.href = '/officer/dashboard'
      } else {
        setMessage('Login successful! Dashboard for this role is not connected yet.')
      }

    } catch (error) {
      setMessage(error.message || 'Unable to connect to server.')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <span className="login-label">WELCOME TO PLACEIQ</span>

        <h1>
          Your next chapter<br />
          <span>starts here.</span>
        </h1>

        <p>Sign in to continue your placement journey.</p>

        <form onSubmit={handleLogin}>
          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <label>Select Your Role</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            required
          >
            <option value="">Select your role</option>
            <option value="Student">Student</option>
            <option value="Placement Officer">Placement Officer</option>
            <option value="Principal">Principal</option>
            <option value="Department Coordinator">Department Coordinator</option>
          </select>

          <button type="submit" disabled={loading}>
            {loading ? 'Connecting...' : 'Sign In ↗'}
          </button>

          {message && <p role="status">{message}</p>}
        </form>

        <p>
          Don't have an account? <a href="/register">Create Account</a>
        </p>

        <a href="/">← Back to Home</a>
      </div>
    </div>
  )
}

export default Login
