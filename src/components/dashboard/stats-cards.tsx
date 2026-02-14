'use client'

import { Card, CardContent } from "@/components/ui/card"
import { Eye, ShoppingCart, ShoppingBag, Users, ArrowUp, ArrowDown } from "lucide-react"

interface StatsCardProps {
    title: string
    value: string
    change: string
    trend: 'up' | 'down'
    icon: React.ElementType
    iconColor: string
    iconBg: string
}

interface ComponentProps {
    totalBookings: number
    totalInventory: number
    newLeads: number
}

export function StatsCards({ totalBookings, totalInventory, newLeads }: ComponentProps) {
    const statsData = [
        {
            title: "Total Bookings",
            value: totalBookings.toString(),
            change: "0.43%",
            trend: "up" as const,
            icon: Eye,
            iconColor: "text-blue-600",
            iconBg: "bg-blue-100 dark:bg-blue-900/30",
        },
        {
            title: "Total Profit",
            value: "$45.2K",
            change: "4.35%",
            trend: "up" as const,
            icon: ShoppingCart,
            iconColor: "text-indigo-600",
            iconBg: "bg-indigo-100 dark:bg-indigo-900/30",
        },
        {
            title: "Inventory Items",
            value: totalInventory.toString(),
            change: "2.59%",
            trend: "up" as const,
            icon: ShoppingBag,
            iconColor: "text-orange-600",
            iconBg: "bg-orange-100 dark:bg-orange-900/30",
        },
        {
            title: "New Leads",
            value: newLeads.toString(),
            change: "0.95%",
            trend: "up" as const,
            icon: Users,
            iconColor: "text-pink-600",
            iconBg: "bg-pink-100 dark:bg-pink-900/30",
        },
    ]

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {statsData.map((stat, index) => (
                <Card key={index} className="border-none shadow-sm">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between space-y-0 pb-2">
                            <div className={`p-2 rounded-full ${stat.iconBg}`}>
                                <stat.icon className={`h-5 w-5 ${stat.iconColor}`} />
                            </div>
                        </div>
                        <div className="mt-4">
                            <div className="text-2xl font-bold">{stat.value}</div>
                            <div className="flex items-center text-xs text-muted-foreground mt-1">
                                <span className="mr-2">{stat.title}</span>
                                <span className={`flex items-center ${stat.trend === 'up' ? 'text-green-500' : 'text-blue-500'}`}>
                                    {stat.change}
                                    {stat.trend === 'up' ? <ArrowUp className="h-3 w-3 ml-1" /> : <ArrowDown className="h-3 w-3 ml-1" />}
                                </span>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    )
}
