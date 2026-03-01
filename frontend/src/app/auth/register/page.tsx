'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Mail, Lock, User, Phone } from 'lucide-react'
import { useAuthStore } from '../../../store/auth'
import { Button, Input } from '../../../components/ui'
import Logo from '../../../components/Logo'
import toast from 'react-hot-toast'

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' })
  const [error, setError] = useState('')
  const { register, isLoading } = useAuthStore()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }
    try {
      await register(form.name, form.email, form.password, form.phone || undefined)
      router.push('/citizen')
      toast.success('Account created! Welcome to Nivaaran 🎉')
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Registration failed. Please try again.')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white flex items-center justify-center p-8">
      <div className="w-full max-w-md">
        <Link href="/" className="flex items-center gap-2 font-display font-extrabold text-xl mb-10">
          <Logo className="h-10" />
        </Link>

        <div className="bg-white rounded-3xl border border-gray-100 shadow-xl p-8">
          <h1 className="font-display text-2xl font-extrabold text-gray-900 mb-2">Create your account</h1>
          <p className="text-gray-500 text-sm mb-6">Join thousands of citizens making a difference.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Full name"
              type="text"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder="Alex Kumar"
              icon={<User className="h-4 w-4" />}
              required
            />
            <Input
              label="Email address"
              type="email"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              icon={<Mail className="h-4 w-4" />}
              required
            />
            <Input
              label="Password"
              type="password"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              placeholder="Min. 8 characters"
              icon={<Lock className="h-4 w-4" />}
              required
            />
            <Input
              label="Phone (optional)"
              type="tel"
              value={form.phone}
              onChange={e => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98765 43210"
              icon={<Phone className="h-4 w-4" />}
            />

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full mt-2" size="lg" loading={isLoading}>
              Create Account
            </Button>
          </form>

          <p className="text-center mt-5 text-sm text-gray-500">
            Already have an account?{' '}
            <Link href="/auth/login" className="text-[#f97316] font-semibold hover:text-orange-700">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
