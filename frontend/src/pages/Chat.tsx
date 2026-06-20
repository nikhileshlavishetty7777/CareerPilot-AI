import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Plus, Trash2, MessageSquare, Bot, User, Sparkles } from 'lucide-react'
import { chatAPI } from '../api'
import { Spinner } from '../components/ui'
import { useAuthStore } from '../store/authStore'
import ReactMarkdown from 'react-markdown'
import toast from 'react-hot-toast'
import { v4 as uuidv4 } from 'uuid'

// simple uuid fallback
function genId() {
  return Math.random().toString(36).substring(2) + Date.now().toString(36)
}

const STARTERS = [
  'What career suits my skills best?',
  'How do I transition to software engineering?',
  'What skills should I learn for AI/ML?',
  'How do I negotiate a higher salary?',
  'Review my career path and suggest improvements',
  'What certifications should I get for cloud computing?',
]

interface Message { role: 'user' | 'assistant'; content: string }

export default function Chat() {
  const { user } = useAuthStore()
  const [sessions, setSessions] = useState<any[]>([])
  const [sessionId, setSessionId] = useState<string>(genId())
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    loadSessions()
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const loadSessions = async () => {
    try {
      const res = await chatAPI.getSessions()
      setSessions(res.data)
    } catch {}
  }

  const loadSession = async (sid: string) => {
    try {
      const res = await chatAPI.getSession(sid)
      setSessionId(sid)
      setMessages(res.data.messages || [])
    } catch {}
  }

  const newChat = () => {
    setSessionId(genId())
    setMessages([])
  }

  const deleteSession = async (sid: string, e: React.MouseEvent) => {
    e.stopPropagation()
    try {
      await chatAPI.deleteSession(sid)
      setSessions(prev => prev.filter(s => s.session_id !== sid))
      if (sid === sessionId) newChat()
      toast.success('Chat deleted')
    } catch {}
  }

  const send = async (text?: string) => {
    const msg = text || input.trim()
    if (!msg || sending) return
    setInput('')
    setSending(true)

    const userMsg: Message = { role: 'user', content: msg }
    setMessages(prev => [...prev, userMsg])

    try {
      const res = await chatAPI.sendMessage({ session_id: sessionId, message: msg })
      setMessages(res.data.messages)
      loadSessions()
    } catch {
      toast.error('Failed to send message')
      setMessages(prev => prev.slice(0, -1))
    } finally {
      setSending(false)
      inputRef.current?.focus()
    }
  }

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  return (
    <div className="flex h-[calc(100vh-64px)] md:h-screen overflow-hidden">
      {/* Sidebar */}
      <div className="hidden md:flex flex-col w-64 bg-white dark:bg-[#13131F] border-r border-gray-200 dark:border-white/10 flex-shrink-0">
        <div className="p-3">
          <button onClick={newChat} className="btn-primary w-full flex items-center justify-center gap-2 text-sm py-2">
            <Plus size={15} /> New Chat
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-2 space-y-1">
          <AnimatePresence>
            {sessions.map(s => (
              <motion.div
                key={s.session_id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                onClick={() => loadSession(s.session_id)}
                className={`group flex items-center gap-2 px-3 py-2.5 rounded-xl cursor-pointer transition-all text-sm ${s.session_id === sessionId ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400' : 'hover:bg-gray-100 dark:hover:bg-white/5 text-gray-700 dark:text-gray-400'}`}
              >
                <MessageSquare size={14} className="flex-shrink-0" />
                <span className="flex-1 truncate">{s.title || 'New conversation'}</span>
                <button
                  onClick={e => deleteSession(s.session_id, e)}
                  className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-500 transition-all"
                >
                  <Trash2 size={12} />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-200 dark:border-white/10 bg-white dark:bg-[#13131F]">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
            <Bot size={16} className="text-white" />
          </div>
          <div>
            <p className="font-semibold text-gray-900 dark:text-white text-sm">CareerPilot AI</p>
            <p className="text-xs text-gray-400">Your personal career advisor</p>
          </div>
          <div className="ml-auto flex items-center gap-1.5">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-xs text-gray-400">Online</span>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center gap-6">
              <div>
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center shadow-lg shadow-purple-500/25">
                  <Sparkles size={28} className="text-white" />
                </div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">How can I help your career?</h2>
                <p className="text-gray-500 dark:text-gray-400 text-sm max-w-md">
                  Ask me anything about careers, skills, salary negotiation, interview prep, or your personalized career path.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-xl">
                {STARTERS.map(s => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="text-left p-3 rounded-xl border border-gray-200 dark:border-white/10 hover:border-purple-400 dark:hover:border-purple-500 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-purple-50 dark:hover:bg-purple-500/10 transition-all"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <AnimatePresence initial={false}>
            {messages.map((m, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}
              >
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${m.role === 'user' ? 'bg-gradient-to-br from-purple-500 to-pink-500' : 'bg-gradient-to-br from-blue-500 to-cyan-500'}`}>
                  {m.role === 'user'
                    ? <span className="text-xs font-bold text-white">{user?.full_name?.[0] || 'U'}</span>
                    : <Bot size={14} className="text-white" />}
                </div>
                <div className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-gradient-to-br from-purple-500 to-blue-600 text-white rounded-tr-sm'
                    : 'bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-800 dark:text-gray-200 rounded-tl-sm'
                }`}>
                  {m.role === 'assistant'
                    ? <ReactMarkdown className="prose prose-sm dark:prose-invert max-w-none">{m.content}</ReactMarkdown>
                    : <p className="whitespace-pre-wrap">{m.content}</p>}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {sending && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
                <Bot size={14} className="text-white" />
              </div>
              <div className="bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5">
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </motion.div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-gray-200 dark:border-white/10 bg-white dark:bg-[#13131F]">
          <div className="flex gap-3 items-end max-w-4xl mx-auto">
            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder="Ask about careers, skills, interviews…"
                rows={1}
                className="input-field resize-none min-h-[44px] max-h-32 py-3 pr-4 leading-relaxed"
                style={{ height: 'auto' }}
                onInput={e => {
                  const t = e.target as HTMLTextAreaElement
                  t.style.height = 'auto'
                  t.style.height = Math.min(t.scrollHeight, 128) + 'px'
                }}
              />
            </div>
            <button
              onClick={() => send()}
              disabled={!input.trim() || sending}
              className="w-11 h-11 rounded-xl bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center flex-shrink-0 disabled:opacity-40 hover:shadow-lg hover:shadow-purple-500/25 transition-all active:scale-95"
            >
              {sending ? <Spinner size={16} /> : <Send size={16} className="text-white" />}
            </button>
          </div>
          <p className="text-xs text-gray-400 text-center mt-2">Press Enter to send · Shift+Enter for new line</p>
        </div>
      </div>
    </div>
  )
}
