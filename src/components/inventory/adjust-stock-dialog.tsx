'use client'

import { useState } from 'react'
import { adjustStock } from '@/actions/inventory'
import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Minus, Plus, RefreshCw } from 'lucide-react'

export function AdjustStockDialog({ itemId, currentQty, itemName }: { itemId: string, currentQty: number, itemName: string }) {
    const [open, setOpen] = useState(false)
    const [delta, setDelta] = useState(0) // Start at 0, user inputs amount to add/remove
    const [reason, setReason] = useState('')
    const [mode, setMode] = useState<'add' | 'remove'>('add')

    async function handleSave() {
        const finalDelta = mode === 'add' ? delta : -delta
        if (finalDelta === 0) return

        await adjustStock(itemId, finalDelta, reason)
        setOpen(false)
        setDelta(0)
        setReason('')
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="ghost" size="icon">
                    <RefreshCw className="h-4 w-4" />
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Adjust Stock: {itemName}</DialogTitle>
                    <DialogDescription>
                        Update current quantity ({currentQty}).
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="flex justify-center space-x-4">
                        <Button
                            variant={mode === 'add' ? 'default' : 'outline'}
                            onClick={() => setMode('add')}
                            className="flex-1"
                        >
                            <Plus className="mr-2 h-4 w-4" /> Add
                        </Button>
                        <Button
                            variant={mode === 'remove' ? 'default' : 'outline'}
                            onClick={() => setMode('remove')}
                            className="flex-1"
                        >
                            <Minus className="mr-2 h-4 w-4" /> Remove
                        </Button>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="amount" className="text-right">
                            Amount
                        </Label>
                        <Input
                            id="amount"
                            type="number"
                            value={delta}
                            onChange={(e) => setDelta(Number(e.target.value))}
                            className="col-span-3"
                            min="1"
                        />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="reason" className="text-right">
                            Reason
                        </Label>
                        <Input
                            id="reason"
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            placeholder="Restock, Damaged, Used..."
                            className="col-span-3"
                        />
                    </div>
                    <div className="text-center text-sm font-medium mt-2">
                        New Quantity: {currentQty + (mode === 'add' ? delta : -delta)}
                    </div>
                </div>
                <DialogFooter>
                    <Button onClick={handleSave}>Confirm Adjustment</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
