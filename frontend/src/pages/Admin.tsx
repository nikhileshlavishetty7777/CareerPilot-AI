import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Users, FileText, Brain, Map, MessageSquare, Shield, ToggleLeft, ToggleRight, RefreshCw } from 'lucide-react'
import { adminAPI } from '../api'
import { StatCard, Spinner, Badge, PageHeader } from '../components/ui'
import toast from 'react-hot-toast'

export default function Admin() {
  const [stats, setStats] = useState<any>(null)
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'stats' | 'users'>('stats')

  useEffect(() => { load() }, [])

  const load = async () => {
    setLoading(true)
    try {
      const [s, u] = await Promise.all([adminAPI.getStats(), adminAPI.getUsers()])
      setStats(s.data)
      setUsers(u.data)
    } catch { toast.error('Failed to load admin data') }
    finally { setLoading(false) }
  }

  const toggleActive = async (id: number) => {
    try {
      const res = await adminAPI.toggleActive(id)
      setUsers(prev => prev.map(u => u.id === id ? { ...u, is_active: res.data.is_active } : u))
      toast.success('User status updated')
    } catch { toast.error('Update failed') }
  }

  const toggleAdmin = async (id: number) => {
    try {
      const res = await adminAPI.toggleAdmin(id)
      setUsers(prev => prev.map(u => u.id === id ? { ...u, is_admin: res.data.is_admin } : u))
      toast.success('Admin status updated')
    } catch { toast.error('Update failed') }
  }

  if (loading) return <div className="flex items-center justify-center h-64"><Spinner size={32} /></div>

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <PageHeader
        title="Admin Panel"
        subtitle="Platform statistics and user management"
        action={
          <button onClick={load} className="btn-secondary flex items-center gap-2 text-sm text-gray-700 dark:text-white">
            <RefreshCw size={14} /> Refresh
          </button>
        }
      />

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-gray-100 dark:bg-white/5 rounded-xl p-1 w-fit">
        {(['stats', 'users'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-5 py-2 rounded-lg text-sm font-medium capitalize transition-all ${tab === t ? 'bg-white dark:bg-white/10 text-purple-600 dark:text-purple-400 shadow-sm' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'stats' && stats && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            <StatCard icon={Users} label="Total Users" value={stats.total_users} sub={`${stats.active_users} active`} gradient="from-purple-500 to-violet-600" />
            <StatCard icon={Brain} label="Assessments" value={stats.total_assessments} sub="Completed" gradient="from-blue-500 to-cyan-600" />
            <StatCard icon={FileText} label="Resumes" value={stats.total_resumes} sub="Analyzed" gradient="from-pink-500 to-rose-600" />
            <StatCard icon={Map} label="Roadmaps" value={stats.total_roadmaps} sub="Generated" gradient="from-amber-500 to-orange-600" />
            <StatCard icon={MessageSquare} label="Chat Sessions" value={stats.total_chat_sessions} sub="Conversations" gradient="from-green-500 to-emerald-600" />
            <StatCard icon={Shield} label="Admin Users" value={users.filter(u => u.is_admin).length} sub="With access" gradient="from-red-500 to-rose-600" />
          </div>

          <div className="card">
            <h3 className="font-bold text-gray-900 dark:text-white mb-4">Platform Health</h3>
            <div className="grid sm:grid-cols-3 gap-4 text-center">
              <div className="p-4 rounded-xl bg-green-50 dark:bg-green-500/10">
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.total_users > 0 ? Math.round((stats.active_users / stats.total_users) * 100) : 0}%</p>
                <p className="text-sm text-gray-500 mt-1">Active Rate</p>
              </div>
              <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-500/10">
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.total_users > 0 ? (stats.total_assessments / stats.total_users).toFixed(1) : 0}</p>
                <p className="text-sm text-gray-500 mt-1">Avg Assessments/User</p>
              </div>
              <div className="p-4 rounded-xl bg-purple-50 dark:bg-purple-500/10">
                <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{stats.total_users > 0 ? (stats.total_chat_sessions / stats.total_users).toFixed(1) : 0}</p>
                <p className="text-sm text-gray-500 mt-1">Avg Chats/User</p>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {tab === 'users' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-white/10">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">User</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden sm:table-cell">Role</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">Points</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Admin</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-white/5">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                          {u.full_name?.[0] || 'U'}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">{u.full_name}</p>
                          <p className="text-xs text-gray-400">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 hidden sm:table-cell">
                      <span className="text-gray-600 dark:text-gray-400 text-xs">{u.current_role || '—'}</span>
                    </td>
                    <td className="px-5 py-3 hidden md:table-cell">
                      <span className="font-medium text-purple-600 dark:text-purple-400">{u.total_points}</span>
                    </td>
                    <td className="px-5 py-3">
                      <Badge label={u.is_active ? 'Active' : 'Inactive'} color={u.is_active ? 'green' : 'red'} />
                    </td>
                    <td className="px-5 py-3">
                      <Badge label={u.is_admin ? 'Admin' : 'User'} color={u.is_admin ? 'purple' : 'blue'} />
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => toggleActive(u.id)} title={u.is_active ? 'Deactivate' : 'Activate'} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-white/10 transition-colors text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">
                          {u.is_active ? <ToggleRight size={16} className="text-green-500" /> : <ToggleLeft size={16} />}
                        </button>
                        <button onClick={() => toggleAdmin(u.id)} title={u.is_admin ? 'Remove Admin' : 'Make Admin'} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-white/10 transition-colors text-gray-400 hover:text-purple-600">
                          <Shield size={16} className={u.is_admin ? 'text-purple-500' : ''} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  )
}
