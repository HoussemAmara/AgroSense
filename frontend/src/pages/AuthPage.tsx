
import { useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { register } from '../api/auth'
import { useAuth } from '../auth/AuthContext'

const LeafIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M5 19c0-8 5-14 15-14 0 10-6 15-13 15-1 0-2 0-2-1z" />
  </svg>
)

const EyeIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
)

const EyeOffIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" />
    <path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c6.5 0 10 7 10 7a15 15 0 0 1-3.1 3.9M6.2 6.2C3.5 8 2 12 2 12s3.5 7 10 7a10 10 0 0 0 4-.8" />
  </svg>
)

export default function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { user, signIn } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to="/" replace />

  const isRegister = mode === 'register'

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setBusy(true)

    try {
      if (isRegister) await register(email, password)
      await signIn(email, password)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F3F8F3] px-4 py-10">

      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-green-200/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-20 h-[30rem] w-[30rem] rounded-full bg-emerald-200/30 blur-3xl" />

      <LeafIcon className="pointer-events-none absolute left-[8%] top-[12%] h-24 w-24 rotate-[-25deg] text-green-800/[0.04]" />
      <LeafIcon className="pointer-events-none absolute bottom-[12%] right-[9%] h-36 w-36 rotate-45 text-green-800/[0.05]" />

      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-[0_20px_70px_-20px_rgba(20,53,42,0.18)] ring-1 ring-green-900/5 md:grid-cols-2">

        {/* Left decorative panel */}
        <section
          className="relative hidden min-h-[600px] flex-col justify-between overflow-hidden p-10 text-white md:flex"
          style={{
            backgroundImage: 'linear-gradient(145deg, #14352A, #1B4332 50%, #40916C)',
          }}
        >
          <LeafIcon className="absolute -right-16 -top-12 h-80 w-80 rotate-12 text-white/[0.07]" />
          <LeafIcon className="absolute -bottom-16 -left-12 h-64 w-64 -rotate-12 text-white/[0.06]" />

          <div className="relative">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
                <LeafIcon className="h-6 w-6" />
              </div>
              <span className="text-xl font-bold tracking-tight">AgroSense</span>
            </div>
          </div>

          <div className="relative max-w-sm">
            <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium tracking-wide text-green-50 backdrop-blur">
              SMART PLANT MONITORING
            </span>

            <h2 className="mt-6 text-4xl font-bold leading-tight tracking-tight">
              Grow smarter.
              <br />
              Care better.
              <br />
              <span className="text-green-200">Naturally.</span>
            </h2>

            <p className="mt-5 text-base leading-relaxed text-green-50/80">
              Keep an eye on your plants, monitor soil moisture, and
              manage your gardens from one simple place.
            </p>

            <div className="mt-8 flex items-center gap-3">
              <div className="flex -space-x-2">
                <div className="h-9 w-9 rounded-full border-2 border-[#24553E] bg-green-200" />
                <div className="h-9 w-9 rounded-full border-2 border-[#24553E] bg-emerald-300" />
                <div className="h-9 w-9 rounded-full border-2 border-[#24553E] bg-lime-200" />
              </div>
              <p className="text-xs text-green-50/80">
                A smarter way to care for your plants
              </p>
            </div>
          </div>

          <div className="relative flex items-center justify-between border-t border-white/15 pt-5 text-xs text-green-50/60">
            <span>AgroSense · Smart Gardening</span>
            <span>Grow with care</span>
          </div>
        </section>

        {/* Authentication form */}
        <section className="flex flex-col justify-center px-6 py-10 sm:px-10 lg:px-14">

          {/* Mobile logo */}
          <div className="mb-9 flex items-center gap-3 md:hidden">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-100 text-green-800">
              <LeafIcon className="h-6 w-6" />
            </div>
            <span className="text-xl font-bold text-green-950">AgroSense</span>
          </div>

          <div className="mb-8">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-green-100 text-green-800">
              <LeafIcon className="h-6 w-6" />
            </div>

            <p className="text-sm font-semibold uppercase tracking-wider text-green-700">
              {isRegister ? 'Get started' : 'Welcome back'}
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-green-950">
              {isRegister ? 'Create your account' : 'Welcome back!'}
            </h1>

            <p className="mt-2 text-sm leading-relaxed text-gray-500">
              {isRegister
                ? 'Create an account to start managing your gardens and plants.'
                : 'Sign in to continue managing your gardens and monitoring your plants.'}
            </p>
          </div>

          <form onSubmit={onSubmit} className="space-y-5">

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Email address
              </label>

              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 hover:border-green-300 focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-600/10"
              />
            </div>

            {/* Password */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block text-sm font-semibold text-gray-700"
                >
                  Password
                </label>
              </div>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                  placeholder="At least 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 pr-12 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 hover:border-green-300 focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-600/10"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 flex items-center px-4 text-gray-400 transition hover:text-green-700"
                >
                  {showPassword
                    ? <EyeOffIcon className="h-5 w-5" />
                    : <EyeIcon className="h-5 w-5" />}
                </button>
              </div>

              {isRegister && (
                <p className="mt-2 text-xs text-gray-400">
                  Your password must contain at least 8 characters.
                </p>
              )}
            </div>

            {/* Error */}
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-800 px-5 py-3.5 font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-green-900 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {busy
                ? 'Please wait…'
                : isRegister
                  ? 'Create account'
                  : 'Sign in'}

              {!busy && <span aria-hidden="true">→</span>}
            </button>
          </form>

          {/* Switch mode */}
          <div className="mt-8 border-t border-gray-100 pt-6 text-center">
            <p className="text-sm text-gray-500">
              {isRegister
                ? 'Already have an account? '
                : "Don't have an account yet? "}

              <Link
                to={isRegister ? '/login' : '/register'}
                className="font-semibold text-green-700 transition hover:text-green-900 hover:underline"
              >
                {isRegister ? 'Sign in' : 'Create account'}
              </Link>
            </p>
          </div>

          <p className="mt-8 text-center text-xs text-gray-400">
            AgroSense · Smart plant monitoring system
          </p>
        </section>
      </div>
    </div>
  )
}
