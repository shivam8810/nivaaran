'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Mail, Lock, Eye, EyeOff } from 'lucide-react'
import { useAuthStore } from '../../../store/auth'
import { Button, Input } from '../../../components/ui'
import Logo from '../../../components/Logo'
import toast from 'react-hot-toast'
import { authApi } from '../../../lib/api'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const { login, isLoading } = useAuthStore()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    useAuthStore.setState({ isLoading: true })
    try {
      const response = await authApi.login(email, password)
      const { user: userData, token } = response.data
      if (typeof window !== 'undefined') {
        localStorage.setItem('token', token)
      }
      useAuthStore.setState({ user: userData, accessToken: token, refreshToken: null, isLoading: false })
      const name = userData?.name?.split(' ')[0] || 'there'
      if (userData?.role === 'ADMIN') {
        router.push('/admin')
      } else if (userData?.role === 'OFFICER') {
        router.push('/authority')
      } else {
        router.push('/citizen')
      }
      toast.success(`Welcome back, ${name}!`)
    } catch (err: any) {
      setError(err?.response?.data?.error || err?.response?.data?.errors?.[0]?.msg || 'Invalid email or password')
    } finally {
      useAuthStore.setState({ isLoading: false })
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#1a205a] to-blue-950 p-16 flex-col justify-between">
        <Link href="/" className="inline-block bg-white/10 p-4 rounded-2xl backdrop-blur-sm w-fit">
          <Logo className="h-10" dark={true} />
        </Link>
        <div>
          <h2 className="font-display text-4xl font-extrabold text-white leading-tight mb-6">
            Make your city better, one report at a time.
          </h2>
          <div className="space-y-4">
            {['Report issues in 30 seconds', 'AI-powered auto-categorization', 'Real-time status updates', 'Full transparency portal'].map(item => (
              <div key={item} className="flex items-center gap-3 text-civic-200">
                <div className="w-5 h-5 rounded-full bg-[#15803d]/20 flex items-center justify-center flex-shrink-0">
                  <div className="w-2 h-2 bg-[#15803d] rounded-full" />
                </div>
                <span className="text-blue-100">{item}</span>
              </div>
            ))}
          </div>
        </div>
        <p className="text-blue-200/60 text-sm">© 2025 Nivaaran</p>
      </div>

      {/* Right panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <h1 className="font-display text-3xl font-extrabold text-gray-900 mb-2">Sign In</h1>
            <p className="text-gray-500">Welcome back. Enter your credentials to continue.</p>
          </div>

          {/* Demo credentials hint */}
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-6 text-sm">
            <p className="font-semibold text-amber-800 mb-1">Demo credentials:</p>
            <p className="text-amber-700">Citizen: <code>john@example.com</code> / <code>citizen123</code></p>
            <p className="text-amber-700">Officer: <code>kim@civic.gov</code> / <code>officer123</code></p>
            <p className="text-amber-700">Admin: <code>admin@civic.gov</code> / <code>admin123</code></p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Email address"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              icon={<Mail className="h-4 w-4" />}
              required
            />

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-gray-200 pl-10 pr-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-civic-500 focus:border-transparent"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" size="lg" loading={isLoading}>
              Sign In
            </Button>
          </form>

          <p className="text-center mt-6 text-sm text-gray-500">
            Don't have an account?{' '}
            <Link href="/auth/register" className="text-[#f97316] font-semibold hover:text-orange-700">
              Create one free
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
