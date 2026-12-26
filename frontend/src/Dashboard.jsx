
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
          sessionStorage.removeItem('user_role')
          window.location.href = '/login'
          return
        }

        const data = await response.json()

        setStudentName(data.name || 'Student')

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
    sessionStorage.removeItem('user_role')
    window.location.href = '/login'
  }

  if (loading) {
    return (
      <div className="dashboard-loading">
        Loading your dashboard...
      </div>
    )
  }

  return (
    <div className="dashboard-page">

      {/* SIDEBAR */}

      <aside className="dashboard-sidebar">

        <h2>
          PlaceIQ<span>.</span>
        </h2>

        <p className="sidebar-label">
          WORKSPACE
        </p>

        <a href="/dashboard" className="active">
          ⌂ Dashboard
        </a>

        <a href="/profile">
          ♙ My Profile
        </a>

        <a href="/mock-tests">
          ✧ AI Mock Tests
        </a>

        <a href="/resume-analyzer">
          ◇ Resume Analyzer
        </a>

        <a href="/opportunities">
          ↗ Opportunities
        </a>

        <a href="/applications">
          ▤ Applications
        </a>

        <button
          type="button"
          onClick={handleLogout}
        >
          Logout ↗
        </button>

      </aside>

      {/* MAIN DASHBOARD */}

      <main className="dashboard-main">

        {/* HEADER */}

        <header className="dashboard-header">

          <div>

            <span className="dashboard-label">
              STUDENT WORKSPACE
            </span>

            <h1>
              Welcome back, {studentName}.
            </h1>

            <p>
              Your placement journey continues here.
            </p>

          </div>

          <div className="dashboard-avatar">
            {studentName.charAt(0).toUpperCase()}
          </div>

        </header>

        {/* WELCOME BANNER */}

        <section className="dashboard-welcome">

          <span>
            ✦ YOUR FUTURE STARTS HERE
          </span>

          <h2>
            Make your next move count.
          </h2>

          <p>
            Prepare smarter, explore opportunities,
            and stay updated on your placement journey.
          </p>

        </section>

        {/* DASHBOARD CARDS */}

        <section className="dashboard-cards">

          {/* AI MOCK TESTS */}

          <a
            href="/mock-tests"
            className="dashboard-card-link"
          >

            <article id="mock-tests">

              <span>01 / PREPARATION</span>

              <h3>AI Mock Tests</h3>

              <p>
                Practice for upcoming placement assessments.
              </p>

              <span className="card-arrow">
                ↗
              </span>

            </article>

          </a>

          {/* RESUME ANALYZER */}

          <a
            href="/resume-analyzer"
            className="dashboard-card-link"
          >

            <article id="resume">

              <span>02 / RESUME</span>

              <h3>Resume Analyzer</h3>

              <p>
                Get feedback to improve your resume.
              </p>

              <span className="card-arrow">
                ↗
              </span>

            </article>

          </a>

          {/* OPPORTUNITIES */}

          <a
            href="/opportunities"
            className="dashboard-card-link"
          >

            <article id="opportunities">

              <span>03 / CAREER</span>

              <h3>Opportunities</h3>

              <p>
                Explore placement opportunities.
              </p>

              <span className="card-arrow">
                ↗
              </span>

            </article>

          </a>

          {/* MY APPLICATIONS */}

          <a
            href="/applications"
            className="dashboard-card-link"
          >

            <article id="applications">

              <span>04 / TRACKING</span>

              <h3>My Applications</h3>

              <p>
                Follow your application progress.
              </p>

              <span className="card-arrow">
                ↗
              </span>

            </article>

          </a>

        </section>

      </main>

    </div>
  )
}

export default Dashboard
