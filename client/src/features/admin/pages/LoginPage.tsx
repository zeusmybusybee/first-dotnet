import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'

function Logo() {
  return (
    <div className="flex items-center gap-2 text-[#F6F5EC]">
      <svg width="30" height="30" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <circle cx="16" cy="16" r="5" />
        <path d="M16 3v3M16 26v3M3 16h3M26 16h3M6.8 6.8l2.1 2.1M23.1 23.1l2.1 2.1M6.8 25.2l2.1-2.1M23.1 8.9l2.1-2.1" />
      </svg>
      <span className="text-2xl font-semibold tracking-tight">daylight</span>
    </div>
  )
}

function Sunrise() {
  return (
    <div className="pointer-events-none absolute bottom-0 left-0 hidden h-[290px] w-[600px] lg:block">
      <svg viewBox="0 0 600 290" className="absolute inset-0 h-full w-full" fill="none">
        {[150, 190, 230, 270].map((r) => (
          <circle key={r} cx="222" cy="290" r={r} stroke="#4C6B5E" strokeWidth="1" />
        ))}
        <path d="M112 290a110 110 0 0 1 220 0Z" fill="#DCE6B8" />
      </svg>
      <div className="absolute bottom-[118px] left-[350px] rounded-full bg-[#2D4B40] px-5 py-3 text-sm text-[#E9EEDD]">
        A little sunshine, every day.
      </div>
    </div>
  )
}

export function LoginPage() {
    
  const { user, login } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(false) // UI only for now
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate to="/admin" replace />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const ok = await login(email.trim(), password)
    setLoading(false)
    if (ok) navigate('/admin')
    else setError('Invalid email or password.')
  }

  const inputClass =
    'h-[52px] w-full rounded-xl border border-[#DCE0D2] bg-white px-4 text-[15px] text-[#1F3A30] outline-none placeholder:text-[#8A958E] focus:border-[#2F5D45] focus:ring-2 focus:ring-[#2F5D45]/20'

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#213B32] font-sans text-[#F6F5EC]">
      <div className="mx-auto grid min-h-screen max-w-[1240px] grid-rows-[auto_1fr_auto] px-6 sm:px-10 lg:px-16">
        {/* header */}
        <header className="pt-10">
          <Logo />
        </header>

        {/* main */}
        <main className="grid items-center gap-12 py-10 lg:grid-cols-2">
          {/* left copy */}
          <section className="hidden lg:block">
            <p className="mb-6 text-[11px] font-medium tracking-wide text-[#D4DCC6] uppercase">
              Your own little daily ritual
            </p>
            <h1 className="max-w-[420px] text-[64px] leading-[1.05] font-semibold tracking-tight">
              Make room for a brighter day.
            </h1>
            <p className="mt-8 max-w-[360px] text-lg leading-relaxed text-[#D4DCC6]">
              A thoughtful start. A calmer outlook. Pick up right where you left off.
            </p>
          </section>

          {/* card */}
          <section className="w-full justify-self-center rounded-[28px] bg-[#FAFAF5] p-8 text-[#1F3A30] shadow-xl sm:p-9 lg:max-w-[452px] lg:justify-self-end">
            <p className="text-[11px] font-semibold tracking-wide text-[#2F5D45] uppercase">Welcome back</p>
            <h2 className="mt-3 text-[28px] leading-tight font-semibold tracking-tight">Make yourself at home.</h2>
            <p className="mt-3 text-[15px] text-[#6B766F]">Log in to your Daylight account.</p>

            <form onSubmit={submit} className="mt-8 flex flex-col gap-5">
              {error && (
                <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {error}
                </div>
              )}

              <label className="flex flex-col gap-2 text-sm font-medium">
                Email address
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={inputClass}
                />
              </label>

              <label className="flex flex-col gap-2 text-sm font-medium">
                Password
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className={`${inputClass} pr-16`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute top-1/2 right-4 -translate-y-1/2 text-[13px] font-semibold text-[#2F5D45] hover:underline"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </label>

              <div className="flex items-center justify-between text-[13px]">
                <label className="flex cursor-pointer items-center gap-2 text-[#6B766F]">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="size-4 rounded border-[#C9CFC2] accent-[#213B32]"
                  />
                  Remember me
                </label>
                <button type="button" className="font-semibold text-[#2F5D45] hover:underline">
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="h-[52px] w-full rounded-xl bg-[#213B32] text-[15px] font-semibold text-white transition hover:bg-[#1A2F28] disabled:opacity-60"
              >
                {loading ? 'Logging in…' : 'Log in'}
              </button>

              <button
                type="button"
                className="h-[52px] w-full rounded-xl border border-[#D3D8CB] bg-[#FAFAF5] text-[15px] font-medium text-[#1F3A30] transition hover:bg-white"
              >
                Email me a sign-in link
              </button>
            </form>

            <p className="mt-7 text-center text-[13px] text-[#6B766F]">
              New here? <span className="font-semibold text-[#2F5D45]">Create an account</span>
            </p>
          </section>
        </main>

        {/* footer */}
        <footer className="flex items-center justify-between pb-6 text-xs text-[#D4DCC6]">
          <span>© 2026 Daylight</span>
          <div className="flex gap-8">
            <a href="#" className="hover:text-white">Privacy</a>
            <a href="#" className="hover:text-white">Terms</a>
          </div>
        </footer>
      </div>

      <Sunrise />
    </div>
  )
}