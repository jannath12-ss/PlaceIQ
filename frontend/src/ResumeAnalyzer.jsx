import { useState } from 'react'
import './ResumeAnalyzer.css'

function ResumeAnalyzer() {
  const [resume, setResume] = useState(null)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  function handleFileChange(event) {
    const file = event.target.files[0]

    setError('')
    setResult(null)

    if (!file) return

    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ]

    const extension = file.name.split('.').pop().toLowerCase()

    if (
      !allowedTypes.includes(file.type) &&
      !['pdf', 'docx'].includes(extension)
    ) {
      setError('Please upload a PDF or DOCX file.')
      setResume(null)
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5 MB.')
      setResume(null)
      event.target.value = ''
      return
    }

    setResume(file)
  }

  async function handleAnalyze() {
    if (!resume) {
      setError('Please upload your resume first.')
      return
    }

    const token = sessionStorage.getItem('access_token')

    if (!token) {
      setError('Please log in again to analyze your resume.')
      return
    }

    setLoading(true)
    setError('')
    setResult(null)

    try {
      const formData = new FormData()
      formData.append('resume', resume)

      const response = await fetch(
        'http://127.0.0.1:8000/student/resume/analyze',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: formData
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.detail || data.message || 'Resume analysis failed.'
        )
      }

      setResult(data)

    } catch (err) {
      setError(
        err.message || 'Unable to connect to the PlaceIQ backend.'
      )
    } finally {
      setLoading(false)
    }
  }

  function handleRemove() {
    setResume(null)
    setResult(null)
    setError('')

    const input = document.getElementById('resume-upload')

    if (input) {
      input.value = ''
    }
  }

  return (
    <div className="resume-page">

      <aside className="resume-sidebar">
        <div className="resume-brand">PlaceIQ.</div>

        <p className="resume-sidebar-label">
          STUDENT WORKSPACE
        </p>

        <nav className="resume-navigation">
          <a href="/dashboard">⌂ Dashboard</a>

          <a href="/profile">♙ My Profile</a>

          <a href="/mock-tests">✧ AI Mock Tests</a>

          <a href="/resume-analyzer" className="active">
            ◇ Resume Analyzer
          </a>

          <a href="/opportunities">↗ Opportunities</a>

          <a href="/applications">▤ Applications</a>
        </nav>

        <a
          href="/login"
          className="resume-logout"
          onClick={() => {
            sessionStorage.removeItem('access_token')
            sessionStorage.removeItem('user_role')
          }}
        >
          Logout ↗
        </a>
      </aside>

      <main className="resume-main">

        <header className="resume-header">
          <span className="resume-eyebrow">
            PLACEMENT PREPARATION
          </span>

          <h1>Resume Analyzer</h1>

          <p>
            Build a stronger resume and take the next step towards your career.
          </p>
        </header>

        <section className="resume-banner">
          <span className="resume-banner-label">
            ✧ YOUR CAREER PROFILE
          </span>

          <h2>Make your resume stand out.</h2>

          <p>
            Upload your resume to prepare for placement opportunities.
            Get useful feedback on your skills and resume content.
          </p>
        </section>

        <section className="resume-upload-section">

          <div className="resume-section-heading">
            <div>
              <span className="resume-eyebrow">
                GET STARTED
              </span>

              <h2>Upload Your Resume</h2>

              <p>
                Choose your latest resume in PDF or DOCX format.
              </p>
            </div>
          </div>

          <div className="resume-upload-card">

            <div className="resume-upload-icon">⇧</div>

            <h3>Upload your resume</h3>

            <p>
              PDF or DOCX · Maximum file size 5 MB
            </p>

            <input
              type="file"
              id="resume-upload"
              accept=".pdf,.docx"
              onChange={handleFileChange}
              hidden
            />

            <label
              htmlFor="resume-upload"
              className="resume-upload-button"
            >
              Choose File
            </label>

            {resume && (
              <div className="resume-file-card">

                <span className="resume-file-icon">
                  ▤
                </span>

                <div className="resume-file-info">
                  <strong>{resume.name}</strong>

                  <span>
                    {(resume.size / 1024 / 1024).toFixed(2)} MB
                  </span>
                </div>

                <button
                  type="button"
                  className="resume-remove"
                  onClick={handleRemove}
                >
                  Remove
                </button>

              </div>
            )}

            {error && (
              <p className="resume-error">
                {error}
              </p>
            )}

            <button
              type="button"
              className="resume-analyze-button"
              onClick={handleAnalyze}
              disabled={!resume || loading}
            >
              {loading
                ? 'Analyzing Resume...'
                : 'Analyze Resume ↗'}
            </button>

          </div>
        </section>

        {result && (
          <section className="resume-results">

            <div className="resume-section-heading">
              <div>
                <span className="resume-eyebrow">
                  ANALYSIS COMPLETE
                </span>

                <h2>Your Resume Results</h2>

                <p>
                  Resume analyzed successfully for {result.student}.
                </p>
              </div>
            </div>

            <div className="resume-feature-grid">

              <article className="resume-feature-card">
                <span>▤</span>

                <h3>Word Count</h3>

                <p>
                  {result.word_count} words detected.
                </p>
              </article>

              <article className="resume-feature-card">
                <span>✧</span>

                <h3>Detected Skills</h3>

                <p>
                  {result.detected_skills?.length || 0} skills identified.
                </p>
              </article>

              <article className="resume-feature-card">
                <span>◇</span>

                <h3>Resume Sections</h3>

                <p>
                  {result.present_sections?.length || 0} sections identified.
                </p>
              </article>

            </div>

            <div className="resume-result-card">
              <h3>Skills Detected</h3>

              <div className="resume-skills-list">
                {result.detected_skills?.length > 0 ? (
                  result.detected_skills.map((skill, index) => (
                    <span key={index}>
                      {skill}
                    </span>
                  ))
                ) : (
                  <p>No skills detected.</p>
                )}
              </div>
            </div>

            <div className="resume-result-card">
              <h3>Present Sections</h3>

              <ul>
                {result.present_sections?.map((section, index) => (
                  <li key={index}>
                    ✓ {section}
                  </li>
                ))}
              </ul>
            </div>

            <div className="resume-result-card">
              <h3>Missing Sections</h3>

              {result.missing_sections?.length > 0 ? (
                <ul>
                  {result.missing_sections.map((section, index) => (
                    <li key={index}>
                      • {section}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>
                  All checked resume sections are present.
                </p>
              )}
            </div>

            <div className="resume-result-card">
              <h3>Improvement Suggestions</h3>

              <ul>
                {result.suggestions?.map((suggestion, index) => (
                  <li key={index}>
                    {suggestion}
                  </li>
                ))}
              </ul>
            </div>

            <p className="resume-analysis-note">
              Analysis type: {result.analysis_type}
            </p>

          </section>
        )}

        <section className="resume-features">

          <div className="resume-section-heading">
            <div>
              <span className="resume-eyebrow">
                WHAT YOU WILL GET
              </span>

              <h2>Resume Insights</h2>

              <p>
                Understand the areas that can be improved.
              </p>
            </div>
          </div>

          <div className="resume-feature-grid">

            <article className="resume-feature-card">
              <span>✧</span>

              <h3>Skills Detection</h3>

              <p>
                Identify technical and professional skills mentioned in your resume.
              </p>
            </article>

            <article className="resume-feature-card">
              <span>◇</span>

              <h3>Strengths</h3>

              <p>
                Discover the strong points in your resume.
              </p>
            </article>

            <article className="resume-feature-card">
              <span>↗</span>

              <h3>Improvement Tips</h3>

              <p>
                Get suggestions to improve your resume content.
              </p>
            </article>

          </div>
        </section>

        <p className="resume-footer">
          PlaceIQ · Your journey towards a successful career.
        </p>

      </main>
    </div>
  )
}

export default ResumeAnalyzer