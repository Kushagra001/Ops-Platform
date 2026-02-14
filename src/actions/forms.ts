'use server'

import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/db'
import { revalidatePath } from 'next/cache'
import { nanoid } from 'nanoid' // We might need to install this or use crypto

export async function getForms() {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return []

    const membership = await prisma.workspaceMember.findFirst({
        where: { userId: user.id },
        select: { workspaceId: true }
    })
    if (!membership) return []

    return await prisma.form.findMany({
        where: { workspaceId: membership.workspaceId },
        orderBy: { createdAt: 'desc' },
        include: { _count: { select: { submissions: true } } }
    })
}

export async function createForm(formData: FormData) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    const membership = await prisma.workspaceMember.findFirst({
        where: { userId: user.id },
        select: { workspaceId: true }
    })
    if (!membership) throw new Error('No workspace found')

    const name = formData.get('name') as string
    // Simplified schema for MVP: Single text field by default
    const schema = [
        { id: 'name', label: 'Full Name', type: 'text', required: true },
        { id: 'email', label: 'Email', type: 'email', required: true },
        { id: 'notes', label: 'Notes', type: 'textarea', required: false }
    ]

    await prisma.form.create({
        data: {
            workspaceId: membership.workspaceId,
            name,
            schema: schema,
            isPublic: true,
            token: user.id.substring(0, 6) + Date.now().toString(36) // Simple unique token
        }
    })

    revalidatePath('/dashboard/forms')
}

export async function getPublicForm(token: string) {
    return await prisma.form.findUnique({
        where: { token }
    })
}

export async function submitPublicForm(token: string, data: any) {
    const form = await prisma.form.findUnique({ where: { token } })
    if (!form) return { success: false, message: 'Form not found' }

    // In a real app, we'd upsert a Contact based on email here
    // For MVP, we create a submission linked to a placeholder or simplified logic

    // Find or create 'Anonymous' contact if email not provided, or search by email
    const email = data.email
    let contactId = null

    if (email) {
        const contact = await prisma.contact.upsert({
            where: {
                workspaceId_email: {
                    workspaceId: form.workspaceId,
                    email: email
                }
            },
            update: {},
            create: {
                workspaceId: form.workspaceId,
                email: email,
                name: data.name || 'Unknown'
            }
        })
        contactId = contact.id
    } else {
        // Fallback: Create a collection bucket contact or handle optional contact
        // For MVP, we require email in our schema
    }

    if (!contactId) return { success: false, message: 'Email required' }

    await prisma.formSubmission.create({
        data: {
            formId: form.id,
            contactId: contactId,
            data: data,
            status: 'PENDING'
        }
    })

    const { triggerEvent } = await import('@/lib/automation')
    await triggerEvent(form.workspaceId, 'FORM_SUBMITTED', {
        formName: form.name
    })

    return { success: true }
}

export async function getForm(id: string) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null

    const membership = await prisma.workspaceMember.findFirst({
        where: { userId: user.id },
        select: { workspaceId: true }
    })
    if (!membership) return null

    return await prisma.form.findFirst({
        where: {
            id,
            workspaceId: membership.workspaceId
        },
        include: {
            _count: { select: { submissions: true } }
        }
    })
}

export async function getFormSubmissions(formId: string) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return []

    const membership = await prisma.workspaceMember.findFirst({
        where: { userId: user.id },
        select: { workspaceId: true }
    })
    if (!membership) return []

    // Verify form belongs to workspace
    const form = await prisma.form.findFirst({
        where: {
            id: formId,
            workspaceId: membership.workspaceId
        }
    })
    if (!form) return []

    return await prisma.formSubmission.findMany({
        where: { formId },
        orderBy: { submittedAt: 'desc' },
        include: {
            contact: true
        }
    })
}
