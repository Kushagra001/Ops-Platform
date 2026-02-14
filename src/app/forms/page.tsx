import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function PublicFormsPage() {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center p-8 bg-gray-50 dark:bg-gray-950 text-center">
            <h1 className="text-3xl font-bold mb-4">Public Forms</h1>
            <p className="text-muted-foreground mb-8 max-w-md">
                Public forms are accessed via unique links sent by the workspace administrator.
                If you have a form token, you can enter it below (Feature coming soon).
            </p>
            <Button asChild>
                <Link href="/">Back to Home</Link>
            </Button>
        </div>
    )
}
