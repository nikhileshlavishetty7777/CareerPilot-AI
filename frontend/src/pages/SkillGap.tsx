import { useState } from 'react'
import { motion } from 'framer-motion'
import { Zap, Search, TrendingUp, Clock, Star } from 'lucide-react'
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { aiAPI } from '../api'
import { Spinner, Badge, ProgressBar, PageHeader, ScoreRing } from '../components/ui'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'

const POPULAR_CAREERS = ['Full Stack Developer', 'Data Scientist', 'ML Engineer', 'DevOps Engineer', 'Product Manager', 'UX Designer', 'Cloud Architect', 'Cybersecurity Analyst']

export default function SkillGap() {
  const { user } = useAuthStore()
  const [target, setTarget] = useState(user?.target_career || '')
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const analyze = async (career?: string) => {
    const t = career || target
    if (!t.trim()) { toast.error('Enter a target career'); return }
    setLoading(true)
    setResult(null)
    try {
      const res = await aiAPI.getSkillGap(t)
      setResult(res.data)
      if (career) setTarget(career)
    } catch {
      toast.error('Analysis failed')
    } finally {
      setLoading(false)
    }
  }

  const radarData = result?.required_skills?.slice(0, 6).map((s: any) => ({
    skill: s.skill.length > 12 ? s.skill.slice(0, 12) + '…' : s.skill,
    current: s.current_level,
    required: s.importance,
  })) || []

  const barData = result?.required_skills?.map((s: any) => ({
    name: s.skill.length > 14 ? s.skill.slice(0, 14) + '…' : s.skill,
    gap: Math.max(0, s.importance - s.current_level),
    have: s.current_level,
  })) || []

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <PageHeader title="Skill Gap Analysis" subtitle="Compare your skills with what your target career requires" />

      {/* Search */}
      <div className="card mb-6">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-3.5 text-gray-400" />
            <input
              value={target}
              onChange={e => setTarget(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && analyze()}
              placeholder="e.g. Full Stack Developer, Data Scientist…"
              className="input-field pl-10"
            />
          </div>
          <button onClick={() => analyze()} disabled={loading} className="btn-primary flex items-center gap-2 flex-shrink-0">
            {loading ? <Spinner size={16} /> : <Zap size={16} />}
            Analyze
          </button>
        </div>
        <div className="flex flex-wrap gap-2 mt-3">
          {POPULAR_CAREERS.map(c => (
            <button key={c} onClick={() => analyze(c)} className="text-xs px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-400 hover:bg-purple-100 dark:hover:bg-purple-500/20 hover:text-purple-600 dark:hover:text-purple-400 transition-all">
              {c}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="card flex flex-col items-center justify-center py-20 gap-4">
          <Spinner size={32} />
          <p className="text-gray-500 dark:text-gray-400">Analyzing skill requirements for {target}…</p>
        </div>
      )}

      {result && !loading && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          {/* Summary */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="card text-center">
              <div className="flex justify-center mb-2">
                <ScoreRing score={result.overall_match} size={72} strokeWidth={7} />
              </div>
              <p className="text-xs text-gray-500">Overall Match</p>
            </div>
            <div className="card text-center">
              <p className="text-3xl font-bold text-purple-500 mb-1">{result.required_skills?.length || 0}</p>
              <p className="text-xs text-gray-500">Required Skills</p>
            </div>
            <div className="card text-center">
              <p className="text-3xl font-bold text-red-500 mb-1">{result.gaps?.length || 0}</p>
              <p className="text-xs text-gray-500">Skill Gaps</p>
            </div>
            <div className="card text-center">
              <Clock size={22} className="text-blue-500 mx-auto mb-1" />
              <p className="text-xl font-bold text-gray-900 dark:text-white">{result.estimated_time_weeks}w</p>
              <p className="text-xs text-gray-500">Estimated Time</p>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Radar Chart */}
            {radarData.length > 0 && (
              <div className="card">
                <h3 className="font-bold text-gray-900 dark:text-white mb-4">Skill Radar</h3>
                <ResponsiveContainer width="100%" height={240}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="#ffffff15" />
                    <PolarAngleAxis dataKey="skill" tick={{ fontSize: 11, fill: '#9ca3af' }} />
                    <Radar name="Current" dataKey="current" stroke="#7C3AED" fill="#7C3AED" fillOpacity={0.25} strokeWidth={2} />
                    <Radar name="Required" dataKey="required" stroke="#06B6D4" fill="#06B6D4" fillOpacity={0.1} strokeWidth={2} strokeDasharray="4 2" />
                  </RadarChart>
                </ResponsiveContainer>
                <div className="flex gap-4 justify-center text-xs mt-2">
                  <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-purple-500 inline-block rounded" /> Current</span>
                  <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-cyan-500 inline-block rounded border-dashed" /> Required</span>
                </div>
              </div>
            )}

            {/* Bar Chart - Gap */}
            {barData.length > 0 && (
              <div className="card">
                <h3 className="font-bold text-gray-900 dark:text-white mb-4">Gap Breakdown</h3>
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={barData.slice(0, 6)} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                    <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 10, fill: '#9ca3af' }} />
                    <YAxis dataKey="name" type="category" width={90} tick={{ fontSize: 10, fill: '#9ca3af' }} />
                    <Tooltip contentStyle={{ background: '#1A1A2E', border: '1px solid #ffffff20', borderRadius: 8 }} />
                    <Bar dataKey="have" name="You have" fill="#7C3AED" stackId="a" radius={[0, 0, 0, 0]} />
                    <Bar dataKey="gap" name="Gap" fill="#EC4899" stackId="a" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Priority Skills */}
          {result.priority_skills?.length > 0 && (
            <div className="card">
              <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Star size={16} className="text-amber-500" /> Priority Skills to Learn
              </h3>
              <div className="flex flex-wrap gap-2">
                {result.priority_skills.map((s: string) => <Badge key={s} label={s} color="pink" />)}
              </div>
            </div>
          )}

          {/* All Skills Progress */}
          <div className="card">
            <h3 className="font-bold text-gray-900 dark:text-white mb-4">Skill-by-Skill Progress</h3>
            <div className="space-y-4">
              {result.required_skills?.map((s: any) => (
                <div key={s.skill}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-800 dark:text-gray-200">{s.skill}</span>
                      <Badge label={s.category} color={s.category === 'Technical' ? 'blue' : 'purple'} />
                    </div>
                    <span className="text-xs text-gray-500">{s.current_level}% / {s.importance}%</span>
                  </div>
                  <div className="relative">
                    <div className="w-full bg-gray-200 dark:bg-white/10 rounded-full h-2 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${s.importance}%` }}
                        transition={{ duration: 1, ease: 'easeOut', delay: 0.1 }}
                        className="h-full rounded-full bg-gray-300 dark:bg-white/20"
                      />
                    </div>
                    <div className="absolute inset-0 w-full bg-gray-200 dark:bg-white/10 rounded-full h-2 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${s.current_level}%` }}
                        transition={{ duration: 1, ease: 'easeOut', delay: 0.2 }}
                        className={`h-full rounded-full bg-gradient-to-r ${s.current_level >= s.importance ? 'from-green-500 to-emerald-500' : s.current_level > s.importance * 0.5 ? 'from-purple-500 to-blue-500' : 'from-red-500 to-pink-500'}`}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-4">
            {result.strengths?.length > 0 && (
              <div className="card border-green-500/20">
                <h3 className="font-bold text-green-600 dark:text-green-400 mb-3 flex items-center gap-2"><TrendingUp size={16} /> Your Strengths</h3>
                <ul className="space-y-2">
                  {result.strengths.map((s: string, i: number) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                      <span className="text-green-500 mt-0.5">✓</span> {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {result.gaps?.length > 0 && (
              <div className="card border-red-500/20">
                <h3 className="font-bold text-red-600 dark:text-red-400 mb-3 flex items-center gap-2"><Zap size={16} /> Key Gaps</h3>
                <ul className="space-y-2">
                  {result.gaps.map((g: string, i: number) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                      <span className="text-red-500 mt-0.5">→</span> {g}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </div>
  )
}
