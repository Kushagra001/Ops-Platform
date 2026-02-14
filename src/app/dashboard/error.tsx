'use client' // Error components must be Client Components

import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { AlertCircle } from 'lucide-react'

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string }
    reset: () => void
}) {
    useEffect(() => {
        // Log the error to an error reporting service
        console.error('Dashboard Error:', error)
    }, [error])

    return (
        <div className="flex h-[80vh] w-full flex-col items-center justify-center space-y-4 text-center">
            <div className="bg-red-100 p-4 rounded-full text-red-600 dark:bg-red-900/20">
                <AlertCircle className="h-10 w-10" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight">Something went wrong!</h2>
            <p className="text-muted-foreground max-w-[500px]">
                We encountered an error while loading this page. Please try refreshing or checking your connection.
            </p>
            <div className="flex gap-4">
                <Button onClick={() => reset()}>Try again</Button>
                <Button variant="outline" onClick={() => window.location.reload()}>
                    Hard Reload
                </Button>
            </div>
        </div>
    )
}
