'use client'

import { createClient } from '@/lib/supabase/client'
import { Auth } from '@supabase/auth-ui-react'
import { ThemeSupa } from '@supabase/auth-ui-shared'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function LoginPage() {
    const supabase = createClient()
    const router = useRouter()

    useEffect(() => {
        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((event) => {
            if (event === 'SIGNED_IN') {
                router.push('/dashboard')
                router.refresh()
            }
        })

        return () => subscription.unsubscribe()
    }, [supabase, router])

    return (
        <div className="flex h-screen items-center justify-center">
            <div className="w-full max-w-md space-y-8 rounded-lg border bg-card/50 backdrop-blur-md p-8 shadow-sm border-white/10">
                <div className="text-center">
                    <h2 className="mt-6 text-3xl font-bold tracking-tight text-foreground">
                        Welcome to Ops Platform
                    </h2>
                    <p className="mt-2 text-sm text-muted-foreground">
                        Or <a href="/" className="font-medium text-primary hover:text-primary/90">return to home</a>
                    </p>
                </div>

                <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded relative text-sm text-left" role="alert">
                    <strong className="font-bold block mb-1">Note:</strong>
                    <ul className="list-disc pl-4 space-y-1">
                        <li>If you <strong>already have an account</strong>, please click <u>&quot;Already have an account? Sign in&quot;</u> at the bottom.</li>
                    </ul>
                </div>

                <div className="mt-8">
                    <Auth
                        supabaseClient={supabase}
                        view="sign_in"
                        appearance={{
                            theme: ThemeSupa,
                            variables: {
                                default: {
                                    colors: {
                                        brand: '#4f46e5',
                                        brandAccent: '#4338ca',
                                    }
                                }
                            }
                        }}
                        theme="default"
                        providers={['github']}
                        redirectTo={`${typeof window !== 'undefined' ? window.location.origin : ''}/auth/callback`}
                    />
                </div>
            </div>
        </div>
    )
}
