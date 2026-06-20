import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { HelpCircle, ChevronDown, ChevronUp, Lightbulb, Search, RefreshCw } from 'lucide-react'
import { aiAPI } from '../api'
import { Spinner, Badge, PageHeader } from '../components/ui'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'

const DIFFICULTIES = ['easy', 'medium', 'hard']
const CATEGORY_COLORS: Record<string, string> = {
  Technical: 'blue', Behavioral: 'green', Situational: 'purple', 'System Design': 'cyan', default: 'pink'
}

export default function Interview() {
  const { user } = useAuthStore()
  const [form, setForm] = useState({ job_title: user?.target_career || '', difficulty: 'medium', count: 10 })
  const [questions, setQuestions] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [expanded, setExpanded] = useState<number | null>(null)

  const generate = async () => {
    if (!form.job_title.trim()) { toast.error('Enter a job title'); return }
    setLoading(true)
    setQuestions([])
    try {
      const res = await aiAPI.getInterviewQuestions(form)
      setQuestions(res.data.questions || [])
      toast.success(`${res.data.count} questions generated!`)
    } catch {
      toast.error('Generation failed')
    } finally {
      setLoading(false)
    }
  }

  const categoryColor = (cat: string) => CATEGORY_COLORS[cat] || CATEGORY_COLORS.default

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <PageHeader title="Interview Prep" subtitle="AI-generated practice questions tailored to your target role" />

      <div className="card mb-6">
        <div className="grid sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">Job Title</label>
            <input
              value={form.job_title}
              onChange={e => setForm(f => ({ ...f, job_title: e.target.value }))}
              onKeyDown={e => e.key === 'Enter' && generate()}
              placeholder="e.g. Senior React Developer"
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">Difficulty</label>
            <div className="flex gap-1">
              {DIFFICULTIES.map(d => (
                <button
                  key={d}
                  onClick={() => setForm(f => ({ ...f, difficulty: d }))}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-medium capitalize transition-all ${form.difficulty === d ? 'bg-purple-500 text-white' : 'bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-white/20'}`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3 mt-3">
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">Count</label>
            <select value={form.count} onChange={e => setForm(f => ({ ...f, count: parseInt(e.target.value) }))} className="input-field w-24">
              {[5, 10, 15, 20].map(n => <option key={n}>{n}</option>)}
            </select>
          </div>
          <div className="flex-1" />
          <button onClick={generate} disabled={loading} className="btn-primary flex items-center gap-2 self-end">
            {loading ? <><Spinner size={15} /><span>Generating…</span></> : <><Search size={15} /><span>Generate Questions</span></>}
          </button>
        </div>
      </div>

      {loading && (
        <div className="card flex flex-col items-center justify-center py-20 gap-4">
          <Spinner size={32} />
          <p className="text-gray-500">Generating {form.count} questions for {form.job_title}…</p>
        </div>
      )}

      {questions.length > 0 && !loading && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-500">{questions.length} questions generated</p>
            <button onClick={generate} className="text-sm text-purple-500 hover:text-purple-400 flex items-center gap-1">
              <RefreshCw size={13} /> Regenerate
            </button>
          </div>

          {questions.map((q, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="card hover:border-purple-500/30 transition-all"
            >
              <div
                className="flex items-start gap-3 cursor-pointer"
                onClick={() => setExpanded(expanded === i ? null : i)}
              >
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-500/20 to-blue-500/20 flex items-center justify-center flex-shrink-0 text-xs font-bold text-purple-600 dark:text-purple-400">
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <Badge label={q.category || 'General'} color={categoryColor(q.category)} />
                    <Badge label={q.difficulty || form.difficulty} color={q.difficulty === 'hard' ? 'red' : q.difficulty === 'easy' ? 'green' : 'blue'} />
                  </div>
                  <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{q.question}</p>
                </div>
                <div className="flex-shrink-0 text-gray-400">
                  {expanded === i ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </div>
              </div>

              <AnimatePresence>
                {expanded === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="pt-4 mt-4 border-t border-gray-100 dark:border-white/10 space-y-3">
                      {q.tip && (
                        <div className="flex gap-2 p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20">
                          <Lightbulb size={14} className="text-amber-500 flex-shrink-0 mt-0.5" />
                          <p className="text-xs text-amber-700 dark:text-amber-300"><strong>Tip:</strong> {q.tip}</p>
                        </div>
                      )}
                      {q.sample_answer && (
                        <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20">
                          <p className="text-xs font-semibold text-blue-700 dark:text-blue-400 mb-1">Sample Answer</p>
                          <p className="text-xs text-blue-700 dark:text-blue-300">{q.sample_answer}</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </motion.div>
      )}

      {questions.length === 0 && !loading && (
        <div className="card flex flex-col items-center justify-center py-20 text-center">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-500/20 to-blue-500/20 flex items-center justify-center mb-4">
            <HelpCircle size={32} className="text-purple-400" />
          </div>
          <p className="font-semibold text-gray-700 dark:text-gray-300">Generate interview questions</p>
          <p className="text-sm text-gray-400 mt-2 max-w-xs">Practice AI-curated questions for your target role with tips and sample answers.</p>
        </div>
      )}
    </div>
  )
}
