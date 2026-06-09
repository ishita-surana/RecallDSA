import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, Brain, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(form.email, form.password)
      navigate('/')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex bg-surface-50 dark:bg-surface-950">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 bg-white dark:bg-surface-900 border-r border-surface-200 dark:border-surface-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center">
            <Brain size={18} className="text-white" />
          </div>
          <span className="text-base font-semibold text-surface-900 dark:text-surface-100">DSA Revision AI</span>
        </div>

        <div className="space-y-8">
          <div>
            <h2 className="text-3xl font-bold text-surface-900 dark:text-surface-100 leading-tight">
              Revise smarter,<br />not harder.
            </h2>
            <p className="mt-3 text-surface-500 dark:text-surface-400 text-base leading-relaxed">
              Connect your LeetCode and GFG profiles. Get AI-generated revision notes for every problem you've solved.
            </p>
          </div>

          <div className="space-y-4">
            {[
              { title: 'Auto-fetch solved problems', desc: 'LeetCode & GeeksForGeeks integration' },
              { title: 'AI revision notes', desc: 'Pattern, approach, key insight in seconds' },
              { title: 'Spaced repetition', desc: 'Schedule reviews at 1, 7, 30 day intervals' },
            ].map((f) => (
              <div key={f.title} className="flex items-start gap-3">
                <div className="w-5 h-5 mt-0.5 rounded-full bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center flex-shrink-0">
                  <div className="w-2 h-2 rounded-full bg-blue-500" />
                </div>
                <div>
                  <p className="text-sm font-medium text-surface-800 dark:text-surface-200">{f.title}</p>
                  <p className="text-xs text-surface-400 dark:text-surface-500">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-surface-300 dark:text-surface-700">
          © {new Date().getFullYear()} DSA Revision AI. Built for interview prep.
        </p>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md space-y-6 animate-slide-up">
          {/* Mobile logo */}
          <div className="flex lg:hidden items-center gap-2.5 mb-8">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Brain size={16} className="text-white" />
            </div>
            <span className="text-sm font-semibold text-surface-900 dark:text-surface-100">DSA Revision AI</span>
          </div>

          <div>
            <h1 className="text-2xl font-bold text-surface-900 dark:text-surface-100">Welcome back</h1>
            <p className="mt-1 text-sm text-surface-500 dark:text-surface-400">
              Sign in to continue your revision journey
            </p>
          </div>

          {error && (
            <div className="px-4 py-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-400">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email address"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              leftIcon={<Mail size={15} />}
              required
              autoFocus
            />
            <Input
              label="Password"
              type={showPass ? 'text' : 'password'}
              placeholder="Your password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              leftIcon={<Lock size={15} />}
              rightIcon={
                <button type="button" onClick={() => setShowPass((p) => !p)} className="focus:outline-none">
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              }
              required
            />

            <Button type="submit" className="w-full" size="lg" loading={loading}>
              {loading ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>

          <p className="text-center text-sm text-surface-500 dark:text-surface-400">
            Don't have an account?{' '}
            <Link to="/signup" className="text-blue-600 dark:text-blue-400 font-medium hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
