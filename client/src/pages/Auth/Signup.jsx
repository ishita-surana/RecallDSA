import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, User, Brain, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'

export default function Signup() {
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signup } = useAuth()
  const navigate = useNavigate()

  const validate = () => {
    const e = {}
    if (form.username.length < 3) e.username = 'Username must be at least 3 characters'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Please enter a valid email'
    if (form.password.length < 6) e.password = 'Password must be at least 6 characters'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')
    if (!validate()) return
    setLoading(true)
    try {
      await signup(form.username, form.email, form.password)
      navigate('/')
    } catch (err) {
      setServerError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }))

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-50 dark:bg-surface-950 p-6">
      <div className="w-full max-w-md space-y-6 animate-slide-up">
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <Brain size={16} className="text-white" />
          </div>
          <span className="text-sm font-semibold text-surface-900 dark:text-surface-100">DSA Revision AI</span>
        </div>

        <div>
          <h1 className="text-2xl font-bold text-surface-900 dark:text-surface-100">Create your account</h1>
          <p className="mt-1 text-sm text-surface-500 dark:text-surface-400">
            Start your AI-powered DSA revision journey today
          </p>
        </div>

        {serverError && (
          <div className="px-4 py-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-400">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Username"
            type="text"
            placeholder="yourname"
            value={form.username}
            onChange={set('username')}
            leftIcon={<User size={15} />}
            error={errors.username}
            hint="Letters, numbers, underscores only"
            required
            autoFocus
          />
          <Input
            label="Email address"
            type="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={set('email')}
            leftIcon={<Mail size={15} />}
            error={errors.email}
            required
          />
          <Input
            label="Password"
            type={showPass ? 'text' : 'password'}
            placeholder="At least 6 characters"
            value={form.password}
            onChange={set('password')}
            leftIcon={<Lock size={15} />}
            rightIcon={
              <button type="button" onClick={() => setShowPass((p) => !p)} className="focus:outline-none">
                {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            }
            error={errors.password}
            required
          />

          <p className="text-xs text-surface-400 dark:text-surface-500">
            You can link your LeetCode and GeeksForGeeks usernames after signing up in Settings.
          </p>

          <Button type="submit" className="w-full" size="lg" loading={loading}>
            {loading ? 'Creating account...' : 'Create account'}
          </Button>
        </form>

        <p className="text-center text-sm text-surface-500 dark:text-surface-400">
          Already have an account?{' '}
          <Link to="/login" className="text-blue-600 dark:text-blue-400 font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
