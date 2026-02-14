import prisma from '@/lib/db'
import { AlertSeverity } from '@prisma/client'

export type EventType = 'INVENTORY_LOW' | 'BOOKING_CREATED' | 'FORM_SUBMITTED'

export async function triggerEvent(workspaceId: string, eventType: EventType, payload: any) {
    console.log(`[Automation] Triggered: ${eventType}`, payload)

    // Store Event Log
    await prisma.automationEvent.create({
        data: {
            workspaceId,
            trigger: eventType,
            payload: payload
        }
    })

    // Execute Rules (Hardcoded for MVP)
    switch (eventType) {
        case 'INVENTORY_LOW':
            await handleLowStock(workspaceId, payload)
            break
        case 'FORM_SUBMITTED':
            await handleFormSubmission(workspaceId, payload)
            break
        case 'BOOKING_CREATED':
            // await sendConfirmationEmail(...)
            break
    }
}

async function handleLowStock(workspaceId: string, payload: { itemId: string, name: string, quantity: number, threshold: number }) {
    // Check if unresolvd alert already exists for this item to avoid spam
    // Simplification: Just create alert
    await prisma.alert.create({
        data: {
            workspaceId,
            title: `Low Stock: ${payload.name}`,
            message: `Quantity (${payload.quantity}) is below threshold (${payload.threshold})`,
            severity: AlertSeverity.WARNING,
            link: '/dashboard/inventory'
        }
    })
}

async function handleFormSubmission(workspaceId: string, payload: { formName: string }) {
    await prisma.alert.create({
        data: {
            workspaceId,
            title: `New Submission: ${payload.formName}`,
            message: 'A new form has been submitted.',
            severity: AlertSeverity.INFO,
            link: '/dashboard/forms'
        }
    })
}
