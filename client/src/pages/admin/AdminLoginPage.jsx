import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { loginAdmin } from '../../services/admin/authService'
import './AdminLoginPage.css'

function AdminLoginPage() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    setError('')
    setLoading(true)

    try {
      await loginAdmin(formData)
      navigate('/admin', { replace: true })
    } catch (error) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="admin-login-page">
      <div className="admin-login-card">
        <Link to="/" className="admin-login-brand">
          <span>NEXORA</span>
          <small>PROPERTIES</small>
        </Link>

        <div className="admin-login-heading">
          <span className="admin-login-eyebrow">
            ADMINISTRATOR PORTAL
          </span>

          <h1>Welcome back.</h1>

          <p>
            Sign in to access your NEXORA property management dashboard.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="admin-form-group">
            <label htmlFor="email">EMAIL ADDRESS</label>

            <input
              id="email"
              name="email"
              type="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              autoComplete="username"
              required
            />
          </div>

          <div className="admin-form-group">
            <label htmlFor="password">PASSWORD</label>

            <input
              id="password"
              name="password"
              type="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              autoComplete="current-password"
              required
            />
          </div>

          {error && (
            <div className="admin-login-error" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="admin-login-button"
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="admin-login-footer">
          <span>SECURE ADMINISTRATOR ACCESS</span>
          <Link to="/">Return to website</Link>
        </div>
      </div>
    </main>
  )
}

export default AdminLoginPage