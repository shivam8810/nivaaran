'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import {
  Home, Map, PlusCircle, ClipboardList, Bell, User,
  LayoutDashboard, ListTodo, BarChart3, LogOut, Menu, X, ChevronDown
} from 'lucide-react'
import { clsx } from 'clsx'
import { useAuthStore } from '../store/auth'
import { Avatar, Badge } from './ui'
import { notificationsApi } from '../lib/api'
import Logo from './Logo'

const citizenNav = [
  { href: '/citizen', label: 'Home', icon: Home },
  { href: '/citizen/report', label: 'Report Issue', icon: PlusCircle },
  { href: '/citizen/my-reports', label: 'My Reports', icon: ClipboardList },
  { href: '/public-portal', label: 'Map', icon: Map },
]

const authorityNav = [
  { href: '/authority', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/authority/issues', label: 'Issue Queue', icon: ListTodo },
  { href: '/authority/analytics', label: 'Analytics', icon: BarChart3 },
]

export function Navbar() {
  const { user, logout } = useAuthStore()
  const pathname = usePathname()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const [profileOpen, setProfileOpen] = useState(false)

  const navItems = user?.role === 'CITIZEN' ? citizenNav :
    (user?.role === 'OFFICER' || user?.role === 'ADMIN') ? authorityNav : []

  useEffect(() => {
    if (user) {
      notificationsApi.list()
        .then((res) => setUnreadCount(res.data.filter((n: any) => !n.read).length || 0))
        .catch(() => { })
    }
  }, [user])

  const handleLogout = async () => {
    await logout()
    router.push('/auth/login')
  }

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center">
            <Logo className="h-8" />
          </Link>

          {/* Desktop Nav */}
          {user && (
            <div className="hidden md:flex items-center gap-1">
              {navItems.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className={clsx(
                    'flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all',
                    pathname === href || pathname.startsWith(href + '/')
                      ? 'bg-civic-50 text-civic-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              ))}
            </div>
          )}

          {/* Right section */}
          <div className="flex items-center gap-2">
            {user ? (
              <>
                {/* Notifications */}
                <Link
                  href={user.role === 'CITIZEN' ? '/citizen/notifications' : '/authority'}
                  className="relative p-2 rounded-xl text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-all"
                >
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 h-4 w-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Link>

                {/* Profile dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setProfileOpen(!profileOpen)}
                    className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl hover:bg-gray-100 transition-all"
                  >
                    <Avatar name={user.name} src={user.avatar} size="sm" />
                    <span className="hidden sm:block text-sm font-medium text-gray-700">{user.name.split(' ')[0]}</span>
                    <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
                  </button>

                  {profileOpen && (
                    <div className="absolute right-0 mt-1 w-52 bg-white rounded-2xl border border-gray-100 shadow-lg p-1 z-50">
                      <div className="px-3 py-2 mb-1">
                        <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                        <p className="text-xs text-gray-500">{user.email}</p>
                        <Badge className="mt-1 bg-civic-50 text-civic-700">{user.role}</Badge>
                      </div>
                      <div className="border-t border-gray-100 mt-1 pt-1">
                        {user.role === 'CITIZEN' && (
                          <Link href="/citizen/profile" className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-xl" onClick={() => setProfileOpen(false)}>
                            <User className="h-4 w-4" />
                            Profile
                          </Link>
                        )}
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-xl"
                        >
                          <LogOut className="h-4 w-4" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/auth/login" className="text-sm font-medium text-gray-600 hover:text-gray-900 px-3 py-2">Sign In</Link>
                <Link href="/auth/register" className="text-sm font-semibold bg-civic-600 text-white px-4 py-2 rounded-xl hover:bg-civic-700 transition-all">
                  Get Started
                </Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            {user && (
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="md:hidden p-2 rounded-xl text-gray-500 hover:bg-gray-100"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            )}
          </div>
        </div>

        {/* Mobile nav */}
        {mobileOpen && user && (
          <div className="md:hidden pb-4 border-t border-gray-100 pt-3 animate-slide-up">
            {navItems.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className={clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium mb-1',
                  pathname === href ? 'bg-civic-50 text-civic-700' : 'text-gray-600'
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  )
}
