import { useState } from 'react'
import { motion } from 'framer-motion'
import { User, Mail, MapPin, Briefcase, Award, Flame, Star, Save, Plus, X } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { Badge, PageHeader, ProgressBar } from '../components/ui'
import toast from 'react-hot-toast'

export default function Profile() {
  const { user, updateUser } = useAuthStore()
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    bio: user?.bio || '',
    location: user?.location || '',
    current_role: user?.current_role || '',
    years_experience: user?.years_experience || 0,
    target_career: user?.target_career || '',
  })
  const [skills, setSkills] = useState<string[]>(user?.skills || [])
  const [newSkill, setNewSkill] = useState('')
  const [saving, setSaving] = useState(false)

  const addSkill = () => {
    const s = newSkill.trim()
    if (s && !skills.includes(s)) { setSkills(prev => [...prev, s]) }
    setNewSkill('')
  }

  const removeSkill = (s: string) => setSkills(prev => prev.filter(x => x !== s))

  const save = async () => {
    setSaving(true)
    try {
      await updateUser({ ...form, skills })
      toast.success('Profile updated!')
    } catch {
      toast.error('Update failed')
    } finally {
      setSaving(false)
    }
  }

  const level = Math.floor((user?.total_points || 0) / 100) + 1
  const pointsInLevel = (user?.total_points || 0) % 100

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <PageHeader title="Profile & Settings" subtitle="Manage your account and career preferences" />

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Stats sidebar */}
        <div className="space-y-4">
          <div className="card text-center">
            <div className="w-20 h-20 mx-auto mb-3 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-3xl font-bold text-white">
              {user?.full_name?.[0] || 'U'}
            </div>
            <p className="font-bold text-gray-900 dark:text-white text-lg">{user?.full_name}</p>
            <p className="text-gray-400 text-sm">@{user?.username}</p>
            {user?.current_role && <p className="text-purple-500 text-sm mt-1">{user.current_role}</p>}
            {user?.location && (
              <div className="flex items-center justify-center gap-1 text-xs text-gray-400 mt-1">
                <MapPin size={11} /> {user.location}
              </div>
            )}
          </div>

          <div className="card">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Stats</p>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Flame size={15} className="text-orange-500" /> Streak
                </div>
                <span className="font-bold text-gray-900 dark:text-white">{user?.streak_days || 0} days</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Star size={15} className="text-yellow-500" /> Points
                </div>
                <span className="font-bold text-gray-900 dark:text-white">{user?.total_points || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Award size={15} className="text-purple-500" /> Level
                </div>
                <span className="font-bold text-gray-900 dark:text-white">{level}</span>
              </div>
              <div>
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>Level progress</span>
                  <span>{pointsInLevel}/100</span>
                </div>
                <ProgressBar value={pointsInLevel} gradient="from-purple-500 to-pink-500" />
              </div>
            </div>
          </div>

          {user?.badges && user.badges.length > 0 && (
            <div className="card">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Badges</p>
              <div className="flex flex-wrap gap-2">
                {user.badges.map((b: any) => (
                  <motion.div key={b.id} whileHover={{ scale: 1.1 }} title={b.name} className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400/20 to-yellow-400/20 border border-amber-500/30 flex items-center justify-center text-xl cursor-default">
                    {b.icon}
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Edit form */}
        <div className="lg:col-span-2 space-y-4">
          <div className="card">
            <h3 className="font-bold text-gray-900 dark:text-white mb-4">Personal Information</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">Full Name</label>
                <div className="relative">
                  <User size={14} className="absolute left-3 top-3.5 text-gray-400" />
                  <input value={form.full_name} onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))} className="input-field pl-9" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">Location</label>
                <div className="relative">
                  <MapPin size={14} className="absolute left-3 top-3.5 text-gray-400" />
                  <input value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} placeholder="City, Country" className="input-field pl-9" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">Current Role</label>
                <div className="relative">
                  <Briefcase size={14} className="absolute left-3 top-3.5 text-gray-400" />
                  <input value={form.current_role} onChange={e => setForm(f => ({ ...f, current_role: e.target.value }))} placeholder="e.g. Software Engineer" className="input-field pl-9" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">Years of Experience</label>
                <input type="number" min={0} max={40} value={form.years_experience} onChange={e => setForm(f => ({ ...f, years_experience: parseInt(e.target.value) || 0 }))} className="input-field" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">Target Career</label>
                <input value={form.target_career} onChange={e => setForm(f => ({ ...f, target_career: e.target.value }))} placeholder="e.g. ML Engineer" className="input-field" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">Bio</label>
                <textarea value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} placeholder="Tell us about yourself…" rows={3} className="input-field resize-none" />
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="font-bold text-gray-900 dark:text-white mb-4">Skills</h3>
            <div className="flex gap-2 mb-3">
              <input
                value={newSkill}
                onChange={e => setNewSkill(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill() } }}
                placeholder="Add a skill and press Enter"
                className="input-field flex-1"
              />
              <button onClick={addSkill} className="btn-primary flex items-center gap-1 px-3 text-sm">
                <Plus size={15} /> Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2 min-h-[40px]">
              {skills.map(s => (
                <span key={s} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300">
                  {s}
                  <button onClick={() => removeSkill(s)} className="hover:text-red-500 transition-colors"><X size={12} /></button>
                </span>
              ))}
              {skills.length === 0 && <p className="text-sm text-gray-400">No skills yet. Add some above.</p>}
            </div>
          </div>

          <div className="flex justify-end">
            <button onClick={save} disabled={saving} className="btn-primary flex items-center gap-2">
              {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={15} />}
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
