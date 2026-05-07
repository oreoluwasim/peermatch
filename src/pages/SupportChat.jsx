import { useState, useEffect, useRef } from 'react'
import { useAuth } from '../services/authContext'
import Sidebar from '../components/Sidebar'
import TutorSidebar from '../components/TutorSidebar'
import { sendSupportMessage, getSupportConversation, closeSupportConversation } from '../services/api'

export default function SupportChat() {
    const { user } = useAuth()
    const [messages, setMessages] = useState([])
    const [input, setInput] = useState('')
    const [loading, setLoading] = useState(true)
    const [sending, setSending] = useState(false)
    const [status, setStatus] = useState('open')
    const bottomRef = useRef(null)

    const SidebarComponent = user?.role === 'tutor' ? TutorSidebar : Sidebar

    useEffect(() => {
        getSupportConversation()
            .then(data => {
                setMessages(data.messages || [])
                if (data.conversation) setStatus(data.conversation.status)
            })
            .catch(() => { })
            .finally(() => setLoading(false))
    }, [])

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    const handleSend = async () => {
        if (!input.trim() || sending) return
        const text = input.trim()
        setInput('')
        setSending(true)

        // Optimistically add user message
        const tempUserMsg = {
            id: Date.now(),
            sender: 'user',
            content: text,
            createdAt: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
        }
        setMessages(prev => [...prev, tempUserMsg])

        try {
            const res = await sendSupportMessage(text)
            const aiMsg = {
                id: Date.now() + 1,
                sender: res.escalated ? 'admin' : 'ai',
                content: res.answer,
                createdAt: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
            }
            setMessages(prev => [...prev, aiMsg])
            setStatus(res.status)
        } catch {
            setMessages(prev => [...prev, {
                id: Date.now() + 1,
                sender: 'ai',
                content: 'Something went wrong. Please try again.',
                createdAt: ''
            }])
        } finally {
            setSending(false)
        }
    }

    const handleClose = async () => {
        await closeSupportConversation()
        setStatus('resolved')
        setMessages([])
    }

    return (
        <div className="flex h-screen bg-gray-50">
            <SidebarComponent />
            <div className="flex-1 flex flex-col overflow-hidden">

                {/* Header */}
                <div className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-purple-50 flex items-center justify-center">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6d28d9" strokeWidth="2">
                                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                            </svg>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-900">PeerMatch Support</p>
                            <div className="flex items-center gap-1.5">
                                <div className={`w-1.5 h-1.5 rounded-full ${status === 'escalated' ? 'bg-amber-500' :
                                    status === 'resolved' ? 'bg-gray-400' : 'bg-green-500'
                                    }`}></div>
                                <p className="text-xs text-gray-400">
                                    {status === 'escalated' ? 'Escalated to admin' :
                                        status === 'resolved' ? 'Conversation closed' : 'AI support active'}
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {/* Refresh button — checks for admin replies and status updates */}
                        <button
                            onClick={() => {
                                getSupportConversation()
                                    .then(data => {
                                        setMessages(data.messages || [])
                                        if (data.conversation) setStatus(data.conversation.status)
                                    })
                                    .catch(() => { })
                            }}
                            className="text-xs text-gray-400 hover:text-gray-600 border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-50 flex items-center gap-1.5 transition-colors">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="23 4 23 10 17 10" />
                                <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
                            </svg>
                            Refresh
                        </button>
                        {status !== 'resolved' && messages.length > 0 && (
                            <button onClick={handleClose}
                                className="text-xs text-gray-400 hover:text-gray-600 border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition-colors">
                                Close conversation
                            </button>
                        )}
                    </div>
                </div>
                {/* Messages */}
                <div className="flex-1 overflow-auto p-6 space-y-4">
                    {loading ? (
                        <p className="text-xs text-gray-400 text-center">Loading...</p>
                    ) : messages.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-center">
                            <div className="w-14 h-14 rounded-full bg-purple-50 flex items-center justify-center mb-4">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#6d28d9" strokeWidth="1.5">
                                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                                </svg>
                            </div>
                            <p className="text-sm font-medium text-gray-900 mb-1">How can we help?</p>
                            <p className="text-xs text-gray-400 max-w-xs">
                                Ask anything about PeerMatch — matching, sessions, payments, or your account.
                                Type <span className="font-medium">"speak to admin"</span> to reach a human.
                            </p>
                        </div>
                    ) : (
                        messages.map((m, i) => (
                            <div key={m.id || i} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                                {m.sender !== 'user' && (
                                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium mr-2 flex-shrink-0 mt-0.5 ${m.sender === 'admin' ? 'bg-red-50 text-red-700' : 'bg-purple-50 text-purple-700'
                                        }`}>
                                        {m.sender === 'admin' ? 'A' : 'AI'}
                                    </div>
                                )}
                                <div className={`max-w-sm ${m.sender === 'user' ? '' : ''}`}>
                                    {m.sender !== 'user' && (
                                        <p className="text-xs text-gray-400 mb-1 ml-0.5">
                                            {m.sender === 'admin' ? 'Admin' : 'PeerMatch Support'} · {m.createdAt}
                                        </p>
                                    )}
                                    <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${m.sender === 'user'
                                        ? 'bg-purple-700 text-white rounded-br-sm'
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
                        ))
                    )}
                    {sending && (
                        <div className="flex justify-start">
                            <div className="w-7 h-7 rounded-full bg-purple-50 flex items-center justify-center text-xs font-medium text-purple-700 mr-2">
                                AI
                            </div>
                            <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-sm px-4 py-3">
                                <div className="flex gap-1">
                                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                                </div>
                            </div>
                        </div>
                    )}
                    {status === 'escalated' && (
                        <div className="flex justify-center">
                            <span className="text-xs bg-amber-50 text-amber-700 border border-amber-200 px-3 py-1.5 rounded-full">
                                Your conversation has been escalated — an admin will respond shortly
                            </span>
                        </div>
                    )}
                    {status === 'resolved' && (
                        <div className="flex justify-center">
                            <span className="text-xs bg-gray-100 text-gray-500 px-3 py-1.5 rounded-full">
                                This conversation is closed
                            </span>
                        </div>
                    )}
                    <div ref={bottomRef} />
                </div>

                {/* Input */}
                {status !== 'resolved' && (
                    <div className="bg-white border-t border-gray-100 p-4 flex gap-2">
                        <input
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
                            placeholder="Ask a question about PeerMatch..."
                            disabled={sending}
                            className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-purple-400 disabled:bg-gray-50"
                        />
                        <button onClick={handleSend} disabled={!input.trim() || sending}
                            className="w-10 h-10 bg-purple-700 rounded-xl flex items-center justify-center hover:bg-purple-800 disabled:opacity-40 transition-colors">
                            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="white" strokeWidth="1.8">
                                <path d="M12 7H2M8 3l4 4-4 4" />
                            </svg>
                        </button>
                    </div>
                )}
                {status === 'resolved' && (
                    <div className="bg-white border-t border-gray-100 p-4 text-center">
                        <button onClick={() => { setStatus('open'); setMessages([]) }}
                            className="text-sm text-purple-700 hover:underline">
                            Start a new conversation
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}