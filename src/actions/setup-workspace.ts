'use server'

import { z } from 'zod'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/db'
import { Role } from '@prisma/client'

const setupSchema = z.object({
    fullName: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
    workspaceName: z.string().min(2, { message: 'Workspace name must be at least 2 characters.' }),
    slug: z.string().min(3).regex(/^[a-z0-9-]+$/, { message: 'Slug can only contain lowercase letters, numbers, and hyphens.' }),
})

export type SetupState = {
    errors?: {
        fullName?: string[]
        workspaceName?: string[]
        slug?: string[]
        form?: string[]
    }
    message?: string | null
}

export async function setupWorkspace(prevState: SetupState, formData: FormData) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return {
            message: 'Unauthenticated request. Please sign into Supabase first.',
        }
    }

    const validatedFields = setupSchema.safeParse({
        fullName: formData.get('fullName'),
        workspaceName: formData.get('workspaceName'),
        slug: formData.get('slug'),
    })

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Validation failed. Please check the fields.',
        }
    }

    const { fullName, workspaceName, slug } = validatedFields.data

    try {
        // Transaction: Create User -> Create Workspace -> Create Membership
        await prisma.$transaction(async (tx) => {
            // 1. Create or Update User
            // Note: We use upsert because user might exist if they dropped off mid-flow
            await tx.user.upsert({
                where: { id: user.id },
                update: { name: fullName },
                create: {
                    id: user.id,
                    email: user.email!,
                    name: fullName,
                },
            })

            // 2. Create Workspace
            const workspace = await tx.workspace.create({
                data: {
                    name: workspaceName,
                    slug: slug,
                    members: {
                        create: {
                            userId: user.id,
                            role: Role.OWNER,
                        },
                    },
                },
            })

            return workspace
        })
    } catch (error: any) {
        // Handle unique constraint on Slug
        if (error.code === 'P2002' && error.meta?.target?.includes('slug')) {
            return {
                errors: { slug: ['This URL is already taken. Please choose another.'] },
                message: 'Database error: Unique constraint failed.',
            }
        }
        console.error('Workspace setup error:', error)
        return {
            message: 'Failed to create workspace. Please try again.',
        }
    }

    revalidatePath('/dashboard')
    redirect('/dashboard')
}
