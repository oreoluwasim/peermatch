import { useState, useEffect, useRef } from 'react'
import { useAuth } from '../services/authContext'
import { useSearchParams } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import TutorSidebar from '../components/TutorSidebar'
import { getContacts, getConversation, sendMessage } from '../services/api'

const avatarColors = [
  { bg: 'bg-teal-50', text: 'text-teal-800' },
  { bg: 'bg-purple-50', text: 'text-purple-800' },
  { bg: 'bg-amber-50', text: 'text-amber-800' },
  { bg: 'bg-blue-50', text: 'text-blue-800' },
]

export default function Messaging() {
  const { user } = useAuth()
  const [searchParams] = useSearchParams()
  const [contacts, setContacts] = useState([])
  const [active, setActive] = useState(null)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loadingContacts, setLoadingContacts] = useState(true)
  const [loadingMsgs, setLoadingMsgs] = useState(false)
  const bottomRef = useRef(null)

  const SidebarComponent = user?.role === 'tutor' ? TutorSidebar : Sidebar

  useEffect(() => {
    const targetUserId = searchParams.get('user')
    getContacts()
      .then(data => {
        const c = data.contacts || []
        setContacts(c)

        if (targetUserId) {
          // Try to find them in existing contacts
          const found = c.find(contact => String(contact.id) === String(targetUserId))
          if (found) {
            setActive(found)
          } else {
            // Not in contacts yet (no messages exchanged) — create a stub so the
            // conversation pane opens and they can send the first message
            const API = import.meta.env.VITE_API_URL
            const token = localStorage.getItem('token')
            fetch(`${API}/auth/user/${targetUserId}`, {
              headers: { Authorization: `Bearer ${token}` }
            })
              .then(r => r.ok ? r.json() : null)
              .then(peer => {
                if (peer) {
                  const stub = {
                    id: peer.id,
                    name: `${peer.first_name} ${peer.last_name}`,
                    initials: `${peer.first_name[0]}${peer.last_name[0]}`.toUpperCase(),
                    role: peer.role,
                    lastMessage: '',
                    unread: 0
                  }
                  setContacts(prev => [stub, ...prev])
                  setActive(stub)
                }
              })
              .catch(() => { })
          }
        } else if (c.length > 0) {
          setActive(c[0])
        }
      })
      .catch(() => { })
      .finally(() => setLoadingContacts(false))
  }, [])

  useEffect(() => {
    if (!active) return
    setLoadingMsgs(true)
    getConversation(active.id)
      .then(data => setMessages(data.messages || []))
      .catch(() => { })
      .finally(() => setLoadingMsgs(false))
  }, [active])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = async () => {
    if (!input.trim() || !active) return
    const text = input.trim()
    setInput('')
    try {
      const newMsg = await sendMessage(active.id, text)
      setMessages(prev => [...prev, newMsg])
      // Update contact list to show this person if they were a stub
      setContacts(prev => {
        const exists = prev.find(c => c.id === active.id)
        if (!exists) return [{ ...active, lastMessage: text }, ...prev]
        return prev.map(c => c.id === active.id ? { ...c, lastMessage: text } : c)
      })
    } catch {
      alert('Could not send message. You can only message matched peers.')
    }
  }

  const getColor = (index) => avatarColors[index % avatarColors.length]

  if (loadingContacts) return (
    <div className="flex h-screen bg-gray-50">
      <SidebarComponent />
      <main className="flex-1 flex items-center justify-center">
        <p className="text-sm text-gray-500">Loading messages...</p>
      </main>
    </div>
  )

  return (
    <div className="flex h-screen bg-gray-50">
      <SidebarComponent />
      <div className="flex-1 flex overflow-hidden bg-white">

        {/* Contact list */}
        <div className="w-56 border-r border-gray-100 flex flex-col">
          <div className="p-4 border-b border-gray-100">
            <p className="text-sm font-medium text-gray-900">Messages</p>
          </div>
          {contacts.length === 0 ? (
            <div className="flex-1 flex items-center justify-center p-4">
              <p className="text-xs text-gray-400 text-center">No conversations yet</p>
            </div>
          ) : contacts.map((c, i) => {
            const color = getColor(i)
            return (
              <div key={c.id} onClick={() => setActive(c)}
                className={`flex items-center gap-3 p-3 cursor-pointer border-b border-gray-50 transition-colors ${active?.id === c.id ? 'bg-purple-50' : 'hover:bg-gray-50'
                  }`}>
                <div className={`w-9 h-9 rounded-full ${color.bg} flex items-center justify-center text-xs font-medium ${color.text} flex-shrink-0`}>
                  {c.initials}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-gray-900">{c.name}</p>
                  <p className="text-xs text-gray-500 truncate">{c.lastMessage}</p>
                </div>
                {c.unread > 0 && (
                  <span className="w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    {c.unread}
                  </span>
                )}
              </div>
            )
          })}
        </div>

        {/* Conversation pane */}
        {!active ? (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-sm text-gray-400">Select a conversation</p>
          </div>
        ) : (
          <div className="flex-1 flex flex-col">
            <div className="border-b border-gray-100 px-4 py-3 flex items-center gap-3">
              <div className={`w-8 h-8 rounded-full ${getColor(contacts.findIndex(c => c.id === active.id)).bg} flex items-center justify-center text-xs font-medium ${getColor(contacts.findIndex(c => c.id === active.id)).text}`}>
                {active.initials}
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">{active.name}</p>
                <p className="text-xs text-gray-400 capitalize">{active.role}</p>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-4 space-y-3">
              {loadingMsgs ? (
                <p className="text-xs text-gray-400 text-center">Loading...</p>
              ) : messages.length === 0 ? (
                <p className="text-xs text-gray-400 text-center mt-8">No messages yet — say hello!</p>
              ) : messages.map((m, i) => (
                <div key={i} className={`flex ${m.from === 'me' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`px-3 py-2 rounded-xl text-sm max-w-xs ${m.from === 'me'
                    ? 'bg-purple-700 text-white rounded-br-sm'
                    : 'bg-gray-100 text-gray-900 rounded-bl-sm'
                    }`}>
                    {m.text}
                  </div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>

            <div className="border-t border-gray-100 p-3 flex gap-2">
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && send()}
                placeholder="Type a message..."
                className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-purple-500"
              />
              <button onClick={send}
                className="w-9 h-9 bg-purple-700 rounded-lg flex items-center justify-center hover:bg-purple-800">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="white" strokeWidth="1.8">
                  <path d="M12 7H2M8 3l4 4-4 4" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}