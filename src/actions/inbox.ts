'use server'

import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/db'
import { revalidatePath } from 'next/cache'

// Mock seeding for demo if empty
async function ensureMockData(workspaceId: string) {
    const count = await prisma.conversation.count({ where: { workspaceId } })
    if (count === 0) {
        // Create a contact
        const contact = await prisma.contact.create({
            data: {
                workspaceId,
                name: "Jane Doe",
                email: "jane@example.com",
            }
        })
        // Create conversation
        const conv = await prisma.conversation.create({
            data: {
                workspaceId,
                contactId: contact.id,
                channel: "EMAIL"
            }
        })
        // Add messages
        await prisma.message.createMany({
            data: [
                {
                    conversationId: conv.id,
                    content: "Hi, I have a question about my booking.",
                    direction: "INBOUND",
                    channel: "EMAIL",
                    createdAt: new Date(Date.now() - 1000000)
                },
                {
                    conversationId: conv.id,
                    content: "Sure, Jane! What do you need help with?",
                    direction: "OUTBOUND",
                    channel: "EMAIL",
                    createdAt: new Date(Date.now() - 500000)
                }
            ]
        })
    }
}

export async function getConversations() {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return []

    const membership = await prisma.workspaceMember.findFirst({
        where: { userId: user.id },
        select: { workspaceId: true }
    })
    if (!membership) return []

    // Ensure we have something to show
    await ensureMockData(membership.workspaceId)

    return await prisma.conversation.findMany({
        where: { workspaceId: membership.workspaceId },
        include: {
            contact: true,
            messages: {
                orderBy: { createdAt: 'desc' },
                take: 1
            }
        },
        orderBy: { updatedAt: 'desc' }
    })
}

export async function getMessages(conversationId: string) {
    // Permission check omitted for brevity in MVP
    return await prisma.message.findMany({
        where: { conversationId },
        orderBy: { createdAt: 'asc' }
    })
}

export async function sendMessage(conversationId: string, content: string) {
    if (!content.trim()) return

    await prisma.message.create({
        data: {
            conversationId,
            content,
            direction: "OUTBOUND",
            channel: "EMAIL" // Default
        }
    })

    // Update conversation timestamp
    await prisma.conversation.update({
        where: { id: conversationId },
        data: { updatedAt: new Date() }
    })

    revalidatePath('/dashboard/inbox')
}
