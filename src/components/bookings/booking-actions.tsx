'use client'

import { deleteBooking } from '@/actions/bookings'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { MoreHorizontal, Trash, Edit, Calendar } from 'lucide-react'
import { useTransition } from 'react'
import { toast } from 'sonner' // Assuming sonner is installed, or we use alert

export function BookingActions({ bookingId }: { bookingId: string }) {
    const [isPending, startTransition] = useTransition()

    const handleDelete = () => {
        if (confirm('Are you sure you want to delete this booking?')) {
            startTransition(async () => {
                const result = await deleteBooking(bookingId)
                if (result?.message === 'Deleted') {
                    // Success (toast ideally)
                } else {
                    alert(result?.message)
                }
            })
        }
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                    <span className="sr-only">Open menu</span>
                    <MoreHorizontal className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <DropdownMenuItem>
                    <Edit className="mr-2 h-4 w-4" /> Edit details
                </DropdownMenuItem>
                <DropdownMenuItem>
                    <Calendar className="mr-2 h-4 w-4" /> Reschedule
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-red-600 focus:bg-red-50" onClick={handleDelete} disabled={isPending}>
                    <Trash className="mr-2 h-4 w-4" /> {isPending ? 'Deleting...' : 'Cancel Booking'}
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
