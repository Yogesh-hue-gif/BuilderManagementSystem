import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Register.css'

export default function Register() {
  const { user, registerBuilder, signOut } = useAuth()
  const [companyName, setCompanyName] = useState('')
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!companyName.trim()) {
      setError('Company Name is required')
      return
    }

    setLoading(true)
    setError(null)

    try {
      await registerBuilder(companyName.trim(), phone.trim())
      navigate('/dashboard', { replace: true })
    } catch (err) {
      console.error(err)
      setError(err.message || 'An error occurred during registration. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleSignOut = async () => {
    await signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="register-page">
      <div className="register-card">
        <div className="register-brand">
          <div className="register-logo" aria-hidden="true">
            BMS
          </div>
          <h1>Builder Registration</h1>
          <p className="register-subtitle">
            Welcome, {user?.email}! Complete your profile to set up your builder workspace.
          </p>
        </div>

        {error && (
          <div className="register-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="register-form">
          <div className="form-group">
            <label htmlFor="companyName">Company Name *</label>
            <input
              type="text"
              id="companyName"
              placeholder="e.g. Apex Developments"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="phone">Phone Number</label>
            <input
              type="tel"
              id="phone"
              placeholder="e.g. +1 (555) 019-2834"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            className="submit-button"
            disabled={loading}
          >
            {loading ? 'Creating Profile...' : 'Complete Registration'}
          </button>
        </form>

        <div className="register-footer">
          <button
            type="button"
            className="link-button"
            onClick={handleSignOut}
            disabled={loading}
          >
            Use a different account? Logout
          </button>
        </div>
      </div>
    </div>
  )
}
