import { getInventory, createItem } from '@/actions/inventory'
import { AdjustStockDialog } from '@/components/inventory/adjust-stock-dialog'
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
import { Input } from '@/components/ui/input'
import { Plus, AlertTriangle, CheckCircle2 } from 'lucide-react'

export default async function InventoryPage() {
    const items = await getInventory()

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">Inventory</h2>
                <form action={createItem} className="flex gap-2 items-end">
                    <Input name="name" placeholder="Item Name" className="w-[150px]" required />
                    <Input name="quantity" type="number" placeholder="Qty" className="w-[80px]" required />
                    <Input name="threshold" type="number" placeholder="Min" className="w-[80px]" defaultValue={5} />
                    <Button type="submit">
                        <Plus className="mr-2 h-4 w-4" /> Add Item
                    </Button>
                </form>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Current Stock</CardTitle>
                    <CardDescription>Manage your supplies and equipment.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Item Name</TableHead>
                                <TableHead>Quantity</TableHead>
                                <TableHead>Threshold</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Adjust</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {items.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">
                                        No items in inventory. Add one to get started.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                items.map((item) => {
                                    const isLow = item.quantity <= item.threshold
                                    return (
                                        <TableRow key={item.id}>
                                            <TableCell className="font-medium">{item.name}</TableCell>
                                            <TableCell>{item.quantity}</TableCell>
                                            <TableCell>{item.threshold}</TableCell>
                                            <TableCell>
                                                {isLow ? (
                                                    <Badge variant="destructive" className="bg-red-100 text-red-800 hover:bg-red-100 border-red-200">
                                                        <AlertTriangle className="mr-1 h-3 w-3" /> Low Stock
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">
                                                        <CheckCircle2 className="mr-1 h-3 w-3" /> OK
                                                    </Badge>
                                                )}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <AdjustStockDialog
                                                    itemId={item.id}
                                                    currentQty={item.quantity}
                                                    itemName={item.name}
                                                />
                                            </TableCell>
                                        </TableRow>
                                    )
                                })
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}
