import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import React from 'react'

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    // TODO: Add check for User profile & Workspace membership here if needed
    // If not onboarded, redirect('/onboarding')

    return (
        <DashboardShell user={user}>
            {children}
        </DashboardShell>
    )
}
