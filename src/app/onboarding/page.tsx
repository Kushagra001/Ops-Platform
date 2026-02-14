import SetupForm from '@/components/onboarding/setup-form'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function OnboardingPage() {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    return (
        <div className="flex h-screen w-full items-center justify-center bg-gray-50 dark:bg-gray-900">
            <div className="w-full max-w-md space-y-8 rounded-lg bg-white p-8 shadow-lg dark:bg-gray-800">
                <div className="text-center">
                    <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                        Welcome to Operations Platform
                    </h1>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                        Let&apos;s get your workspace set up.
                    </p>
                </div>

                <SetupForm user={user} />
            </div>
        </div>
    )
}
