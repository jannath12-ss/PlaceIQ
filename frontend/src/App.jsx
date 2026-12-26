
import './App.css'

import Login from './Login'
import Profile from './Profile'
import Register from './Register'
import Dashboard from './Dashboard'
import Opportunities from './Opportunities'
import MyApplications from './MyApplications'
import AIMockTests from './AIMockTests'
import ResumeAnalyzer from './ResumeAnalyzer'

import OfficerDashboard from './OfficerDashboard'
import OfficerCompanies from './OfficerCompanies'
import OfficerOpportunities from './OfficerOpportunities'
import OfficerApplicants from './OfficerApplicants'
import OfficerAnalytics from './OfficerAnalytics'

function App() {
  const path = window.location.pathname

  // Student pages
  if (path === '/profile') {
    return <Profile />
  }

  if (path === '/dashboard') {
    return <Dashboard />
  }

  if (path === '/opportunities') {
    return <Opportunities />
  }

  if (path === '/applications') {
    return <MyApplications />
  }

  if (path === '/mock-tests') {
  return <AIMockTests />
}

if (path === '/resume-analyzer') {
  return <ResumeAnalyzer />
}

  // Placement Officer pages
  if (path === '/officer/dashboard') {
    return <OfficerDashboard />
  }

  if (path === '/officer/companies') {
    return <OfficerCompanies />
  }

  if (path === '/officer/opportunities') {
    return <OfficerOpportunities />
  }

  if (path === '/officer/applicants') {
    return <OfficerApplicants />
  }

  if (path === '/officer/analytics') {
    return <OfficerAnalytics />
  }

  // Authentication pages
  if (path === '/login') {
    return <Login />
  }

  if (path === '/register') {
    return <Register />
  }

  // Landing page
  return (
    <div className="app">

      <nav className="navbar">
        <a href="#home" className="brand">
          <span className="brand-icon">P</span>
          PlaceIQ
        </a>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#about">About</a>
        </div>

        <a href="/login" className="nav-button">
          Login ↗
        </a>
      </nav>

      <main>
        <section className="hero-section" id="home">

          <div className="hero-glow glow-one"></div>
          <div className="hero-glow glow-two"></div>
          <div className="hero-grid"></div>

          <div className="hero-content">
            <span className="eyebrow">
              ✦ SMARTER CAMPUS PLACEMENTS
            </span>

            <h1>
              Your Future.
              <br />
              Your <span>Next Move.</span>
            </h1>

            <p>
              Discover opportunities, prepare with AI,
              and take control of your placement journey.
              Your career starts here.
            </p>

            <div className="hero-actions">
              <a href="#features" className="primary-button">
                Explore PlaceIQ <span>↗</span>
              </a>

              <a href="#about" className="secondary-button">
                Discover More
              </a>
            </div>

            <div className="hero-note">
              <span className="status-dot"></span>
              Your campus placement journey, reimagined.
            </div>
          </div>

          <div className="hero-visual">
            <div className="orbit orbit-one"></div>
            <div className="orbit orbit-two"></div>

            <div className="visual-card">
              <div className="visual-top">
                <span>PLACEIQ / DASHBOARD</span>
                <span className="live-dot">● LIVE</span>
              </div>

              <div className="visual-heading">
                <span>Your career space</span>
                <span className="sparkle">✦</span>
              </div>

              <div className="visual-box">
                <div className="visual-icon">✧</div>

                <div>
                  <h3>Opportunities await.</h3>
                  <p>Your next chapter starts here.</p>
                </div>
              </div>

              <div className="visual-stats">
                <div>
                  <strong>01</strong>
                  <span>AI Preparation</span>
                </div>

                <div>
                  <strong>02</strong>
                  <span>Applications</span>
                </div>
              </div>

             <div className="visual-footer">
                <span>
                  <span className="footer-designed"></span>
                  {' '}
                <div>
                  <span className="footer-future">DESIGNED FOR YOUR FUTURE</span>
                </div>
                </span>
              
                <span>✦</span>
              </div>
           
            </div>

            <div className="floating-tag tag-top">
              ✦ AI Powered
            </div>

            <div className="floating-tag tag-bottom">
              Your journey matters.
            </div>
          </div>

          <div className="scroll-indicator">
            SCROLL TO EXPLORE ↓
          </div>

        </section>

        <section className="features" id="features">
          <span className="section-label">
            THE PLACEIQ EXPERIENCE
          </span>

          <h2>
            Everything you need. <span>One place.</span>
          </h2>

          <div className="feature-list">

            <div className="feature-card">
              <span className="card-number">01</span>
              <div className="card-icon">✧</div>
              <h3>AI Mock Tests</h3>
              <p>
                Build confidence with AI-assisted placement preparation.
              </p>
            </div>

            <div className="feature-card">
              <span className="card-number">02</span>
              <div className="card-icon">◇</div>
              <h3>Resume Analyzer</h3>
              <p>
                Improve your resume with intelligent feedback.
              </p>
            </div>

            <div className="feature-card">
              <span className="card-number">03</span>
              <div className="card-icon">↗</div>
              <h3>Placement Tracking</h3>
              <p>
                Keep track of applications and placement progress.
              </p>
            </div>

          </div>
        </section>
      </main>

      <footer className="footer" id="about">
        <h2>PlaceIQ<span>.</span></h2>
        <p>Smarter opportunities. Brighter futures.</p>
        <span>© 2026 PlaceIQ</span>
      </footer>

    </div>
  )
}

export default App
