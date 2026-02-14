import { getForms, createForm } from '@/actions/forms'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ExternalLink, Plus, FileText } from 'lucide-react'
import Link from 'next/link'

export default async function FormsPage() {
    const forms = await getForms()

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">Forms</h2>
                <form action={createForm} className="flex gap-2">
                    <Input name="name" placeholder="New Form Name" className="w-[200px]" required />
                    <Button type="submit">
                        <Plus className="mr-2 h-4 w-4" /> Create Form
                    </Button>
                </form>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {forms.map((form) => (
                    <Card key={form.id}>
                        <CardHeader>
                            <div className="flex justify-between items-start">
                                <FileText className="h-8 w-8 text-indigo-500 mb-2" />
                                <Badge variant={form.isPublic ? "default" : "secondary"}>
                                    {form.isPublic ? "Public" : "Draft"}
                                </Badge>
                            </div>
                            <CardTitle>{form.name}</CardTitle>
                            <CardDescription>
                                {form._count.submissions} submissions
                            </CardDescription>
                        </CardHeader>
                        <CardFooter className="flex justify-between">
                            <Button variant="outline" size="sm" asChild>
                                <Link href={`/dashboard/forms/${form.id}`}>
                                    View Results
                                </Link>
                            </Button>
                            {form.isPublic && (
                                <Button variant="ghost" size="sm" asChild>
                                    <Link href={`/forms/${form.token}`} target="_blank">
                                        <ExternalLink className="h-4 w-4 mr-2" /> Open
                                    </Link>
                                </Button>
                            )}
                        </CardFooter>
                    </Card>
                ))}
                {forms.length === 0 && (
                    <div className="col-span-full text-center p-12 text-muted-foreground border-2 border-dashed rounded-lg">
                        No forms created yet. Start by creating one above.
                    </div>
                )}
            </div>
        </div>
    )
}
