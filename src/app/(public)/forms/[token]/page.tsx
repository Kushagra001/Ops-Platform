import { notFound } from 'next/navigation'
import { getPublicForm } from '@/actions/forms'
import PublicFormRenderer from '@/components/forms/public-renderer'

export default async function PublicFormPage({ params }: { params: { token: string } }) {
    const form = await getPublicForm(params.token)

    if (!form || !form.isPublic) {
        notFound()
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 flex items-start justify-center">
            <PublicFormRenderer form={form} token={params.token} />
        </div>
    )
}
