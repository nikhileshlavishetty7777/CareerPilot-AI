import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Map, Plus, CheckCircle, Circle, BookOpen, Code, ExternalLink, Clock, ChevronDown, ChevronUp } from 'lucide-react'
import { roadmapAPI } from '../api'
import { Spinner, ProgressBar, Badge, PageHeader, EmptyState } from '../components/ui'
import toast from 'react-hot-toast'

export default function Roadmap() {
  const [searchParams] = useSearchParams()
  const [roadmaps, setRoadmaps] = useState<any[]>([])
  const [active, setActive] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [target, setTarget] = useState(searchParams.get('career') || '')
  const [showForm, setShowForm] = useState(false)
  const [expandedMilestone, setExpandedMilestone] = useState<number | null>(0)

  useEffect(() => {
    loadRoadmaps()
    if (searchParams.get('career')) setShowForm(true)
  }, [])

  const loadRoadmaps = async () => {
    try {
      const res = await roadmapAPI.getMy()
      setRoadmaps(res.data)
      if (res.data.length > 0) setActive(res.data[0])
    } catch {}
    finally { setLoading(false) }
  }

  const generate = async () => {
    if (!target.trim()) { toast.error('Enter a target career'); return }
    setGenerating(true)
    try {
      const res = await roadmapAPI.generate(target)
      setRoadmaps(prev => [res.data, ...prev])
      setActive(res.data)
      setShowForm(false)
      toast.success('Roadmap generated! +20 points 🗺️')
    } catch {
      toast.error('Generation failed')
    } finally {
      setGenerating(false)
    }
  }

  const toggleMilestone = async (roadmapId: number, month: number, completed: boolean) => {
    if (!active) return
    const updated = active.milestones.map((m: any) =>
      m.month === month ? { ...m, completed } : m
    )
    const completedCount = updated.filter((m: any) => m.completed).length
    const progress = Math.round((completedCount / updated.length) * 100)
    try {
      const res = await roadmapAPI.updateProgress(roadmapId, {
        progress_percent: progress,
        milestone_updates: [{ month, completed }]
      })
      setActive(res.data)
      setRoadmaps(prev => prev.map(r => r.id === roadmapId ? res.data : r))
    } catch {}
  }

  if (loading) return <div className="flex items-center justify-center h-64"><Spinner size={32} /></div>

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <PageHeader
        title="Learning Roadmap"
        subtitle="AI-generated personalized learning paths to your dream career"
        action={
          <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2 text-sm">
            <Plus size={15} /> New Roadmap
          </button>
        }
      />

      {/* Generate form */}
      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="card mb-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Generate New Roadmap</h3>
          <div className="flex gap-3">
            <input
              value={target} onChange={e => setTarget(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && generate()}
              placeholder="Target career (e.g. Full Stack Developer)"
              className="input-field flex-1"
            />
            <button onClick={generate} disabled={generating} className="btn-primary flex items-center gap-2 flex-shrink-0">
              {generating ? <><Spinner size={15} /><span>Generating…</span></> : <><Map size={15} /><span>Generate</span></>}
            </button>
          </div>
        </motion.div>
      )}

      {/* Roadmap list tabs */}
      {roadmaps.length > 1 && (
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {roadmaps.map(r => (
            <button
              key={r.id}
              onClick={() => setActive(r)}
              className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all ${active?.id === r.id ? 'bg-purple-500 text-white' : 'bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-white/20'}`}
            >
              {r.target_career}
            </button>
          ))}
        </div>
      )}

      {active ? (
        <div className="space-y-6">
          {/* Header card */}
          <div className="card bg-gradient-to-br from-purple-500/10 to-blue-500/10 border-purple-500/20">
            <div className="flex items-start justify-between mb-4 flex-wrap gap-3">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">{active.target_career}</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{active.duration_months}-month learning plan · {active.milestones?.length || 0} milestones</p>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold gradient-text">{active.progress_percent}%</p>
                <p className="text-xs text-gray-400">complete</p>
              </div>
            </div>
            <ProgressBar value={active.progress_percent} gradient="from-purple-500 to-blue-500" />
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Milestones */}
            <div className="lg:col-span-2 space-y-3">
              <h3 className="font-bold text-gray-900 dark:text-white">Milestones</h3>
              {active.milestones?.map((m: any, i: number) => (
                <motion.div key={m.month} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}
                  className={`card cursor-pointer transition-all ${m.completed ? 'border-green-500/30 bg-green-500/5' : ''}`}
                >
                  <div className="flex items-start gap-3" onClick={() => setExpandedMilestone(expandedMilestone === i ? null : i)}>
                    <button
                      onClick={e => { e.stopPropagation(); toggleMilestone(active.id, m.month, !m.completed) }}
                      className="mt-0.5 flex-shrink-0"
                    >
                      {m.completed
                        ? <CheckCircle size={20} className="text-green-500" />
                        : <Circle size={20} className="text-gray-400 hover:text-purple-500 transition-colors" />}
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <div>
                          <Badge label={`Month ${m.month}`} color={m.completed ? 'green' : 'purple'} />
                          <p className={`font-semibold mt-1 ${m.completed ? 'line-through text-gray-400' : 'text-gray-900 dark:text-white'}`}>{m.title}</p>
                        </div>
                        {expandedMilestone === i ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                      </div>
                      {expandedMilestone === i && m.tasks?.length > 0 && (
                        <motion.ul initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 space-y-1.5">
                          {m.tasks.map((t: string, ti: number) => (
                            <li key={ti} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                              <span className="text-purple-500 mt-0.5">→</span> {t}
                            </li>
                          ))}
                        </motion.ul>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Courses & Projects */}
            <div className="space-y-4">
              <div className="card">
                <h3 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <BookOpen size={16} className="text-blue-500" /> Courses
                </h3>
                <div className="space-y-3">
                  {active.courses?.slice(0, 5).map((c: any, i: number) => (
                    <div key={i} className="p-3 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-medium text-gray-800 dark:text-gray-200 leading-tight">{c.title}</p>
                        {c.url && (
                          <a href={c.url} target="_blank" rel="noopener noreferrer" className="flex-shrink-0">
                            <ExternalLink size={12} className="text-gray-400 hover:text-purple-500" />
                          </a>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-1.5">
                        <Badge label={c.platform} color="blue" />
                        <span className="text-xs text-gray-400 flex items-center gap-1"><Clock size={10} />{c.duration}</span>
                      </div>
                      {c.priority === 'high' && <Badge label="High Priority" color="pink" />}
                    </div>
                  ))}
                </div>
              </div>

              <div className="card">
                <h3 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <Code size={16} className="text-green-500" /> Projects
                </h3>
                <div className="space-y-3">
                  {active.projects?.map((p: any, i: number) => (
                    <div key={i} className="p-3 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10">
                      <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{p.title}</p>
                      <p className="text-xs text-gray-400 mt-1">{p.description}</p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        <Badge label={p.difficulty} color={p.difficulty === 'advanced' ? 'red' : p.difficulty === 'intermediate' ? 'cyan' : 'green'} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <EmptyState
          icon={Map}
          title="No roadmaps yet"
          description="Generate a personalized AI learning roadmap for your target career."
          action={<button onClick={() => setShowForm(true)} className="btn-primary inline-flex items-center gap-2"><Plus size={16} /> Generate Roadmap</button>}
        />
      )}
    </div>
  )
}
