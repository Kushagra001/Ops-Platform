'use server'

import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/db'
import { revalidatePath } from 'next/cache'

export async function getInventory() {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return []

    const membership = await prisma.workspaceMember.findFirst({
        where: { userId: user.id },
        select: { workspaceId: true }
    })
    if (!membership) return []

    return await prisma.inventoryItem.findMany({
        where: { workspaceId: membership.workspaceId },
        orderBy: { name: 'asc' }
    })
}

export async function createItem(formData: FormData) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    const membership = await prisma.workspaceMember.findFirst({
        where: { userId: user.id },
        select: { workspaceId: true }
    })
    if (!membership) throw new Error('No workspace found')

    const name = formData.get('name') as string
    const quantity = Number(formData.get('quantity')) || 0
    const threshold = Number(formData.get('threshold')) || 5

    await prisma.inventoryItem.create({
        data: {
            workspaceId: membership.workspaceId,
            name,
            quantity,
            threshold
        }
    })

    revalidatePath('/dashboard/inventory')
    revalidatePath('/dashboard') // Update alerts
}

export async function adjustStock(itemId: string, delta: number, reason: string) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { message: 'Unauthorized' }

    // Use a transaction to ensure log and update happen together
    try {
        await prisma.$transaction(async (tx) => {
            const item = await tx.inventoryItem.update({
                where: { id: itemId },
                data: {
                    quantity: { increment: delta }
                }
            })

            await tx.inventoryLog.create({
                data: {
                    inventoryItemId: itemId,
                    change: delta,
                    reason: reason || 'Manual adjustment'
                }
            })
        })

        // Check new quantity for alert
        // Fetch fresh since we inside transaction above
        const updatedItem = await prisma.inventoryItem.findUnique({ where: { id: itemId } })

        if (updatedItem && updatedItem.quantity <= updatedItem.threshold) {
            const { triggerEvent } = await import('@/lib/automation') // Dynamic import to avoid cycles if any
            await triggerEvent(updatedItem.workspaceId, 'INVENTORY_LOW', {
                itemId: updatedItem.id,
                name: updatedItem.name,
                quantity: updatedItem.quantity,
                threshold: updatedItem.threshold
            })
        }

        revalidatePath('/dashboard/inventory')
        revalidatePath('/dashboard') // Alert updates
        return { success: true }
    } catch (error) {
        console.error('Inventory adjustment failed:', error)
        return { success: false, message: 'Adjustment failed' }
    }
}
