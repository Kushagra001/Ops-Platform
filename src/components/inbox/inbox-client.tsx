'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import { getMessages, sendMessage } from '@/actions/inbox'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Send, User } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

type Message = {
    id: string
    content: string
    direction: string
    createdAt: Date
}

type Conversation = {
    id: string
    contact: { name: string | null, email: string | null }
    messages: Message[]
}

export function InboxClient({ initialConversations }: { initialConversations: any[] }) {
    const [selectedId, setSelectedId] = useState<string | null>(initialConversations[0]?.id || null)
    const [messages, setMessages] = useState<Message[]>([])
    const [loading, setLoading] = useState(false)
    const [replyText, setReplyText] = useState('')

    // Load messages when selection changes
    // In a real app, use SWR/React Query or useEffect
    const handleSelect = async (id: string) => {
        setSelectedId(id)
        setLoading(true)
        const msgs = await getMessages(id)
        setMessages(msgs)
        setLoading(false)
    }

    // Initial load for first conversation
    useState(() => {
        if (selectedId) handleSelect(selectedId)
    })

    const handleSend = async () => {
        if (!selectedId || !replyText) return

        // Optimistic UI could go here
        await sendMessage(selectedId, replyText)
        setReplyText('')
        // Refresh
        handleSelect(selectedId)
    }

    const selectedConv = initialConversations.find(c => c.id === selectedId)

    return (
        <div className="flex flex-1 border rounded-lg overflow-hidden bg-white dark:bg-gray-800 shadow-sm">
            {/* Left Sidebar: Thread List */}
            <div className="w-1/3 border-r bg-gray-50 dark:bg-gray-900/50 flex flex-col">
                <div className="p-4 border-b">
                    <Input placeholder="Search messages..." />
                </div>
                <ScrollArea className="flex-1">
                    {initialConversations.map((conv) => (
                        <button
                            key={conv.id}
                            onClick={() => handleSelect(conv.id)}
                            className={cn(
                                "flex flex-col items-start gap-2 rounded-lg border p-3 text-left text-sm transition-all hover:bg-accent m-2 w-[calc(100%-16px)]",
                                selectedId === conv.id && "bg-muted font-medium bg-gray-200 dark:bg-gray-700"
                            )}
                        >
                            <div className="flex w-full flex-col gap-1">
                                <div className="flex items-center">
                                    <div className="flex items-center gap-2">
                                        <div className="font-semibold text-lg">{conv.contact.name}</div>
                                    </div>
                                    <div className="ml-auto text-xs text-muted-foreground">
                                        {conv.updatedAt && formatDistanceToNow(new Date(conv.updatedAt), { addSuffix: true })}
                                    </div>
                                </div>
                                <div className="line-clamp-2 text-xs text-muted-foreground">
                                    {conv.messages[0]?.content.substring(0, 300) || "No messages yet"}
                                </div>
                            </div>
                        </button>
                    ))}
                </ScrollArea>
            </div>

            {/* Main Chat Area */}
            <div className="flex-1 flex flex-col">
                {selectedId ? (
                    <>
                        {/* Header */}
                        <div className="p-4 border-b flex items-center justify-between bg-white dark:bg-gray-800">
                            <div className="flex items-center gap-3">
                                <Avatar>
                                    <AvatarFallback>{selectedConv?.contact.name?.substring(0, 2).toUpperCase()}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <h3 className="font-bold">{selectedConv?.contact.name}</h3>
                                    <p className="text-xs text-muted-foreground">{selectedConv?.contact.email}</p>
                                </div>
                            </div>
                        </div>

                        {/* Messages */}
                        <ScrollArea className="flex-1 p-4 bg-gray-100/50 dark:bg-gray-900/50">
                            <div className="space-y-4">
                                {messages.map((msg) => (
                                    <div
                                        key={msg.id}
                                        className={cn(
                                            "flex w-max max-w-[75%] flex-col gap-2 rounded-lg px-3 py-2 text-sm",
                                            msg.direction === "OUTBOUND"
                                                ? "ml-auto bg-indigo-600 text-white"
                                                : "bg-white text-gray-900 dark:bg-gray-700 dark:text-gray-100 border"
                                        )}
                                    >
                                        {msg.content}
                                    </div>
                                ))}
                                {loading && <div className="text-center text-xs text-muted-foreground">Loading...</div>}
                            </div>
                        </ScrollArea>

                        {/* Composer */}
                        <div className="p-4 bg-white dark:bg-gray-800 border-t">
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault()
                                    handleSend()
                                }}
                                className="flex items-center gap-2"
                            >
                                <Input
                                    value={replyText}
                                    onChange={(e) => setReplyText(e.target.value)}
                                    placeholder="Type your reply..."
                                    className="flex-1"
                                />
                                <Button type="submit" size="icon" disabled={!replyText}>
                                    <Send className="h-4 w-4" />
                                    <span className="sr-only">Send</span>
                                </Button>
                            </form>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex items-center justify-center text-muted-foreground">
                        Select a conversation to start chatting.
                    </div>
                )}
            </div>
        </div>
    )
}
