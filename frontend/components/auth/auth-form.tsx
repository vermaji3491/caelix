'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { CtaButton } from '@/components/shared/cta'
import { Field, inputClass } from '@/components/shared/page-header'

export function AuthForm({ mode }: { mode: 'login' | 'signup' }) {
  const router = useRouter()
  const isSignup = mode === 'signup'
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        router.push('/dashboard')
      }}
      className="flex flex-col gap-5"
    >
      {isSignup && (
        <Field label="Full name" id="a-name">
          <input id="a-name" required autoComplete="name" className={inputClass} />
        </Field>
      )}
      <Field label="Email" id="a-email">
        <input id="a-email" type="email" required autoComplete="email" className={inputClass} placeholder="you@example.com" />
      </Field>
      <Field label="Password" id="a-pass" hint={isSignup ? 'At least 8 characters.' : undefined}>
        <input
          id="a-pass"
          type="password"
          required
          minLength={8}
          autoComplete={isSignup ? 'new-password' : 'current-password'}
          className={inputClass}
        />
      </Field>
      {!isSignup && (
        <p className="-mt-2 self-end text-right text-xs text-muted-foreground">
          Password recovery is unavailable in this prototype.
        </p>
      )}
      <CtaButton type="submit" size="lg" className="w-full">
        {isSignup ? 'Create account' : 'Sign in'}
      </CtaButton>
      <p className="rounded-xl bg-secondary px-4 py-3 text-xs leading-relaxed text-muted-foreground">
        Prototype: authentication isn’t connected. Submitting opens the demo dashboard.
      </p>
      <p className="text-center text-sm text-muted-foreground">
        {isSignup ? 'Already have an account? ' : 'New to Nimantra? '}
        <Link href={isSignup ? '/login' : '/signup'} className="font-medium text-primary underline-offset-4 hover:underline">
          {isSignup ? 'Sign in' : 'Create an account'}
        </Link>
      </p>
    </form>
  )
}
