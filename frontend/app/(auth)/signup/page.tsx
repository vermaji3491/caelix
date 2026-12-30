import type { Metadata } from 'next'
import { AuthForm } from '@/components/auth/auth-form'

export const metadata: Metadata = { title: 'Create account' }

export default function SignupPage() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-5xl font-medium">Create your account</h1>
        <p className="text-muted-foreground">Save drafts, manage guests and publish when you’re ready.</p>
      </div>
      <AuthForm mode="signup" />
    </div>
  )
}
