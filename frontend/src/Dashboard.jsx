
import { useEffect, useState } from 'react'
import './Dashboard.css'

function Dashboard() {
  const [studentName, setStudentName] = useState('Student')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchStudent() {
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

        if (!response.ok) {
          sessionStorage.removeItem('access_token')
          window.location.href = '/login'
          return
        }

        const data = await response.json()
        setStudentName(data.name)
      } catch (error) {
        console.error('Profile loading error:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchStudent()
  }, [])

  function handleLogout() {
    sessionStorage.removeItem('access_token')
    window.location.href = '/login'
  }

  if (loading) {
    return <p>Loading your dashboard...</p>
  }

  return (
    <div className="dashboard-page">
      <aside className="dashboard-sidebar">
        <h2>PlaceIQ<span>.</span></h2>
        <p className="sidebar-label">WORKSPACE</p>

        <a href="/dashboard" className="active">⌂ Dashboard</a>
        <a href="/profile">♙ My Profile</a>
        <a href="#mock-tests">✧ AI Mock Tests</a>
        <a href="#resume">◇ Resume Analyzer</a>
        <a href="/opportunities">↗ Opportunities</a>
        <a href="#applications">▤ Applications</a>

        <button onClick={handleLogout}>Logout ↗</button>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <span className="dashboard-label">STUDENT WORKSPACE</span>
            <h1>Welcome back, {studentName}.</h1>
            <p>Your placement journey continues here.</p>
          </div>

          <div className="dashboard-avatar">
            {studentName.charAt(0).toUpperCase()}
          </div>
        </header>

        <section className="dashboard-welcome">
          <span>✦ YOUR FUTURE STARTS HERE</span>
          <h2>Make your next move count.</h2>
          <p>
            Prepare smarter, explore opportunities,
            and stay updated on your placement journey.
          </p>
        </section>

        <section className="dashboard-cards">
          <article id="mock-tests">
            <span>01 / PREPARATION</span>
            <h3>AI Mock Tests</h3>
            <p>Practice for upcoming placement assessments.</p>
            <span className="card-arrow">↗</span>
          </article>

          <article id="resume">
            <span>02 / RESUME</span>
            <h3>Resume Analyzer</h3>
            <p>Get feedback to improve your resume.</p>
            <span className="card-arrow">↗</span>
          </article>

          <article id="opportunities">
            <span>03 / CAREER</span>
            <h3>Opportunities</h3>
            <p>Explore placement opportunities.</p>
            <span className="card-arrow">↗</span>
          </article>

          <article id="applications">
            <span>04 / TRACKING</span>
            <h3>My Applications</h3>
            <p>Follow your application progress.</p>
            <span className="card-arrow">↗</span>
          </article>
        </section>
      </main>
    </div>
  )
}

export default Dashboard
