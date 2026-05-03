import { useState, useRef, useEffect } from 'react'
import Sidebar from '../components/Sidebar'
import { uploadMaterial, getMaterials, queryAI, deleteMaterial } from '../services/api'

const initialMessages = [{
  role: 'bot',
  text: 'Hi! Upload your notes and ask me anything — I will answer based on your uploaded materials.',
  source: null
}]

export default function AIStudyBot() {
  const [messages, setMessages] = useState(initialMessages)
  const [input, setInput] = useState('')
  const [files, setFiles] = useState([])
  const [mode, setMode] = useState('Practice questions')
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)
  const bottomRef = useRef()

  useEffect(() => {
    getMaterials()
      .then(data => setFiles(data.materials || []))
      .catch(() => {})
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleUpload = async (e) => {
    if (!e.target.files.length) return
    const file = e.target.files[0]
    setUploading(true)
    const tempFile = { filename: file.name, is_indexed: false, temp: true }
    setFiles(prev => [...prev, tempFile])
    try {
      await uploadMaterial(file)
      const data = await getMaterials()
      setFiles(data.materials || [])
      setMessages(prev => [...prev, {
        role: 'bot',
        text: `I have indexed "${file.name}" and it is now ready to query. What would you like to know about it?`,
        source: null
      }])
    } catch (err) {
      setFiles(prev => prev.filter(f => !f.temp))
      setMessages(prev => [...prev, {
        role: 'bot',
        text: 'Sorry, I could not index that file. Please try again with a PDF or text file.',
        source: null
      }])
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async () => {
    if (!confirmDeleteId) return
    try {
      await deleteMaterial(confirmDeleteId)
      setFiles(prev => prev.filter(f => f.id !== confirmDeleteId))
    } catch {
      alert('Could not delete file.')
    } finally {
      setConfirmDeleteId(null)
    }
  }

  const send = async () => {
    if (!input.trim() || loading) return
    const question = input.trim()
    const modePrefix = mode === 'Practice questions'
      ? 'Generate 3 practice questions about: '
      : mode === 'Summary'
      ? 'Summarise the key points about: '
      : 'Explain clearly with examples: '

    const fullQuestion = mode === 'Practice questions' || mode === 'Summary'
      ? modePrefix + question
      : question

    setMessages(prev => [...prev, { role: 'user', text: question }])
    setInput('')
    setLoading(true)
    setMessages(prev => [...prev, {
      role: 'bot', text: '...', source: null, isLoading: true
    }])

    try {
      const fileIds = files.filter(f => f.id).map(f => f.id)
      const result = await queryAI(fullQuestion, fileIds)
      setMessages(prev => [
        ...prev.filter(m => !m.isLoading),
        {
          role: 'bot',
          text: result.answer,
          source: result.sources?.length > 0 ? result.sources.join(', ') : null
        }
      ])
    } catch (err) {
      setMessages(prev => [
        ...prev.filter(m => !m.isLoading),
        {
          role: 'bot',
          text: 'Sorry, I could not process your query. Please try again.',
          source: null
        }
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex overflow-hidden">

        {/* Chat area */}
        <div className="flex-1 flex flex-col">
          <div className="bg-white border-b border-gray-100 px-6 py-3 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-900">AI study bot</p>
              <p className="text-xs text-gray-500">
                Powered by Gemini + RAG · answers grounded in your notes
              </p>
            </div>
            <span className="text-xs bg-purple-50 text-purple-800 border border-purple-200 px-3 py-1 rounded-full">
              {files.filter(f => f.is_indexed).length} files in context
            </span>
          </div>

          <div className="flex-1 overflow-auto p-4 space-y-4">
            {messages.map((m, i) => (
              <div key={i}
                className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'} max-w-[80%] ${m.role === 'user' ? 'ml-auto' : ''}`}>
                {m.role === 'bot' && (
                  <p className="text-xs text-purple-700 font-medium mb-1">Study bot</p>
                )}
                <div className={`px-4 py-2.5 rounded-xl text-sm leading-relaxed whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'bg-purple-700 text-white rounded-br-sm'
                    : m.isLoading
                    ? 'bg-white border border-gray-100 text-gray-400 italic rounded-bl-sm'
                    : 'bg-white border border-gray-100 text-gray-900 rounded-bl-sm'
                }`}>
                  {m.isLoading ? 'Thinking...' : m.text}
                </div>
                {m.source && (
                  <span className="text-xs mt-1 bg-teal-50 text-teal-700 px-2 py-0.5 rounded-full">
                    Source: {m.source}
                  </span>
                )}
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          <div className="flex flex-wrap gap-2 px-4 pb-2">
            {['Summarise this topic', 'Give me 3 practice questions', 'Explain like a beginner', 'Give me an example'].map(s => (
              <button key={s} onClick={() => setInput(s)}
                className="text-xs px-3 py-1.5 border border-gray-200 rounded-full text-gray-500 hover:border-purple-400 hover:text-purple-700 transition-colors">
                {s}
              </button>
            ))}
          </div>

          <div className="bg-white border-t border-gray-100 p-3 flex items-center gap-2">
            <label className={`w-9 h-9 border border-gray-200 rounded-lg flex items-center justify-center cursor-pointer hover:bg-gray-50 ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M8 10V4M5 7l3-3 3 3"/><path d="M3 12h10"/>
              </svg>
              <input type="file" accept=".pdf,.txt,.docx" className="hidden"
                onChange={handleUpload} disabled={uploading} />
            </label>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
              placeholder="Ask anything about your notes..."
              className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-purple-500"
              disabled={loading}
            />
            <button onClick={send} disabled={loading || !input.trim()}
              className="w-9 h-9 bg-purple-700 rounded-lg flex items-center justify-center hover:bg-purple-800 disabled:opacity-50 transition-colors">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="white" strokeWidth="1.8">
                <path d="M12 7H2M8 3l4 4-4 4"/>
              </svg>
            </button>
          </div>
        </div>

        {/* Sidebar */}
        <div className="w-56 bg-white border-l border-gray-100 p-4 flex flex-col">
          <p className="text-xs font-medium text-gray-900 mb-1">Uploaded materials</p>
          <p className="text-xs text-gray-500 mb-3">Bot answers from these only</p>

          <label className={`border border-dashed border-gray-300 rounded-lg p-3 text-center cursor-pointer hover:border-purple-400 hover:bg-purple-50 transition-colors mb-3 ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5"
              className="mx-auto mb-1 text-gray-400">
              <path d="M10 13V5M6 9l4-4 4 4"/><path d="M3 15v1a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-1"/>
            </svg>
            <p className="text-xs text-gray-500">{uploading ? 'Indexing...' : 'Click to upload'}</p>
            <p className="text-xs text-gray-400 mt-0.5">PDF, TXT · max 20MB</p>
            <input type="file" accept=".pdf,.txt,.docx" className="hidden"
              onChange={handleUpload} disabled={uploading} />
          </label>

          {files.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-4">No files uploaded yet</p>
          ) : (
            <div className="space-y-2 mb-4 overflow-auto flex-1">
              {files.map((f, i) => (
                <div key={f.id || i} className="flex items-center gap-2 p-2 border border-gray-100 rounded-lg">
                  <div className="w-7 h-7 bg-purple-50 rounded flex items-center justify-center flex-shrink-0">
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#534AB7" strokeWidth="1.5">
                      <rect x="1" y="0.5" width="10" height="11" rx="1.5"/>
                      <path d="M3 4h6M3 6h6M3 8h4"/>
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-900 truncate">
                      {f.filename || f.name || 'Unknown file'}
                    </p>
                    <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                      f.is_indexed
                        ? 'bg-teal-50 text-teal-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}>
                      {f.is_indexed ? 'Ready' : 'Indexing'}
                    </span>
                  </div>
                  {f.id && (
                    <button
                      onClick={() => setConfirmDeleteId(f.id)}
                      className="text-gray-300 hover:text-red-500 transition-colors flex-shrink-0"
                      title="Remove file">
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M2 2l8 8M10 2l-8 8"/>
                      </svg>
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          <hr className="border-gray-100 mb-3" />
          <p className="text-xs font-medium text-gray-900 mb-2">Response mode</p>
          {['Practice questions', 'Concept breakdown', 'Summary'].map(m => (
            <button key={m} onClick={() => setMode(m)}
              className={`flex items-center gap-2 p-2 rounded-lg border mb-1.5 text-left transition-colors ${
                mode === m ? 'border-purple-400 bg-purple-50' : 'border-gray-100 hover:border-gray-300'
              }`}>
              <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                m === 'Practice questions' ? 'bg-purple-600' :
                m === 'Concept breakdown' ? 'bg-teal-600' : 'bg-amber-500'
              }`}></div>
              <span className="text-xs text-gray-700">{m}</span>
            </button>
          ))}

          <div className="mt-auto pt-3 border-t border-gray-100">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-teal-500"></div>
              <p className="text-xs text-gray-500">Gemini AI active</p>
            </div>
            <p className="text-xs text-gray-400 mt-0.5 pl-3.5">gemini-2.5-flash · RAG enabled</p>
          </div>
        </div>

      </div>

      {/* Delete confirmation modal */}
      {confirmDeleteId && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
            <h2 className="text-base font-medium text-gray-900 mb-2">Remove this file?</h2>
            <p className="text-sm text-gray-500 mb-6">
              This will permanently remove the file and its indexed data from your study bot. This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmDeleteId(null)}
                className="flex-1 py-2.5 border border-gray-200 text-gray-600 text-sm rounded-lg hover:bg-gray-50 transition-colors">
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 py-2.5 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition-colors">
                Yes, remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}