'use client'
import { useState } from 'react'
import { getSupabaseClient } from '@/lib/supabase'
import { upsertProfile } from '@/lib/data/profile'
import { DEFAULT_LOCATION } from '@/lib/geo'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const router = useRouter()

  // Every authenticated volunteer needs a row in `profiles` — applications and saved
  // opportunities both have a foreign key into it, and nothing creates that row
  // automatically on signup. Upsert is idempotent, so calling it on every successful
  // login/signup (not just the first) is the simplest way to guarantee it exists.
  async function ensureProfile(userId: string) {
    await upsertProfile(userId, {
      audienceMode: 'volunteer',
      radiusKm: 5,
      city: DEFAULT_LOCATION.city,
      lat: DEFAULT_LOCATION.lat,
      lng: DEFAULT_LOCATION.lng,
    })
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setNotice(null)
    const supabase = getSupabaseClient()

    const { data, error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setError(error.message)
    } else if (data.user) {
      await ensureProfile(data.user.id)
      router.push('/dashboard')
    }

    setLoading(false)
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setNotice(null)
    const supabase = getSupabaseClient()

    const { data, error } = await supabase.auth.signUp({ email, password })

    if (error) {
      setError(error.message)
    } else if (data.session && data.user) {
      // No email confirmation required on this project — already signed in.
      await ensureProfile(data.user.id)
      router.push('/dashboard')
    } else {
      setNotice('Check your email to confirm your account, then log in.')
    }

    setLoading(false)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-page px-6">
      <form
        onSubmit={handleLogin}
        className="flex w-full max-w-sm flex-col gap-3.5 rounded-card border border-border bg-surface p-8"
      >
        <h1 className="mb-1 font-display text-2xl font-semibold text-text">Welcome back</h1>
        <p className="mb-2 text-[13px] text-text-muted">Log in, or sign up if you&apos;re new here.</p>

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="rounded-pill border border-border bg-page px-[18px] py-[11px] text-[13.5px] text-text placeholder:text-text-muted focus:border-border-hover focus:outline-none"
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="rounded-pill border border-border bg-page px-[18px] py-[11px] text-[13.5px] text-text placeholder:text-text-muted focus:border-border-hover focus:outline-none"
          required
        />

        {error && <p className="text-xs font-semibold text-primary">{error}</p>}
        {notice && <p className="text-xs font-semibold text-accent">{notice}</p>}

        <button
          type="submit"
          disabled={loading}
          className="mt-1 rounded-pill bg-primary py-[11px] text-[13px] font-bold text-on-primary transition-colors hover:bg-primary-hover disabled:opacity-60"
        >
          {loading ? 'Loading…' : 'Log in'}
        </button>
        <button
          type="button"
          onClick={handleSignup}
          disabled={loading}
          className="rounded-pill border border-border py-[11px] text-[13px] font-bold text-text-secondary transition-colors hover:border-border-hover disabled:opacity-60"
        >
          Sign up
        </button>
      </form>
    </div>
  )
}
