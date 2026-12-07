import type { ReactNode } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

type IconProps = { className?: string }

const LeafIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M5 19c0-8 5-14 15-14 0 10-6 15-13 15-1 0-2 0-2-1z" />
  </svg>
)
const ChartIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
  </svg>
)
const LogoutIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9" />
  </svg>
)

function NavItem({ to, active, icon, children }: {
  to: string
  active: boolean
  icon: ReactNode
  children: ReactNode
}) {
  return (
    <Link
      to={to}
      aria-current={active ? 'page' : undefined}
      className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-white ${
        active
          ? 'bg-white/15 text-white'
          : 'text-green-100/80 hover:bg-white/10 hover:text-white'
      }`}
    >
      {icon}
      {children}
    </Link>
  )
}

export default function Layout() {
  const { user, signOut } = useAuth()
  const { pathname } = useLocation()

  // "Gardens" stays highlighted on the garden detail pages too.
  const gardensActive = pathname === '/' || pathname.startsWith('/gardens')
  const dashboardActive = pathname.startsWith('/dashboard')
  const initial = (user?.email ?? '?').charAt(0).toUpperCase()

  return (
    <div className="flex min-h-screen flex-col bg-green-50">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-green-900"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b border-white/10 bg-green-950/90 text-white backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-white">
            <span
              className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm"
              style={{ backgroundImage: 'linear-gradient(135deg, #2D6A4F, #52B788)' }}
            >
              <LeafIcon className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold tracking-tight">AgroSense</span>
          </Link>

          <nav aria-label="Main" className="order-last flex w-full gap-1 sm:order-none sm:w-auto">
            <NavItem to="/dashboard" active={dashboardActive} icon={<ChartIcon className="h-4 w-4" />}>
              Dashboard
            </NavItem>
            <NavItem to="/" active={gardensActive} icon={<LeafIcon className="h-4 w-4" />}>
              Gardens
            </NavItem>
          </nav>

          <div className="ml-auto flex items-center gap-3">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-green-200 text-sm font-bold text-green-950"
              >
                {initial}
              </span>
              <span className="hidden max-w-[180px] truncate text-sm text-green-100 md:block" title={user?.email}>
                {user?.email}
              </span>
            </div>
            <button
              onClick={signOut}
              className="flex items-center gap-2 rounded-lg border border-white/20 px-3 py-1.5 text-sm font-medium transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white"
              aria-label="Log out"
            >
              <LogoutIcon className="h-4 w-4" />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </div>
        </div>
      </header>

      <main id="content" className="flex-1">
        <Outlet />
      </main>

      <footer className="px-4 py-6 text-center text-xs text-green-900/60">
        AgroSense, smart plant monitoring
      </footer>
    </div>
  )
}