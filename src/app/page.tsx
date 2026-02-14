import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowRight } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'

export default async function Home() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-transparent text-foreground">

      {/* Background Gradients */}
      {/* Background Gradients - Global DarkVeil is in layout */}
      <div className="absolute inset-0 bg-transparent bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />

      <div className="relative z-10 max-w-4xl px-6 text-center space-y-8">


        {/* Hero Title */}
        <h1 className="text-5xl font-bold tracking-tight sm:text-7xl bg-clip-text text-transparent bg-gradient-to-b from-white to-white/70">
          Ops Platform
        </h1>

        {/* Hero Subtitle */}
        <p className="mx-auto max-w-3xl text-lg text-gray-400 sm:text-xl">
          Manage bookings, inventory, forms, and automation for your service business <br className="hidden sm:block" />
          with a unified, intelligent operating system.
        </p>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Button asChild size="lg" className="h-12 px-8 rounded-full bg-white text-black hover:bg-white/90 font-semibold text-base transition-all hover:scale-105">
            <Link href="/login">
              Get Started <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="h-12 px-8 rounded-full border-white/10 bg-white/5 hover:bg-white/10 text-white backdrop-blur-sm transition-all">
            <Link href="/forms">
              View Public Forms
            </Link>
          </Button>
        </div>

        {/* Footer Links / Login Hint */}
        <div className="pt-12 flex items-center justify-center gap-8 text-sm text-gray-500">
          <Link href="/login" className="hover:text-white transition-colors">Admin Login</Link>
          <Link href="/forms" className="hover:text-white transition-colors">Customer Portal</Link>
        </div>

      </div>
    </main>
  )
}
