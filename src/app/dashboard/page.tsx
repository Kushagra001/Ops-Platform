import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { StatsCards } from '@/components/dashboard/stats-cards'
import { OverviewCharts } from '@/components/dashboard/overview-charts'
import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/db'
import { redirect } from 'next/navigation'
import { startOfMonth } from 'date-fns'
import Link from 'next/link'

export default async function DashboardPage() {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect('/login')

    const membership = await prisma.workspaceMember.findFirst({
        where: { userId: user.id },
        select: { workspaceId: true }
    })

    if (!membership) redirect('/onboarding')

    const workspaceId = membership.workspaceId

    // Parallel Fetching for Performance
    const [
        bookingCount,
        newLeadsCount,
        pendingFormsCount,
        inventoryItems,
        alerts
    ] = await Promise.all([
        prisma.booking.count({ where: { workspaceId } }),
        prisma.contact.count({
            where: {
                workspaceId,
                createdAt: { gte: startOfMonth(new Date()) }
            }
        }),
        prisma.formSubmission.count({
            where: {
                form: { workspaceId },
                status: 'PENDING'
            }
        }),
        prisma.inventoryItem.findMany({
            where: { workspaceId },
            select: { name: true, quantity: true, threshold: true }
        }),
        prisma.alert.findMany({
            where: { workspaceId, isResolved: false },
            orderBy: { createdAt: 'desc' },
            take: 3
        })
    ])

    // Process Inventory in-memory for MVP (filtering logic)
    const lowStockItems = inventoryItems.filter(item => item.quantity <= item.threshold)
    const lowStockCount = lowStockItems.length

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
            </div>

            {/* Key Alerts */}
            {(lowStockCount > 0 || pendingFormsCount > 0 || alerts.length > 0) && (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {lowStockCount > 0 && (
                        <div className="bg-orange-50 border-l-4 border-orange-500 p-4 rounded-r-lg dark:bg-orange-900/10 dark:border-orange-600 flex items-center justify-between">
                            <div>
                                <p className="font-bold text-orange-700 dark:text-orange-400">Low Stock</p>
                                <p className="text-sm text-orange-600 dark:text-orange-300">{lowStockCount} items below threshold</p>
                            </div>
                        </div>
                    )}
                    {pendingFormsCount > 0 && (
                        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-lg dark:bg-blue-900/10 dark:border-blue-600 flex items-center justify-between">
                            <div>
                                <p className="font-bold text-blue-700 dark:text-blue-400">Forms</p>
                                <p className="text-sm text-blue-600 dark:text-blue-300">{pendingFormsCount} pending submissions</p>
                            </div>
                        </div>
                    )}
                    {alerts.map(alert => (
                        <div key={alert.id} className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg dark:bg-red-900/10 dark:border-red-600 flex items-center justify-between">
                            <div>
                                <p className="font-bold text-red-700 dark:text-red-400">Alert</p>
                                <p className="text-sm text-red-600 dark:text-red-300">{alert.title}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Analytics Overview */}
            <StatsCards
                totalBookings={bookingCount}
                totalInventory={inventoryItems.length}
                newLeads={newLeadsCount}
            />

            <OverviewCharts />

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <Card className="col-span-4">
                    <CardHeader>
                        <CardTitle>Quick Actions</CardTitle>
                        <CardDescription>Common tasks to manage your business.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <div className="grid grid-cols-2 gap-4">
                            <Link href="/dashboard/bookings" className="block p-4 border rounded hover:bg-gray-50 dark:hover:bg-gray-800 transition">
                                <div className="font-semibold text-indigo-600 mb-1">Bookings</div>
                                <div className="text-sm text-gray-500">View schedule or add appointment</div>
                            </Link>
                            <Link href="/dashboard/forms" className="block p-4 border rounded hover:bg-gray-50 dark:hover:bg-gray-800 transition">
                                <div className="font-semibold text-indigo-600 mb-1">Forms</div>
                                <div className="text-sm text-gray-500">Create intake forms or view submissions</div>
                            </Link>
                            <Link href="/dashboard/inventory" className="block p-4 border rounded hover:bg-gray-50 dark:hover:bg-gray-800 transition">
                                <div className="font-semibold text-indigo-600 mb-1">Inventory</div>
                                <div className="text-sm text-gray-500">Check stock levels and restock</div>
                            </Link>
                            <Link href="/dashboard/inbox" className="block p-4 border rounded hover:bg-gray-50 dark:hover:bg-gray-800 transition">
                                <div className="font-semibold text-indigo-600 mb-1">Inbox</div>
                                <div className="text-sm text-gray-500">Message customers</div>
                            </Link>
                        </div>
                    </CardContent>
                </Card>

                <Card className="col-span-3">
                    <CardHeader>
                        <CardTitle>System Status</CardTitle>
                        <CardDescription>Platform health.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-sm">Database</span>
                                <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">Connected</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm">Auth</span>
                                <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">Active</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm">Automation</span>
                                <span className="text-xs bg-gray-100 text-gray-800 px-2 py-1 rounded">Ready</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
