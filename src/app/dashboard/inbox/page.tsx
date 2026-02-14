import { getConversations } from '@/actions/inbox'
import { InboxClient } from '@/components/inbox/inbox-client'

export default async function InboxPage() {
    const conversations = await getConversations()

    return (
        <div className="h-[calc(100vh-100px)] flex flex-col">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-3xl font-bold tracking-tight">Inbox</h2>
            </div>

            <InboxClient initialConversations={conversations} />
        </div>
    )
}
