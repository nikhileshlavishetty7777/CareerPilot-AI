import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Brain, FileText, Map, MessageSquare, TrendingUp, Target, Zap, Award, Flame, Star, ArrowRight, Clock } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { assessmentAPI, resumeAPI, roadmapAPI } from '../api'
import { StatCard, ProgressBar, Badge } from '../components/ui'

const quickActions = [
  { icon: Brain, label: 'Take Assessment', sub: 'Discover your strengths', path: '/assessment', gradient: 'from-purple-500 to-violet-600', bg: 'from-purple-500/10 to-violet-500/10' },
  { icon: Target, label: 'Career Matches', sub: 'AI-powered suggestions', path: '/recommendations', gradient: 'from-blue-500 to-cyan-600', bg: 'from-blue-500/10 to-cyan-500/10' },
  { icon: FileText, label: 'Analyze Resume', sub: 'Get instant feedback', path: '/resume', gradient: 'from-pink-500 to-rose-600', bg: 'from-pink-500/10 to-rose-500/10' },
  { icon: MessageSquare, label: 'AI Chat', sub: 'Ask career questions', path: '/chat', gradient: 'from-orange-500 to-amber-600', bg: 'from-orange-500/10 to-amber-500/10' },
]

export default function Dashboard() {
  const { user } = useAuthStore()
  const [stats, setStats] = useState({ assessments: 0, resumes: 0, roadmaps: 0 })
  const [latestRoadmap, setLatestRoadmap] = useState<any>(null)

  useEffect(() => {
    Promise.all([assessmentAPI.getMy(), resumeAPI.getMy(), roadmapAPI.getMy()])
      .then(([a, r, ro]) => {
        setStats({ assessments: a.data.length, resumes: r.data.length, roadmaps: ro.data.length })
        if (ro.data.length > 0) setLatestRoadmap(ro.data[0])
      })
      .catch(() => {})
  }, [])

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const firstName = user?.full_name?.split(' ')[0] || 'there'

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Hero welcome */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-600 via-violet-600 to-blue-600 p-8 text-white shadow-2xl shadow-purple-500/20"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent" />
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl" />
        <div className="absolute -bottom-5 -left-5 w-32 h-32 bg-pink-500/20 rounded-full blur-xl" />

        <div className="relative flex items-center justify-between flex-wrap gap-4">
          <div>
            <p className="text-purple-200 text-sm font-medium mb-1">{greeting},</p>
            <h1 className="text-3xl font-bold mb-2">{firstName} 👋</h1>
            <p className="text-purple-100 max-w-md">
              {user?.target_career
                ? `You're on track to become a ${user.target_career}. Keep going!`
                : "Let's chart your career path. Start with an assessment to get personalized recommendations."}
            </p>
            {!user?.target_career && (
              <Link to="/assessment" className="inline-flex items-center gap-2 mt-4 bg-white/20 hover:bg-white/30 text-white font-medium px-5 py-2.5 rounded-xl transition-all">
                Start Assessment <ArrowRight size={16} />
              </Link>
            )}
          </div>
          <div className="flex gap-4">
            <div className="text-center bg-white/10 rounded-2xl p-4 min-w-[80px]">
              <Flame className="mx-auto mb-1 text-orange-300" size={22} />
              <p className="text-2xl font-bold">{user?.streak_days || 0}</p>
              <p className="text-xs text-purple-200">Day streak</p>
            </div>
            <div className="text-center bg-white/10 rounded-2xl p-4 min-w-[80px]">
              <Star className="mx-auto mb-1 text-yellow-300" size={22} />
              <p className="text-2xl font-bold">{user?.total_points || 0}</p>
              <p className="text-xs text-purple-200">Points</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Brain} label="Assessments" value={stats.assessments} sub="Completed" gradient="from-purple-500 to-violet-600" />
        <StatCard icon={FileText} label="Resumes" value={stats.resumes} sub="Analyzed" gradient="from-blue-500 to-cyan-600" />
        <StatCard icon={Map} label="Roadmaps" value={stats.roadmaps} sub="Created" gradient="from-pink-500 to-rose-600" />
        <StatCard icon={Award} label="Badges" value={user?.badges?.length || 0} sub="Earned" gradient="from-amber-500 to-orange-600" />
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <motion.div key={action.path} whileHover={{ y: -3 }} whileTap={{ scale: 0.97 }}>
              <Link to={action.path} className={`card flex flex-col gap-3 bg-gradient-to-br ${action.bg} border-transparent hover:border-purple-500/30 transition-all group block p-5`}>
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${action.gradient} flex items-center justify-center shadow-lg`}>
                  <action.icon size={18} className="text-white" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white text-sm">{action.label}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{action.sub}</p>
                </div>
                <ArrowRight size={14} className="text-gray-400 group-hover:text-purple-500 group-hover:translate-x-1 transition-all" />
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Active Roadmap */}
        {latestRoadmap && (
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-gray-900 dark:text-white">Active Roadmap</h2>
              <Link to="/roadmap" className="text-sm text-purple-500 hover:text-purple-400 flex items-center gap-1">View <ArrowRight size={12} /></Link>
            </div>
            <p className="text-sm font-medium text-gray-900 dark:text-white mb-1">{latestRoadmap.target_career}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">{latestRoadmap.duration_months} months plan</p>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-gray-500">Progress</span>
              <span className="text-xs font-semibold text-purple-500">{latestRoadmap.progress_percent}%</span>
            </div>
            <ProgressBar value={latestRoadmap.progress_percent} gradient="from-purple-500 to-blue-500" />
            <div className="mt-3 flex items-center gap-1.5 text-xs text-gray-500">
              <Clock size={12} />
              <span>{latestRoadmap.milestones?.length || 0} milestones · {latestRoadmap.courses?.length || 0} courses</span>
            </div>
          </div>
        )}

        {/* Skills */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-900 dark:text-white">Your Skills</h2>
            <Link to="/profile" className="text-sm text-purple-500 hover:text-purple-400 flex items-center gap-1">Edit <ArrowRight size={12} /></Link>
          </div>
          {user?.skills && user.skills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {user.skills.slice(0, 12).map((skill) => (
                <Badge key={skill} label={skill} color="purple" />
              ))}
              {user.skills.length > 12 && <Badge label={`+${user.skills.length - 12} more`} color="blue" />}
            </div>
          ) : (
            <div className="text-center py-6">
              <Zap size={24} className="text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-400">No skills added yet</p>
              <Link to="/profile" className="text-sm text-purple-500 mt-1 inline-block">Add your skills →</Link>
            </div>
          )}
        </div>

        {/* Badges */}
        {user?.badges && user.badges.length > 0 && (
          <div className="card lg:col-span-2">
            <h2 className="font-bold text-gray-900 dark:text-white mb-4">Achievements</h2>
            <div className="flex gap-3 flex-wrap">
              {user.badges.map((badge: any) => (
                <motion.div key={badge.id} whileHover={{ scale: 1.05 }} className="flex items-center gap-2 bg-gradient-to-br from-amber-500/10 to-yellow-500/10 border border-amber-500/20 rounded-xl px-4 py-2">
                  <span className="text-2xl">{badge.icon}</span>
                  <div>
                    <p className="text-xs font-semibold text-amber-600 dark:text-amber-400">{badge.name}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
