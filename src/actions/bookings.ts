'use server'

import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/db'
import { checkRole } from '@/lib/permissions/checkRole'
import { Role, BookingStatus } from '@prisma/client'

// Schema for creating/updating bookings
const bookingSchema = z.object({
    customerName: z.string().min(2),
    service: z.string().min(2),
    startTime: z.string().datetime(), // ISO string from frontend
    durationMinutes: z.number().min(15),
    notes: z.string().optional(),
})

export type BookingState = {
    message?: string | null
    errors?: {
        customerName?: string[]
        service?: string[]
        startTime?: string[]
        durationMinutes?: string[]
    }
}

export async function createBooking(prevState: BookingState, formData: FormData) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { message: 'Unauthorized' }
    }

    // 1. Get User's Workspace
    // optimization: could cache workspaceId in session or cookie
    const membership = await prisma.workspaceMember.findFirst({
        where: { userId: user.id },
        select: { workspaceId: true }
    })

    if (!membership) {
        return { message: 'No workspace found.' }
    }

    const workspaceId = membership.workspaceId

    // 2. Validate Input
    const rawData = {
        customerName: formData.get('customerName'),
        service: formData.get('service'),
        startTime: formData.get('startTime'),
        durationMinutes: Number(formData.get('durationMinutes')),
        notes: formData.get('notes'),
    }

    const validatedFields = bookingSchema.safeParse(rawData)

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Validation failed.'
        }
    }

    const { customerName, service, startTime, durationMinutes, notes } = validatedFields.data

    // Calculate End Time
    const start = new Date(startTime)
    const end = new Date(start.getTime() + durationMinutes * 60000)

    try {
        // 3. Create Booking
        // We need a Contact and BookingType. For MVP, we might create them on the fly 
        // or assume they exist. To keep it simple for now, let's upsert the Contact 
        // and create a valid BookingType if missing (or use a default one).

        // Transaction: Upsert Contact -> Get/Create BookingType -> Create Booking
        await prisma.$transaction(async (tx) => {
            // Upsert Contact by name (MVP simplification - ideally email/phone)
            const contact = await tx.contact.create({
                data: {
                    workspaceId,
                    name: customerName,
                }
            })

            // Find or Create a Booking Type for this "Service"
            let bookingType = await tx.bookingType.findFirst({
                where: { workspaceId, name: service }
            })

            if (!bookingType) {
                bookingType = await tx.bookingType.create({
                    data: {
                        workspaceId,
                        name: service,
                        durationMin: durationMinutes,
                        price: 0 // Default
                    }
                })
            }

            await tx.booking.create({
                data: {
                    workspaceId,
                    bookingTypeId: bookingType.id,
                    contactId: contact.id,
                    startTime: start,
                    endTime: end,
                    status: BookingStatus.CONFIRMED, // Default to confirmed for MVP
                    notes: notes
                }
            })
        })

        const { triggerEvent } = await import('@/lib/automation')
        await triggerEvent(workspaceId, 'BOOKING_CREATED', {
            customerName: customerName,
            service: service,
            startTime: startTime
        })

        revalidatePath('/dashboard/bookings')
        revalidatePath('/dashboard') // Update dashboard stats
        return { message: 'Booking created successfully' }

    } catch (error) {
        console.error('Create booking error:', error)
        return { message: 'Database error: Failed to create booking.' }
    }
}

export async function deleteBooking(bookingId: string) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { message: 'Unauthorized' }

    // Check permissions
    // In a real app, rely on RLS logic or explicit check
    // Here we trust the query filters by workspaceId if we had it, but for delete 
    // we need to verify ownership of the booking's workspace.

    const booking = await prisma.booking.findUnique({
        where: { id: bookingId },
        include: { workspace: { include: { members: true } } } // Heavy query, but safe
    })

    if (!booking) return { message: 'Not found' }

    const isMember = booking.workspace.members.some(m => m.userId === user.id)
    if (!isMember) return { message: 'Forbidden' }

    await prisma.booking.delete({ where: { id: bookingId } })
    revalidatePath('/dashboard/bookings')
    return { message: 'Deleted' }
}
