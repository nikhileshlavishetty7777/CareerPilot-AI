import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Target, TrendingUp, Clock, DollarSign, Sparkles, RefreshCw, ArrowRight } from 'lucide-react'
import { aiAPI } from '../api'
import { Spinner, EmptyState, Badge, ProgressBar, PageHeader } from '../components/ui'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'

export default function Recommendations() {
  const [careers, setCareers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const load = async () => {
    try {
      const res = await aiAPI.getRecommendations()
      setCareers(res.data.careers || [])
    } catch {
      toast.error('Failed to load recommendations')
    } finally {
      setLoading(false)
    }
  }

  const refresh = async () => {
    setRefreshing(true)
    await load()
    setRefreshing(false)
  }

  useEffect(() => { load() }, [])

  const growthColor = (g: string) => {
    if (g?.toLowerCase().includes('excellent')) return 'green'
    if (g?.toLowerCase().includes('high')) return 'blue'
    return 'cyan'
  }

  if (loading) return <div className="flex items-center justify-center h-64"><Spinner size={32} /></div>

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <PageHeader
        title="AI Career Recommendations"
        subtitle="Personalized matches based on your assessment and profile"
        action={
          <button onClick={refresh} disabled={refreshing} className="btn-primary flex items-center gap-2 text-sm">
            <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
            Refresh
          </button>
        }
      />

      {careers.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No recommendations yet"
          description="Complete the career assessment to get AI-powered career matches tailored to your profile."
          action={<Link to="/assessment" className="btn-primary inline-flex items-center gap-2"><Sparkles size={16} /> Take Assessment</Link>}
        />
      ) : (
        <div className="space-y-4">
          {careers.map((career, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="card hover:border-purple-500/30 transition-all"
            >
              <div className="flex items-start gap-4 flex-wrap">
                {/* Rank */}
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg flex-shrink-0 ${
                  i === 0 ? 'bg-gradient-to-br from-yellow-400 to-amber-500 text-white shadow-lg shadow-yellow-500/25' :
                  i === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-400 text-gray-700' :
                  i === 2 ? 'bg-gradient-to-br from-amber-600 to-amber-700 text-white' :
                  'bg-gradient-to-br from-purple-500/20 to-blue-500/20 text-purple-600 dark:text-purple-400'
                }`}>
                  #{i + 1}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4 mb-2 flex-wrap">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white">{career.title}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{career.description}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-2xl font-bold gradient-text">{career.match_percentage}%</p>
                      <p className="text-xs text-gray-400">match</p>
                    </div>
                  </div>

                  <div className="mb-3">
                    <ProgressBar value={career.match_percentage} gradient={
                      career.match_percentage >= 85 ? 'from-green-500 to-emerald-500' :
                      career.match_percentage >= 70 ? 'from-purple-500 to-blue-500' :
                      'from-orange-500 to-amber-500'
                    } />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                    <div className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-300">
                      <DollarSign size={14} className="text-green-500" />
                      <span className="font-medium">{career.avg_salary}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-300">
                      <TrendingUp size={14} className="text-blue-500" />
                      <Badge label={career.growth_outlook} color={growthColor(career.growth_outlook)} />
                    </div>
                    <div className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-300">
                      <Clock size={14} className="text-purple-500" />
                      <span>{career.time_to_transition}</span>
                    </div>
                  </div>

                  {career.why_good_fit && (
                    <div className="bg-purple-50 dark:bg-purple-500/10 border border-purple-200 dark:border-purple-500/20 rounded-xl px-4 py-3 mb-3">
                      <p className="text-sm text-purple-700 dark:text-purple-300 flex items-start gap-2">
                        <Sparkles size={14} className="flex-shrink-0 mt-0.5" />
                        {career.why_good_fit}
                      </p>
                    </div>
                  )}

                  {career.required_skills?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      <span className="text-xs text-gray-400 self-center">Key skills:</span>
                      {career.required_skills.slice(0, 6).map((s: string) => (
                        <Badge key={s} label={s} color="blue" />
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-100 dark:border-white/5 flex gap-3">
                <Link
                  to={`/roadmap?career=${encodeURIComponent(career.title)}`}
                  className="flex items-center gap-2 text-sm text-purple-500 hover:text-purple-400 font-medium"
                >
                  <Map size={14} /> Generate Roadmap
                </Link>
                <Link
                  to={`/skill-gap?target=${encodeURIComponent(career.title)}`}
                  className="flex items-center gap-2 text-sm text-blue-500 hover:text-blue-400 font-medium"
                >
                  <ArrowRight size={14} /> Skill Gap Analysis
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}

function Map({ size, className }: any) {
  return <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>
}
