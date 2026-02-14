'use client'

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'
import { useState } from "react"
import { Button } from "@/components/ui/button"

const revenueData = [
    { name: 'Sep', sales: 30, revenue: 20 },
    { name: 'Oct', sales: 25, revenue: 10 },
    { name: 'Nov', sales: 35, revenue: 25 },
    { name: 'Dec', sales: 30, revenue: 35 },
    { name: 'Jan', sales: 45, revenue: 15 },
    { name: 'Feb', sales: 35, revenue: 25 },
    { name: 'Mar', sales: 55, revenue: 38 },
    { name: 'Apr', sales: 50, revenue: 25 },
    { name: 'May', sales: 60, revenue: 45 },
    { name: 'Jun', sales: 38, revenue: 25 },
    { name: 'Jul', sales: 42, revenue: 32 },
    { name: 'Aug', sales: 50, revenue: 45 },
]

const profitData = [
    { day: 'M', sales: 45, revenue: 60 },
    { day: 'T', sales: 55, revenue: 80 },
    { day: 'W', sales: 40, revenue: 65 },
    { day: 'T', sales: 70, revenue: 85 },
    { day: 'F', sales: 25, revenue: 35 },
    { day: 'S', sales: 45, revenue: 70 },
    { day: 'S', sales: 65, revenue: 80 },
]

// Custom Tooltip for cleaner look
const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white dark:bg-gray-800 p-2 border border-gray-100 dark:border-gray-700 shadow-md rounded-md text-sm">
                <p className="font-semibold mb-1">{label}</p>
                {payload.map((entry: any, index: number) => (
                    <div key={index} className="flex items-center gap-2" style={{ color: entry.color }}>
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }}></span>
                        <span>{entry.name}: {entry.value}</span>
                    </div>
                ))}
            </div>
        )
    }
    return null
}

export function OverviewCharts() {
    const [period, setPeriod] = useState<'Day' | 'Week' | 'Month'>('Month')

    return (
        <div className="grid gap-4 md:grid-cols-3">
            {/* Revenue Area Chart */}
            <Card className="col-span-2 border-none shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <div className="space-y-1">
                        <CardTitle className="text-base font-normal text-muted-foreground flex gap-4">
                            <span className="flex items-center gap-2 font-bold text-indigo-600">
                                <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
                                Total Revenue
                            </span>
                            <span className="flex items-center gap-2 font-bold text-sky-400">
                                <span className="w-2 h-2 rounded-full bg-sky-400"></span>
                                Total Sales
                            </span>
                        </CardTitle>
                        <p className="text-xs text-muted-foreground">12.04.2022 - 12.05.2022</p>
                    </div>
                    <div className="flex bg-gray-100 dark:bg-gray-800 rounded-md p-1">
                        {['Day', 'Week', 'Month'].map((p) => (
                            <button
                                key={p}
                                onClick={() => setPeriod(p as any)}
                                className={`px-3 py-1 text-xs rounded-sm transition-colors ${period === p ? 'bg-white dark:bg-gray-700 shadow-sm font-medium' : 'text-muted-foreground hover:text-foreground'}`}
                            >
                                {p}
                            </button>
                        ))}
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={revenueData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#e5e7eb" />
                                <XAxis
                                    dataKey="name"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#9ca3af', fontSize: 12 }}
                                    tickMargin={10}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#9ca3af', fontSize: 12 }}
                                />
                                <Tooltip content={<CustomTooltip />} />
                                <Area
                                    type="monotone"
                                    dataKey="sales"
                                    stroke="#38bdf8"
                                    fillOpacity={1}
                                    fill="url(#colorSales)"
                                    strokeWidth={3}
                                    name="Total Sales"
                                />
                                <Area
                                    type="monotone"
                                    dataKey="revenue"
                                    stroke="#4f46e5"
                                    fillOpacity={1}
                                    fill="url(#colorRevenue)"
                                    strokeWidth={3}
                                    name="Total Revenue"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>

            {/* Profit Bar Chart */}
            <Card className="col-span-1 border-none shadow-sm">
                <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                        <CardTitle className="text-base font-semibold">Profit this week</CardTitle>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                            This Week <ArrowDown className="w-3 h-3" />
                        </span>
                    </div>
                    <div className="flex gap-4 mt-2">
                        <div className="flex items-center gap-2 text-xs">
                            <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
                            <span className="text-muted-foreground">Sales</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                            <span className="w-2 h-2 rounded-full bg-sky-300"></span>
                            <span className="text-muted-foreground">Revenue</span>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={profitData} barGap={4} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                                <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#e5e7eb" />
                                <XAxis
                                    dataKey="day"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#9ca3af', fontSize: 12 }}
                                    tickMargin={10}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#9ca3af', fontSize: 12 }}
                                />
                                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'transparent' }} />
                                <Bar dataKey="sales" fill="#4f46e5" radius={[2, 2, 0, 0]} barSize={8} name="Sales" />
                                <Bar dataKey="revenue" fill="#7dd3fc" radius={[2, 2, 0, 0]} barSize={8} name="Revenue" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

function ArrowDown({ className }: { className?: string }) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
        >
            <path d="m6 9 6 6 6-6" />
        </svg>
    )
}
