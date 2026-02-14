'use client'

import { useState } from 'react'
import { submitPublicForm } from '@/actions/forms'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { CheckCircle2, Loader2 } from 'lucide-react'

export default function PublicFormRenderer({ form, token }: { form: any, token: string }) {
    const [submitted, setSubmitted] = useState(false)
    const [loading, setLoading] = useState(false)
    const schema = form.schema as any[]

    async function handleSubmit(formData: FormData) {
        setLoading(true)
        const data: any = {}
        schema.forEach(field => {
            data[field.id] = formData.get(field.id)
        })

        const result = await submitPublicForm(token, data)
        setLoading(false)
        if (result.success) {
            setSubmitted(true)
        } else {
            alert(result.message)
        }
    }

    if (submitted) {
        return (
            <Card className="w-full max-w-md mx-auto mt-10 text-center">
                <CardHeader>
                    <div className="flex justify-center mb-4">
                        <CheckCircle2 className="h-12 w-12 text-green-500" />
                    </div>
                    <CardTitle>Thank You!</CardTitle>
                    <CardDescription>Your submission has been received.</CardDescription>
                </CardHeader>
            </Card>
        )
    }

    return (
        <Card className="w-full max-w-md mx-auto mt-10">
            <CardHeader>
                <CardTitle>{form.name}</CardTitle>
                <CardDescription>Please fill out the form below.</CardDescription>
            </CardHeader>
            <form action={handleSubmit}>
                <CardContent className="space-y-4">
                    {schema.map((field) => (
                        <div key={field.id} className="space-y-2">
                            <Label htmlFor={field.id}>
                                {field.label} {field.required && <span className="text-red-500">*</span>}
                            </Label>
                            {field.type === 'textarea' ? (
                                <Textarea
                                    id={field.id}
                                    name={field.id}
                                    required={field.required}
                                    placeholder={`Enter ${field.label.toLowerCase()}`}
                                />
                            ) : (
                                <Input
                                    type={field.type}
                                    id={field.id}
                                    name={field.id}
                                    required={field.required}
                                    placeholder={`Enter ${field.label.toLowerCase()}`}
                                />
                            )}
                        </div>
                    ))}
                </CardContent>
                <CardFooter>
                    <Button type="submit" className="w-full" disabled={loading}>
                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Submit
                    </Button>
                </CardFooter>
            </form>
        </Card>
    )
}
