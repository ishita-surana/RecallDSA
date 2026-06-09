import { useState } from 'react'
import { Save, User, Link2, Lock, CheckCircle, AlertCircle, Cookie, ChevronDown, ChevronUp } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { authApi } from '../../api/authApi'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import Card, { CardHeader, CardBody } from '../../components/ui/Card'
import { cn } from '../../utils/helpers'

export default function Settings() {
  const { user, updateUser } = useAuth()
  const { dark, toggleTheme } = useTheme()
  const theme = dark ? 'dark' : 'light'
  const [profiles, setProfiles] = useState({
    leetcode: user?.profiles?.leetcode || '',
    geeksforgeeks: user?.profiles?.geeksforgeeks || '',
    leetcodeSession: user?.profiles?.leetcodeSession || '',
  })
  const [showSessionInstructions, setShowSessionInstructions] = useState(false)
  const [passwords, setPasswords] = useState({ current: '', newPass: '', confirm: '' })
  const [msg, setMsg] = useState({ profiles: '', password: '' })
  const [err, setErr] = useState({ profiles: '', password: '' })
  const [saving, setSaving] = useState({ profiles: false, password: false })

  const showMsg = (key, type, text) => {
    if (type === 'ok') setMsg(p => ({ ...p, [key]: text }))
    else setErr(p => ({ ...p, [key]: text }))
    setTimeout(() => { setMsg(p => ({ ...p, [key]: '' })); setErr(p => ({ ...p, [key]: '' })) }, 4000)
  }

  const saveProfiles = async () => {
    setSaving(p => ({ ...p, profiles: true }))
    try {
      const res = await authApi.updateProfile({ profiles })
      if (updateUser) updateUser(res.data?.user || { ...user, profiles })
      showMsg('profiles', 'ok', 'Profiles updated! Use Sync on the Problems page to fetch your data.')
    } catch (e) { showMsg('profiles', 'err', e.message) }
    finally { setSaving(p => ({ ...p, profiles: false })) }
  }

  const savePassword = async () => {
    if (passwords.newPass !== passwords.confirm) return showMsg('password', 'err', 'Passwords do not match.')
    if (passwords.newPass.length < 6) return showMsg('password', 'err', 'Password must be at least 6 characters.')
    setSaving(p => ({ ...p, password: true }))
    try {
      await authApi.changePassword({ currentPassword: passwords.current, newPassword: passwords.newPass })
      setPasswords({ current: '', newPass: '', confirm: '' })
      showMsg('password', 'ok', 'Password changed successfully.')
    } catch (e) { showMsg('password', 'err', e.message) }
    finally { setSaving(p => ({ ...p, password: false })) }
  }

  return (
    <div className="max-w-2xl space-y-6">
      {/* Profile */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <User size={16} className="text-surface-400" />
            <p className="section-title text-base">Account</p>
          </div>
        </CardHeader>
        <CardBody className="space-y-3">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold text-lg">
              {user?.username?.[0]?.toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-semibold text-surface-800 dark:text-surface-200">{user?.username}</p>
              <p className="text-xs text-surface-400 dark:text-surface-500">{user?.email}</p>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Coding Profiles */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Link2 size={16} className="text-surface-400" />
            <p className="section-title text-base">Coding Profiles</p>
          </div>
          <p className="section-subtitle text-xs mt-0.5">
            Link your accounts to auto-fetch solved problems
          </p>
        </CardHeader>
        <CardBody className="space-y-4">
          <Input label="LeetCode Username" placeholder="e.g. john_doe" value={profiles.leetcode}
            onChange={e => setProfiles(p => ({ ...p, leetcode: e.target.value }))} />
          <Input label="GeeksForGeeks Username" placeholder="e.g. johndoe123" value={profiles.geeksforgeeks}
            onChange={e => setProfiles(p => ({ ...p, geeksforgeeks: e.target.value }))} />

          {/* LeetCode Session Cookie */}
          <div className="rounded-lg border border-amber-200 dark:border-amber-800/50 bg-amber-50 dark:bg-amber-900/10 p-3 space-y-2">
            <button
              onClick={() => setShowSessionInstructions(s => !s)}
              className="flex items-center justify-between w-full text-left"
            >
              <div className="flex items-center gap-2">
                <Cookie size={14} className="text-amber-600 dark:text-amber-400" />
                <span className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                  LeetCode Session Cookie <span className="font-normal text-amber-600 dark:text-amber-500">(optional — unlocks all 500+ problems)</span>
                </span>
              </div>
              {showSessionInstructions
                ? <ChevronUp size={13} className="text-amber-500" />
                : <ChevronDown size={13} className="text-amber-500" />}
            </button>

            {showSessionInstructions && (
              <ol className="text-xs text-amber-700 dark:text-amber-400 space-y-1 pl-1 list-decimal list-inside border-t border-amber-200 dark:border-amber-800/50 pt-2">
                <li>Open <strong>leetcode.com</strong> and log in</li>
                <li>Press <strong>F12</strong> → Application tab → Cookies → leetcode.com</li>
                <li>Find <strong>LEETCODE_SESSION</strong> and copy its value</li>
                <li>Paste it below — it stays private on your account</li>
              </ol>
            )}

            <textarea
              rows={2}
              placeholder="Paste your LEETCODE_SESSION cookie value here..."
              value={profiles.leetcodeSession}
              onChange={e => setProfiles(p => ({ ...p, leetcodeSession: e.target.value }))}
              className="w-full text-xs font-mono px-3 py-2 rounded-md border border-amber-300 dark:border-amber-700 bg-white dark:bg-surface-800 text-surface-800 dark:text-surface-200 placeholder-surface-400 resize-none focus:outline-none focus:ring-1 focus:ring-amber-400"
            />
          </div>

          {msg.profiles && <FeedbackMsg type="ok" text={msg.profiles} />}
          {err.profiles && <FeedbackMsg type="err" text={err.profiles} />}
          <Button onClick={saveProfiles} loading={saving.profiles} size="sm">
            <Save size={13} /> Save Profiles
          </Button>
        </CardBody>

      </Card>

      {/* Appearance */}
      <Card>
        <CardHeader>
          <p className="section-title text-base">Appearance</p>
        </CardHeader>
        <CardBody>
          <div className="flex items-center gap-2">
            {['light', 'dark'].map(t => (
              <button key={t} onClick={() => { if (theme !== t) toggleTheme() }}
                className={cn('flex-1 px-3 py-2 rounded-lg text-xs font-medium border capitalize transition-all',
                  theme === t
                    ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800'
                    : 'bg-white dark:bg-surface-900 text-surface-600 dark:text-surface-400 border-surface-200 dark:border-surface-700 hover:border-surface-300')}>
                {t}
              </button>
            ))}
          </div>
        </CardBody>
      </Card>

      {/* Change Password */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Lock size={16} className="text-surface-400" />
            <p className="section-title text-base">Change Password</p>
          </div>
        </CardHeader>
        <CardBody className="space-y-4">
          <Input label="Current Password" type="password" placeholder="••••••••"
            value={passwords.current} onChange={e => setPasswords(p => ({ ...p, current: e.target.value }))} />
          <Input label="New Password" type="password" placeholder="At least 6 characters"
            value={passwords.newPass} onChange={e => setPasswords(p => ({ ...p, newPass: e.target.value }))} />
          <Input label="Confirm New Password" type="password" placeholder="Repeat new password"
            value={passwords.confirm} onChange={e => setPasswords(p => ({ ...p, confirm: e.target.value }))} />
          {msg.password && <FeedbackMsg type="ok" text={msg.password} />}
          {err.password && <FeedbackMsg type="err" text={err.password} />}
          <Button onClick={savePassword} loading={saving.password} size="sm">
            <Save size={13} /> Update Password
          </Button>
        </CardBody>
      </Card>
    </div>
  )
}

function FeedbackMsg({ type, text }) {
  const ok = type === 'ok'
  return (
    <div className={cn('flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs border animate-fade-in',
      ok ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
         : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800')}>
      {ok ? <CheckCircle size={13} /> : <AlertCircle size={13} />}
      {text}
    </div>
  )
}
