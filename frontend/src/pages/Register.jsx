import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import toast from 'react-hot-toast'

const Register = () => {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [role, setRole] = useState('team_member')
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const { darkMode, toggleDarkMode } = useTheme()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name || !email || !password || !confirmPassword) {
      toast.error('Please fill in all fields')
      return
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match')
      return
    }
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters')
      return
    }
    setLoading(true)
    try {
      await register(name, email, password, role)
      toast.success('Registration successful!')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  const bg = darkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50'
  const cardBg = darkMode ? 'bg-gray-800/90' : 'bg-white'
  const textColor = darkMode ? 'text-white' : 'text-gray-800'
  const textColorSub = darkMode ? 'text-gray-300' : 'text-gray-600'
  const inputBg = darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-800'

  return (
    <div className={`min-h-screen flex items-center justify-center ${bg} p-4`}>
      <button
        onClick={toggleDarkMode}
        className="absolute top-4 right-4 p-3 rounded-xl shadow"
      >
        {darkMode ? '☀️' : '🌙'}
      </button>

      <div className={`${cardBg} max-w-md w-full rounded-2xl shadow-2xl p-8`}>
        <h2 className={`text-3xl font-bold text-center ${textColor} mb-2`}>
          Task Manager
        </h2>
        <h3 className={`text-xl text-center ${textColorSub} mb-6`}>
          Create Account
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={`block ${textColorSub} text-sm font-medium mb-1`}>
              Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={`w-full px-4 py-3 rounded-xl border ${inputBg}`}
              placeholder="Enter your name"
            />
          </div>

          <div>
            <label className={`block ${textColorSub} text-sm font-medium mb-1`}>
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`w-full px-4 py-3 rounded-xl border ${inputBg}`}
              placeholder="Enter your email"
            />
          </div>

          <div>
            <label className={`block ${textColorSub} text-sm font-medium mb-1`}>
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`w-full px-4 py-3 rounded-xl border ${inputBg}`}
              placeholder="Create a password"
            />
          </div>

          <div>
            <label className={`block ${textColorSub} text-sm font-medium mb-1`}>
              Confirm Password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={`w-full px-4 py-3 rounded-xl border ${inputBg}`}
              placeholder="Confirm your password"
            />
          </div>

          <div>
            <label className={`block ${textColorSub} text-sm font-medium mb-1`}>
              Role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className={`w-full px-4 py-3 rounded-xl border ${inputBg}`}
            >
              <option value="team_member">Team Member</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-4 rounded-xl transition-all disabled:opacity-50"
          >
            {loading ? 'Creating account...' : 'Register'}
          </button>
        </form>

        <p className={`mt-6 text-center ${textColorSub}`}>
          Already have an account?{' '}
          <Link to="/login" className="text-blue-500 hover:text-blue-600 font-medium">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Register