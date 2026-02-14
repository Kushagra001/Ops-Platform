import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/db'
import { redirect } from 'next/navigation'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Filter } from 'lucide-react'
import { format } from 'date-fns'
import { NewBookingDialog } from '@/components/bookings/new-booking-dialog'
import { BookingActions } from '@/components/bookings/booking-actions' // We'll create this next

// Helper for status colors
function StatusBadge({ status }: { status: string }) {
    const styles: Record<string, string> = {
        CONFIRMED: "bg-green-100 text-green-800 hover:bg-green-100",
        PENDING: "bg-yellow-100 text-yellow-800 hover:bg-yellow-100",
        NO_SHOW: "bg-red-100 text-red-800 hover:bg-red-100",
        COMPLETED: "bg-gray-100 text-gray-800 hover:bg-gray-100",
        CANCELLED: "bg-gray-100 text-gray-400 hover:bg-gray-200",
    }
    return (
        <Badge className={styles[status] || "bg-gray-100 text-gray-800"}>
            {status.replace('_', ' ')}
        </Badge>
    )
}

export default async function BookingsPage() {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect('/login')

    // Get User's Workspace
    const membership = await prisma.workspaceMember.findFirst({
        where: { userId: user.id },
        select: { workspaceId: true }
    })

    if (!membership) {
        // Handle edge case: User has no workspace (should be caught by onboarding)
        redirect('/onboarding')
    }

    // Fetch Bookings
    const bookings = await prisma.booking.findMany({
        where: { workspaceId: membership.workspaceId },
        include: {
            contact: true,
            bookingType: true,
        },
        orderBy: { startTime: 'desc' },
        take: 50 // Limit for MVP
    })

    return (
        <div className="flex flex-col h-full space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">Bookings</h2>
                <div className="flex items-center space-x-2">
                    <Button variant="outline">
                        <Filter className="mr-2 h-4 w-4" /> Filter
                    </Button>
                    <NewBookingDialog />
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>All Bookings</CardTitle>
                    <CardDescription>
                        Manage your schedule and appointments.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Time</TableHead>
                                <TableHead>Customer</TableHead>
                                <TableHead>Service</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Details</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {bookings.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center h-24 text-muted-foreground">
                                        No bookings found. Create one to get started.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                bookings.map((booking) => (
                                    <TableRow key={booking.id}>
                                        <TableCell>{format(booking.startTime, 'MMM d, yyyy')}</TableCell>
                                        <TableCell className="font-medium">
                                            {format(booking.startTime, 'h:mm a')} - {format(booking.endTime, 'h:mm a')}
                                        </TableCell>
                                        <TableCell>{booking.contact.name || booking.contact.email || 'Unknown'}</TableCell>
                                        <TableCell>{booking.bookingType.name}</TableCell>
                                        <TableCell>
                                            <StatusBadge status={booking.status} />
                                        </TableCell>
                                        <TableCell className="max-w-[200px] truncate text-muted-foreground" title={booking.notes || ''}>
                                            {booking.notes}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <BookingActions bookingId={booking.id} />
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}
