import { useState } from 'react'
import { motion } from 'framer-motion'
import { GitCompare, TrendingUp, Clock, DollarSign, CheckCircle, XCircle, ArrowRight, Sparkles } from 'lucide-react'
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer } from 'recharts'
import { aiAPI } from '../api'
import { Spinner, Badge, ProgressBar, PageHeader } from '../components/ui'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'

const CAREER_EXAMPLES = [
  ['Full Stack Developer', 'Data Scientist'],
  ['Product Manager', 'Engineering Manager'],
  ['DevOps Engineer', 'Cloud Architect'],
  ['UX Designer', 'Frontend Developer'],
]

export default function Compare() {
  const { user } = useAuthStore()
  const [career1, setCareer1] = useState('')
  const [career2, setCareer2] = useState('')
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const compare = async (c1?: string, c2?: string) => {
    const a = c1 || career1, b = c2 || career2
    if (!a.trim() || !b.trim()) { toast.error('Enter both careers to compare'); return }
    setLoading(true)
    setResult(null)
    try {
      const res = await aiAPI.compareCareers({ career1: a, career2: b, user_skills: user?.skills || [] })
      setResult(res.data)
      if (c1) { setCareer1(c1); setCareer2(c2 || '') }
    } catch {
      toast.error('Comparison failed')
    } finally {
      setLoading(false)
    }
  }

  const radarData = result ? [
    { axis: 'Salary', c1: Math.min(result.career1.match_score, 100), c2: Math.min(result.career2.match_score, 100) },
    { axis: 'Demand', c1: result.career1.demand === 'High' ? 85 : result.career1.demand === 'Medium' ? 60 : 35, c2: result.career2.demand === 'High' ? 85 : result.career2.demand === 'Medium' ? 60 : 35 },
    { axis: 'Growth', c1: parseInt(result.career1.growth_rate) || 10, c2: parseInt(result.career2.growth_rate) || 10 },
    { axis: 'Your Match', c1: result.career1.match_score, c2: result.career2.match_score },
  ] : []

  const CareerCard = ({ career, isWinner }: { career: any; isWinner: boolean }) => (
    <div className={`card flex-1 ${isWinner ? 'border-purple-500/50 bg-purple-500/5' : ''}`}>
      {isWinner && (
        <div className="flex items-center gap-2 mb-3">
          <Sparkles size={14} className="text-purple-500" />
          <span className="text-xs font-bold text-purple-500 uppercase tracking-wide">Recommended</span>
        </div>
      )}
      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">{career.title}</h3>
      <div className="flex items-center gap-2 mb-4">
        <span className="text-2xl font-bold gradient-text">{career.match_score}%</span>
        <span className="text-xs text-gray-400">match</span>
      </div>
      <ProgressBar value={career.match_score} gradient={isWinner ? 'from-purple-500 to-pink-500' : 'from-blue-500 to-cyan-500'} className="mb-4" />

      <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
        <div className="p-2.5 rounded-xl bg-gray-50 dark:bg-white/5">
          <DollarSign size={13} className="text-green-500 mb-1" />
          <p className="font-semibold text-gray-900 dark:text-white">{career.avg_salary}</p>
          <p className="text-xs text-gray-400">Avg salary</p>
        </div>
        <div className="p-2.5 rounded-xl bg-gray-50 dark:bg-white/5">
          <TrendingUp size={13} className="text-blue-500 mb-1" />
          <p className="font-semibold text-gray-900 dark:text-white">{career.growth_rate}</p>
          <p className="text-xs text-gray-400">YoY growth</p>
        </div>
        <div className="p-2.5 rounded-xl bg-gray-50 dark:bg-white/5">
          <Badge label={career.demand} color={career.demand === 'High' ? 'green' : career.demand === 'Medium' ? 'blue' : 'purple'} />
          <p className="text-xs text-gray-400 mt-1">Demand</p>
        </div>
        <div className="p-2.5 rounded-xl bg-gray-50 dark:bg-white/5">
          <Clock size={13} className="text-purple-500 mb-1" />
          <p className="font-semibold text-gray-900 dark:text-white text-xs">{career.time_to_ready}</p>
          <p className="text-xs text-gray-400">Prep time</p>
        </div>
      </div>

      {career.pros?.length > 0 && (
        <div className="mb-3">
          <p className="text-xs font-semibold text-green-600 dark:text-green-400 mb-2 flex items-center gap-1"><CheckCircle size={12} /> Pros</p>
          <ul className="space-y-1">
            {career.pros.map((p: string, i: number) => <li key={i} className="text-xs text-gray-600 dark:text-gray-400">• {p}</li>)}
          </ul>
        </div>
      )}
      {career.cons?.length > 0 && (
        <div className="mb-3">
          <p className="text-xs font-semibold text-red-500 mb-2 flex items-center gap-1"><XCircle size={12} /> Cons</p>
          <ul className="space-y-1">
            {career.cons.map((c: string, i: number) => <li key={i} className="text-xs text-gray-600 dark:text-gray-400">• {c}</li>)}
          </ul>
        </div>
      )}
      {career.skills_gap?.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-gray-500 mb-2">Skills to learn</p>
          <div className="flex flex-wrap gap-1">
            {career.skills_gap.map((s: string) => <Badge key={s} label={s} color="red" />)}
          </div>
        </div>
      )}
    </div>
  )

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <PageHeader title="Career Comparison" subtitle="AI-powered side-by-side analysis of two career paths" />

      <div className="card mb-6">
        <div className="flex gap-3 items-end flex-wrap">
          <div className="flex-1 min-w-40">
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">Career 1</label>
            <input value={career1} onChange={e => setCareer1(e.target.value)} placeholder="e.g. Data Scientist" className="input-field" />
          </div>
          <div className="flex items-center justify-center w-8 h-11 text-gray-400">
            <GitCompare size={18} />
          </div>
          <div className="flex-1 min-w-40">
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">Career 2</label>
            <input value={career2} onChange={e => setCareer2(e.target.value)} placeholder="e.g. ML Engineer" className="input-field" />
          </div>
          <button onClick={() => compare()} disabled={loading} className="btn-primary flex items-center gap-2 flex-shrink-0">
            {loading ? <><Spinner size={15} /><span>Comparing…</span></> : <><ArrowRight size={15} /><span>Compare</span></>}
          </button>
        </div>
        <div className="flex flex-wrap gap-2 mt-3">
          {CAREER_EXAMPLES.map(([c1, c2]) => (
            <button key={c1} onClick={() => compare(c1, c2)} className="text-xs px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-white/10 text-gray-500 dark:text-gray-400 hover:bg-purple-100 dark:hover:bg-purple-500/20 hover:text-purple-600 dark:hover:text-purple-400 transition-all">
              {c1} vs {c2}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="card flex flex-col items-center justify-center py-20 gap-4">
          <Spinner size={32} />
          <p className="text-gray-500">Comparing career paths…</p>
        </div>
      )}

      {result && !loading && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          {/* Side-by-side cards */}
          <div className="flex gap-4 flex-wrap sm:flex-nowrap">
            <CareerCard career={result.career1} isWinner={result.verdict === 'career1'} />
            <CareerCard career={result.career2} isWinner={result.verdict === 'career2'} />
          </div>

          {/* Radar */}
          {radarData.length > 0 && (
            <div className="card">
              <h3 className="font-bold text-gray-900 dark:text-white mb-4">Comparison Radar</h3>
              <ResponsiveContainer width="100%" height={260}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#ffffff15" />
                  <PolarAngleAxis dataKey="axis" tick={{ fontSize: 12, fill: '#9ca3af' }} />
                  <Radar name={result.career1.title} dataKey="c1" stroke="#7C3AED" fill="#7C3AED" fillOpacity={0.2} strokeWidth={2} />
                  <Radar name={result.career2.title} dataKey="c2" stroke="#06B6D4" fill="#06B6D4" fillOpacity={0.15} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
              <div className="flex gap-6 justify-center text-xs mt-1">
                <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-purple-500 inline-block rounded" /> {result.career1.title}</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-cyan-500 inline-block rounded" /> {result.career2.title}</span>
              </div>
            </div>
          )}

          {/* Recommendation */}
          {result.recommendation && (
            <div className="card bg-gradient-to-br from-purple-500/10 to-blue-500/10 border-purple-500/30">
              <div className="flex items-start gap-3">
                <Sparkles size={20} className="text-purple-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-gray-900 dark:text-white mb-1">AI Recommendation</p>
                  <p className="text-sm text-gray-700 dark:text-gray-300">{result.recommendation}</p>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {!result && !loading && (
        <div className="card flex flex-col items-center justify-center py-20 text-center">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-500/20 to-cyan-500/20 flex items-center justify-center mb-4">
            <GitCompare size={32} className="text-purple-400" />
          </div>
          <p className="font-semibold text-gray-700 dark:text-gray-300">Compare any two careers</p>
          <p className="text-sm text-gray-400 mt-2 max-w-xs">Get a data-driven comparison with match scores, salaries, skill gaps, and AI recommendations.</p>
        </div>
      )}
    </div>
  )
}
