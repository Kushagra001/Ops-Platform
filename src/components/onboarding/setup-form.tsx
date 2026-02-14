'use client'

import React, { useState } from 'react'
import { useFormStatus } from 'react-dom'
import { User } from '@supabase/supabase-js'
import { setupWorkspace, SetupState } from '@/actions/setup-workspace'
import { useFormState } from 'react-dom'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Loader2 } from 'lucide-react'

const initialState: SetupState = {
    message: null,
    errors: {},
}

export function SetupForm({ user }: { user: User }) {
    const [state, formAction] = useFormState<SetupState, FormData>(setupWorkspace, initialState)
    const [slug, setSlug] = useState<string>('')

    // Auto-generate slug from workspace name
    const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value
        const generatedSlug = value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
        setSlug(generatedSlug)
    }

    return (
        <form action={formAction} className="space-y-6">
            <div>
                <Label htmlFor="fullName" className="text-sm font-medium leading-6 text-gray-900 dark:text-gray-100">
                    Full Name
                </Label>
                <div className="mt-2">
                    <Input
                        id="fullName"
                        name="fullName"
                        type="text"
                        required
                        defaultValue={user.user_metadata.full_name || ''}
                        className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 dark:bg-gray-700 dark:text-white dark:ring-gray-600"
                        placeholder="John Doe"
                    />
                    {state.errors?.fullName && (
                        <p className="mt-2 text-sm text-red-600" id="name-error">
                            {state.errors.fullName.join(', ')}
                        </p>
                    )}
                </div>
            </div>

            <div>
                <Label htmlFor="workspaceName" className="text-sm font-medium leading-6 text-gray-900 dark:text-gray-100">
                    Workspace Name
                </Label>
                <div className="mt-2">
                    <Input
                        id="workspaceName"
                        name="workspaceName"
                        type="text"
                        required
                        onChange={handleNameChange}
                        className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 dark:bg-gray-700 dark:text-white dark:ring-gray-600"
                        placeholder="Acme Corp"
                    />
                    {state.errors?.workspaceName && (
                        <p className="mt-2 text-sm text-red-600">
                            {state.errors.workspaceName.join(', ')}
                        </p>
                    )}
                </div>
            </div>

            <div>
                <Label htmlFor="slug" className="text-sm font-medium leading-6 text-gray-900 dark:text-gray-100">
                    Workspace URL Slug
                </Label>
                <div className="mt-2 flex rounded-md shadow-sm ring-1 ring-inset ring-gray-300 focus-within:ring-2 focus-within:ring-inset focus-within:ring-indigo-600 sm:max-w-md dark:ring-gray-600">
                    <span className="flex select-none items-center pl-3 text-gray-500 sm:text-sm dark:text-gray-400">example.com/</span>
                    <Input
                        type="text"
                        name="slug"
                        id="slug"
                        value={slug}
                        onChange={(e) => setSlug(e.target.value)}
                        className="block flex-1 border-0 bg-transparent py-1.5 pl-1 text-gray-900 placeholder:text-gray-400 focus:ring-0 sm:text-sm sm:leading-6 dark:text-white"
                        placeholder="acme-corp"
                    />
                </div>
                {state.errors?.slug && (
                    <p className="mt-2 text-sm text-red-600">
                        {state.errors.slug.join(', ')}
                    </p>
                )}
            </div>

            {state.message && (
                <Alert variant={state.errors ? "destructive" : "default"}>
                    <AlertDescription>{state.message}</AlertDescription>
                </Alert>
            )}

            <SubmitButton />
        </form>
    )
}

function SubmitButton() {
    const { pending } = useFormStatus()
    return (
        <Button
            type="submit"
            disabled={pending}
            className="flex w-full justify-center rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold leading-6 text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
            {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create Workspace
        </Button>
    )
}

export default SetupForm
