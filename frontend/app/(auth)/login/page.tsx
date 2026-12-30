import type { Metadata } from 'next'
import { AuthForm } from '@/components/auth/auth-form'

export const metadata: Metadata = { title: 'Sign in' }

export default function LoginPage() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-5xl font-medium">Welcome back</h1>
        <p className="text-muted-foreground">Sign in to edit invitations and see RSVPs.</p>
      </div>
      <AuthForm mode="login" />
    </div>
  )
}
