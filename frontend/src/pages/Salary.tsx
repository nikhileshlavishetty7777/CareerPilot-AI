import { useState } from 'react'
import { motion } from 'framer-motion'
import { DollarSign, TrendingUp, MapPin, Building2, Search, BarChart3 } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  RadialBarChart, RadialBar, Cell
} from 'recharts'
import { aiAPI } from '../api'
import { Spinner, Badge, PageHeader } from '../components/ui'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'

const COUNTRIES = ['United States', 'United Kingdom', 'Canada', 'Australia', 'Germany', 'India', 'Singapore', 'Netherlands', 'France', 'Remote']

export default function Salary() {
  const { user } = useAuthStore()
  const [form, setForm] = useState({
    job_title: user?.target_career || user?.current_role || '',
    country: 'United States',
    years_experience: user?.years_experience || 0,
    skills: user?.skills || [],
  })
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const search = async () => {
    if (!form.job_title.trim()) { toast.error('Enter a job title'); return }
    setLoading(true)
    try {
      const res = await aiAPI.getSalary(form)
      setResult(res.data)
    } catch {
      toast.error('Failed to fetch salary data')
    } finally {
      setLoading(false)
    }
  }

  const fmt = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: result?.currency || 'USD', maximumFractionDigits: 0 }).format(n)

  const barData = result ? [
    { level: 'Entry', salary: result.entry_level, fill: '#7C3AED' },
    { level: 'Mid', salary: result.mid_level, fill: '#2563EB' },
    { level: 'Senior', salary: result.senior_level, fill: '#06B6D4' },
    { level: 'Your Est.', salary: result.your_estimate, fill: '#EC4899' },
  ] : []

  const skillData = result?.salary_by_skill?.map((s: any) => ({
    skill: s.skill,
    premium: s.premium,
  })) || []

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload?.length) {
      return (
        <div className="bg-gray-900 border border-white/10 rounded-xl px-3 py-2 text-sm">
          <p className="text-white font-semibold">{fmt(payload[0].value)}</p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <PageHeader title="Salary Insights" subtitle="AI-powered compensation intelligence by role, location, and skills" />

      {/* Search form */}
      <div className="card mb-6">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="lg:col-span-2">
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">Job Title</label>
            <input
              value={form.job_title}
              onChange={e => setForm(f => ({ ...f, job_title: e.target.value }))}
              placeholder="e.g. Senior Software Engineer"
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">Country</label>
            <select value={form.country} onChange={e => setForm(f => ({ ...f, country: e.target.value }))} className="input-field">
              {COUNTRIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">Years Experience</label>
            <input
              type="number" min={0} max={40}
              value={form.years_experience}
              onChange={e => setForm(f => ({ ...f, years_experience: parseInt(e.target.value) || 0 }))}
              className="input-field"
            />
          </div>
        </div>
        <button onClick={search} disabled={loading} className="btn-primary mt-4 flex items-center gap-2">
          {loading ? <><Spinner size={15} /><span>Fetching data…</span></> : <><Search size={15} /><span>Get Salary Insights</span></>}
        </button>
      </div>

      {loading && (
        <div className="card flex flex-col items-center justify-center py-20 gap-4">
          <Spinner size={32} />
          <p className="text-gray-500">Analyzing compensation data…</p>
        </div>
      )}

      {result && !loading && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          {/* Hero */}
          <div className="card bg-gradient-to-br from-purple-600 to-blue-600 border-0 text-white">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <p className="text-purple-200 text-sm mb-1">{result.job_title} · {result.country}</p>
                <p className="text-4xl font-bold">{fmt(result.your_estimate)}</p>
                <p className="text-purple-200 text-sm mt-1">Estimated for your experience level</p>
              </div>
              <div className="text-right">
                <div className="bg-white/20 rounded-2xl px-5 py-3">
                  <p className="text-2xl font-bold">{result.percentile}th</p>
                  <p className="text-purple-200 text-xs">Percentile</p>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-white/20">
              <div>
                <p className="text-purple-200 text-xs">Entry Level</p>
                <p className="font-bold text-lg">{fmt(result.entry_level)}</p>
              </div>
              <div>
                <p className="text-purple-200 text-xs">Mid Level</p>
                <p className="font-bold text-lg">{fmt(result.mid_level)}</p>
              </div>
              <div>
                <p className="text-purple-200 text-xs">Senior Level</p>
                <p className="font-bold text-lg">{fmt(result.senior_level)}</p>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Salary by level */}
            <div className="card">
              <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <BarChart3 size={16} className="text-purple-500" /> Salary by Level
              </h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={barData} barSize={40}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                  <XAxis dataKey="level" tick={{ fontSize: 12, fill: '#9ca3af' }} />
                  <YAxis tickFormatter={v => `$${(v/1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: '#9ca3af' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="salary" radius={[6, 6, 0, 0]}>
                    {barData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Skill premiums */}
            {skillData.length > 0 && (
              <div className="card">
                <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <TrendingUp size={16} className="text-green-500" /> Salary Premium by Skill
                </h3>
                <div className="space-y-3">
                  {skillData.map((s: any) => (
                    <div key={s.skill} className="flex items-center gap-3">
                      <span className="text-sm text-gray-700 dark:text-gray-300 w-28 flex-shrink-0">{s.skill}</span>
                      <div className="flex-1 bg-gray-200 dark:bg-white/10 rounded-full h-2 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(s.premium * 2.5, 100)}%` }}
                          transition={{ duration: 1, ease: 'easeOut' }}
                          className="h-full rounded-full bg-gradient-to-r from-green-500 to-emerald-400"
                        />
                      </div>
                      <span className="text-sm font-semibold text-green-600 dark:text-green-400 w-12 text-right">+{s.premium}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Top paying companies */}
            {result.top_paying_companies?.length > 0 && (
              <div className="card">
                <h3 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <Building2 size={16} className="text-blue-500" /> Top Paying Companies
                </h3>
                <div className="space-y-2">
                  {result.top_paying_companies.map((c: string, i: number) => (
                    <div key={c} className="flex items-center gap-3 py-2 border-b border-gray-100 dark:border-white/5 last:border-0">
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${i === 0 ? 'bg-yellow-100 dark:bg-yellow-500/20 text-yellow-700 dark:text-yellow-400' : 'bg-gray-100 dark:bg-white/10 text-gray-500 dark:text-gray-400'}`}>{i + 1}</span>
                      <span className="text-sm font-medium text-gray-800 dark:text-gray-200">{c}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Top cities */}
            {result.top_paying_cities?.length > 0 && (
              <div className="card">
                <h3 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <MapPin size={16} className="text-pink-500" /> Top Paying Locations
                </h3>
                <div className="flex flex-wrap gap-2">
                  {result.top_paying_cities.map((city: string) => (
                    <Badge key={city} label={city} color="pink" />
                  ))}
                </div>
                <div className="mt-4 p-3 rounded-xl bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-500/20">
                  <div className="flex items-center gap-2">
                    <TrendingUp size={14} className="text-green-500" />
                    <p className="text-sm font-medium text-green-700 dark:text-green-400">
                      {result.yoy_growth}% YoY growth · Demand: {result.demand_level}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {!result && !loading && (
        <div className="card flex flex-col items-center justify-center py-20 text-center">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-green-500/20 to-emerald-500/20 flex items-center justify-center mb-4">
            <DollarSign size={32} className="text-green-400" />
          </div>
          <p className="font-semibold text-gray-700 dark:text-gray-300">Search for salary insights</p>
          <p className="text-sm text-gray-400 mt-2 max-w-xs">Get AI-powered salary data, skill premiums, and market intelligence for any role.</p>
        </div>
      )}
    </div>
  )
}
