import React from 'react'
import { useNavigate } from 'react-router-dom'

export default function Home() {
  const navigate = useNavigate()

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="title">Hexagon Quiz Application</div>
        <div className="top-actions">
          <button className="btn-ghost" onClick={() => navigate('/login')}>Login</button>
          <button className="btn-primary" onClick={() => navigate('/signup')}>Sign up</button>
        </div>
      </header>

      <div className="page-body">
        <div className="left-column" />

        <div className="center-column">
          <div className="card">
            <h1>Tech Quiz Master</h1>
            <p style={{ color: 'var(--muted)' }}>
              Test your knowledge & improve skills. Select a technology, choose a level and start learning with instant feedback and performance tracking.
            </p>

            <div style={{ display: 'flex', gap: 12, marginTop: 18 }}>
              <div style={{ flex: 1, padding: 12, borderRadius: 10, background: '#f8fafc', textAlign: 'center' }}>
                <strong>Multiple Technologies</strong>
                <div style={{ color: 'var(--muted)', marginTop: 8 }}>HTML, CSS, JavaScript, React, DSA and more</div>
              </div>
              <div style={{ flex: 1, padding: 12, borderRadius: 10, background: '#f8fafc', textAlign: 'center' }}>
                <strong>Three Difficulty Levels</strong>
                <div style={{ color: 'var(--muted)', marginTop: 8 }}>Basic, Intermediate, Advanced</div>
              </div>
              <div style={{ flex: 1, padding: 12, borderRadius: 10, background: '#f8fafc', textAlign: 'center' }}>
                <strong>Instant Feedback</strong>
                <div style={{ color: 'var(--muted)', marginTop: 8 }}>Detailed results and performance analysis</div>
              </div>
            </div>

            <div style={{ marginTop: 22, textAlign: 'center' }}>
              <button className="btn-primary" onClick={() => navigate('/quiz')}>Get Started</button>
            </div>
          </div>
        </div>

        <div className="right-column" style={{ width: 260 }} />
      </div>
    </div>
  )
}