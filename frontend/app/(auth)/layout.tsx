import Image from 'next/image'
import { Logo } from '@/components/brand/logo'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <div className="flex flex-col px-6 py-8 md:px-12">
        <Logo />
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">{children}</div>
      </div>
      <div className="relative hidden lg:block">
        <Image src="/images/hero.webp" alt="" fill preload loading="eager" sizes="50vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 to-transparent" />
        <blockquote className="absolute inset-x-12 bottom-12 flex flex-col gap-3 text-background">
          <p className="font-serif text-4xl leading-tight italic text-balance">“An invitation is the first chapter of the celebration.”</p>
          <footer className="text-sm text-background/70">— The Nimantra studio</footer>
        </blockquote>
      </div>
    </main>
  )
}
