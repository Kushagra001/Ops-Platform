import { getForm, getFormSubmissions } from '@/actions/forms'
import { notFound } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { ExternalLink, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { format } from 'date-fns'

export default async function FormDetailsPage({ params }: { params: { id: string } }) {
    const form = await getForm(params.id)
    if (!form) notFound()

    const submissions = await getFormSubmissions(params.id)

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" asChild>
                    <Link href="/dashboard/forms">
                        <ArrowLeft className="h-4 w-4" />
                    </Link>
                </Button>
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">{form.name}</h2>
                    <div className="flex items-center gap-2 mt-1">
                        <Badge variant={form.isPublic ? "default" : "secondary"}>
                            {form.isPublic ? "Public" : "Draft"}
                        </Badge>
                        <span className="text-sm text-muted-foreground ml-2">
                            created {format(form.createdAt, 'MMM d, yyyy')}
                        </span>
                    </div>
                </div>
                <div className="ml-auto">
                    {form.isPublic && (
                        <Button asChild>
                            <Link href={`/forms/${form.token}`} target="_blank">
                                <ExternalLink className="mr-2 h-4 w-4" /> Open Public Link
                            </Link>
                        </Button>
                    )}
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Total Submissions</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{form._count.submissions}</div>
                    </CardContent>
                </Card>
                {/* Add more stats here later */}
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Submissions</CardTitle>
                    <CardDescription>
                        Recent entries from your form.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Contact</TableHead>
                                <TableHead>Data</TableHead>
                                <TableHead>Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {submissions.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center h-24 text-muted-foreground">
                                        No submissions yet.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                submissions.map((sub: any) => (
                                    <TableRow key={sub.id}>
                                        <TableCell className="whitespace-nowrap">
                                            {sub.submittedAt ? format(sub.submittedAt, 'MMM d, h:mm a') : '-'}
                                        </TableCell>
                                        <TableCell>
                                            <div className="font-medium">{sub.contact?.name || 'Unknown'}</div>
                                            <div className="text-xs text-muted-foreground">{sub.contact?.email}</div>
                                        </TableCell>
                                        <TableCell className="max-w-[300px] truncate">
                                            {JSON.stringify(sub.data)}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline">{sub.status}</Badge>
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
