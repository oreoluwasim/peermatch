import { useState, useEffect, useRef } from 'react'
import AdminSidebar from '../components/AdminSidebar'
import {
    getAdminSupportConversations,
    getAdminConversationMessages,
    adminReply,
    adminResolveConversation
} from '../services/api'

const STATUS_STYLES = {
    open: 'bg-green-50 text-green-700',
    escalated: 'bg-amber-50 text-amber-700',
    resolved: 'bg-gray-100 text-gray-500'
}

export default function AdminSupport() {
    const [conversations, setConversations] = useState([])
    const [active, setActive] = useState(null)
    const [messages, setMessages] = useState([])
    const [reply, setReply] = useState('')
    const [loading, setLoading] = useState(true)
    const [sending, setSending] = useState(false)
    const [toast, setToast] = useState(null)
    const bottomRef = useRef(null)

    useEffect(() => {
        getAdminSupportConversations()
            .then(data => {
                const convos = data.conversations || []
                setConversations(convos)
                if (convos.length > 0) loadConversation(convos[0])
            })
            .catch(() => { })
            .finally(() => setLoading(false))
    }, [])

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    const showToast = (msg, type = 'success') => {
        setToast({ msg, type })
        setTimeout(() => setToast(null), 3000)
    }

    const loadConversation = async (convo) => {
        setActive(convo)
        try {
            const data = await getAdminConversationMessages(convo.id)
            setMessages(data.messages || [])
        } catch {
            setMessages([])
        }
    }

    const handleReply = async () => {
        if (!reply.trim() || !active) return
        setSending(true)
        try {
            await adminReply(active.id, reply)
            setMessages(prev => [...prev, {
                id: Date.now(),
                sender: 'admin',
                content: reply,
                createdAt: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
            }])
            setReply('')
            showToast('Reply sent')
        } catch {
            showToast('Could not send reply', 'error')
        } finally {
            setSending(false)
        }
    }

    const handleResolve = async () => {
        if (!active) return
        try {
            await adminResolveConversation(active.id)
            setConversations(prev =>
                prev.map(c => c.id === active.id ? { ...c, status: 'resolved' } : c)
            )
            setActive(prev => ({ ...prev, status: 'resolved' }))
            showToast('Conversation resolved')
        } catch {
            showToast('Could not resolve conversation', 'error')
        }
    }

    if (loading) return (
        <div className="flex h-screen bg-gray-50">
            <AdminSidebar />
            <main className="flex-1 flex items-center justify-center">
                <p className="text-sm text-gray-500">Loading support conversations...</p>
            </main>
        </div>
    )

    return (
        <div className="flex h-screen bg-gray-50">
            <AdminSidebar />

            {toast && (
                <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-lg text-sm font-medium shadow-lg ${toast.type === 'success'
                    ? 'bg-green-50 text-green-800 border border-green-200'
                    : 'bg-red-50 text-red-800 border border-red-200'
                    }`}>
                    {toast.type === 'success' ? '✓ ' : '✕ '}{toast.msg}
                </div>
            )}

            <div className="flex-1 flex overflow-hidden">

                {/* Conversation list */}
                <div className="w-64 bg-white border-r border-gray-100 flex flex-col">
                    <div className="p-4 border-b border-gray-100">
                        <p className="text-sm font-medium text-gray-900">Support inbox</p>
                        <p className="text-xs text-gray-400 mt-0.5">
                            {conversations.filter(c => c.status !== 'resolved').length} active
                        </p>
                    </div>
                    <div className="flex-1 overflow-auto">
                        {conversations.length === 0 ? (
                            <p className="text-xs text-gray-400 text-center p-4">No conversations yet</p>
                        ) : conversations.map(c => (
                            <div key={c.id} onClick={() => loadConversation(c)}
                                className={`p-3 border-b border-gray-50 cursor-pointer transition-colors ${active?.id === c.id ? 'bg-red-50' : 'hover:bg-gray-50'
                                    }`}>
                                <div className="flex items-center justify-between mb-1">
                                    <p className="text-xs font-medium text-gray-900">{c.userName}</p>
                                    <span className={`text-xs px-1.5 py-0.5 rounded-full ${STATUS_STYLES[c.status] || STATUS_STYLES.open}`}>
                                        {c.status}
                                    </span>
                                </div>
                                <p className="text-xs text-gray-500 capitalize mb-1">{c.userRole}</p>
                                <p className="text-xs text-gray-400 truncate">{c.lastMessage}</p>
                                {c.disputeId && (
                                    <p className="text-xs text-amber-600 mt-0.5">Re: Dispute #{c.disputeId}</p>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Conversation pane */}
                {!active ? (
                    <div className="flex-1 flex items-center justify-center">
                        <p className="text-sm text-gray-400">Select a conversation</p>
                    </div>
                ) : (
                    <div className="flex-1 flex flex-col">
                        <div className="bg-white border-b border-gray-100 px-5 py-3 flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-900">{active.userName}</p>
                                <p className="text-xs text-gray-400 capitalize">{active.userRole}
                                    {active.disputeId && <span className="text-amber-600"> · Dispute #{active.disputeId}</span>}
                                </p>
                            </div>
                            {active.status !== 'resolved' && (
                                <button onClick={handleResolve}
                                    className="text-xs px-3 py-1.5 border border-teal-200 text-teal-700 rounded-lg hover:bg-teal-50 transition-colors">
                                    Mark resolved
                                </button>
                            )}
                        </div>

                        <div className="flex-1 overflow-auto p-5 space-y-3">
                            {messages.map((m, i) => (
                                <div key={m.id || i} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    {m.sender !== 'user' && (
                                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium mr-2 flex-shrink-0 mt-0.5 ${m.sender === 'admin' ? 'bg-red-50 text-red-700' : 'bg-purple-50 text-purple-700'
                                            }`}>
                                            {m.sender === 'admin' ? 'A' : 'AI'}
                                        </div>
                                    )}
                                    <div className="max-w-sm">
                                        {m.sender !== 'user' && (
                                            <p className="text-xs text-gray-400 mb-1">
                                                {m.sender === 'admin' ? 'You' : 'AI'} · {m.createdAt}
                                            </p>
                                        )}
                                        <div className={`px-3 py-2 rounded-xl text-sm ${m.sender === 'user'
                                            ? 'bg-gray-100 text-gray-900 rounded-br-sm'
                                            : m.sender === 'admin'
                                                ? 'bg-red-50 text-gray-900 border border-red-100 rounded-bl-sm'
                                                : 'bg-white text-gray-900 border border-gray-100 rounded-bl-sm'
                                            }`}>
                                            {m.content}
                                        </div>
                                        {m.sender === 'user' && (
                                            <p className="text-xs text-gray-400 mt-1 text-right">{m.createdAt}</p>
                                        )}
                                    </div>
                                </div>
                            ))}
                            <div ref={bottomRef} />
                        </div>

                        {active.status !== 'resolved' && (
                            <div className="bg-white border-t border-gray-100 p-4 flex gap-2">
                                <input
                                    value={reply}
                                    onChange={e => setReply(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && handleReply()}
                                    placeholder="Reply as admin..."
                                    className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-red-300"
                                />
                                <button onClick={handleReply} disabled={!reply.trim() || sending}
                                    className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center hover:bg-red-700 disabled:opacity-40 transition-colors">
                                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="white" strokeWidth="1.8">
                                        <path d="M12 7H2M8 3l4 4-4 4" />
                                    </svg>
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}