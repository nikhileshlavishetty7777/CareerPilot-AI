import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { motion, AnimatePresence } from 'framer-motion'
import { FileText, Upload, CheckCircle, AlertCircle, Lightbulb, Award, Briefcase, GraduationCap, X } from 'lucide-react'
import { resumeAPI } from '../api'
import { Spinner, ScoreRing, Badge, ProgressBar, PageHeader } from '../components/ui'
import toast from 'react-hot-toast'

export default function ResumeAnalyzer() {
  const [file, setFile] = useState<File | null>(null)
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [history, setHistory] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState('skills')

  const onDrop = useCallback((accepted: File[]) => {
    if (accepted[0]) setFile(accepted[0])
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { 'application/pdf': ['.pdf'] }, maxFiles: 1, maxSize: 5 * 1024 * 1024,
  })

  const analyze = async () => {
    if (!file) return
    setLoading(true)
    try {
      const res = await resumeAPI.upload(file)
      setResult(res.data)
      toast.success('Resume analyzed! +30 points 📄')
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Analysis failed')
    } finally {
      setLoading(false)
    }
  }

  const tabs = ['skills', 'suggestions', 'experience', 'education']

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <PageHeader title="Resume Analyzer" subtitle="Upload your PDF resume for AI-powered analysis and scoring" />

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Upload panel */}
        <div className="lg:col-span-2 space-y-4">
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
              isDragActive ? 'border-purple-500 bg-purple-500/10' :
              file ? 'border-green-500 bg-green-500/5' :
              'border-gray-300 dark:border-white/20 hover:border-purple-400 dark:hover:border-purple-500'
            }`}
          >
            <input {...getInputProps()} />
            <div className={`w-14 h-14 mx-auto mb-4 rounded-2xl flex items-center justify-center ${file ? 'bg-green-500/20' : 'bg-purple-500/20'}`}>
              {file ? <CheckCircle size={24} className="text-green-500" /> : <Upload size={24} className="text-purple-500" />}
            </div>
            {file ? (
              <div>
                <p className="font-semibold text-gray-900 dark:text-white text-sm">{file.name}</p>
                <p className="text-xs text-gray-400 mt-1">{(file.size / 1024).toFixed(0)} KB · PDF</p>
                <button onClick={e => { e.stopPropagation(); setFile(null); setResult(null) }} className="mt-3 text-xs text-red-400 hover:text-red-300 flex items-center gap-1 mx-auto">
                  <X size={12} /> Remove
                </button>
              </div>
            ) : (
              <div>
                <p className="font-medium text-gray-700 dark:text-gray-300 mb-1">Drop your resume here</p>
                <p className="text-xs text-gray-400">PDF only · Max 5MB</p>
              </div>
            )}
          </div>

          {file && !result && (
            <button onClick={analyze} disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
              {loading ? <><Spinner size={16} /><span>Analyzing...</span></> : <><FileText size={16} /><span>Analyze Resume</span></>}
            </button>
          )}

          {result && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card text-center">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3">Resume Score</p>
              <div className="flex justify-center mb-3">
                <ScoreRing score={Math.round(result.score)} size={100} strokeWidth={10} />
              </div>
              <p className="text-xs text-gray-400">
                {result.score >= 80 ? '🌟 Excellent resume!' : result.score >= 60 ? '👍 Good, room to improve' : '⚠️ Needs significant work'}
              </p>
            </motion.div>
          )}

          {result && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3 text-sm">At a Glance</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Skills found</span>
                  <span className="font-medium text-gray-900 dark:text-white">{result.extracted_skills?.length || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Missing skills</span>
                  <span className="font-medium text-red-500">{result.missing_skills?.length || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Suggestions</span>
                  <span className="font-medium text-amber-500">{result.suggestions?.length || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Experience entries</span>
                  <span className="font-medium text-gray-900 dark:text-white">{result.experience?.length || 0}</span>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Results panel */}
        <div className="lg:col-span-3">
          {loading && (
            <div className="card flex flex-col items-center justify-center py-20 gap-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center animate-pulse">
                <FileText size={28} className="text-white" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-gray-900 dark:text-white">Analyzing your resume...</p>
                <p className="text-sm text-gray-400 mt-1">AI is extracting skills, experience, and insights</p>
              </div>
              <Spinner size={24} />
            </div>
          )}

          {result && !loading && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="card">
              {/* Tabs */}
              <div className="flex gap-1 mb-6 bg-gray-100 dark:bg-white/5 rounded-xl p-1">
                {tabs.map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`flex-1 py-2 px-3 rounded-lg text-xs font-medium capitalize transition-all ${
                      activeTab === tab
                        ? 'bg-white dark:bg-white/10 text-purple-600 dark:text-purple-400 shadow-sm'
                        : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <AnimatePresence mode="wait">
                <motion.div key={activeTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  {activeTab === 'skills' && (
                    <div className="space-y-5">
                      <div>
                        <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                          <CheckCircle size={15} className="text-green-500" /> Detected Skills ({result.extracted_skills?.length || 0})
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {result.extracted_skills?.map((s: string) => <Badge key={s} label={s} color="green" />)}
                          {!result.extracted_skills?.length && <p className="text-sm text-gray-400">No skills detected</p>}
                        </div>
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                          <AlertCircle size={15} className="text-red-500" /> Missing Skills ({result.missing_skills?.length || 0})
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {result.missing_skills?.map((s: string) => <Badge key={s} label={s} color="red" />)}
                          {!result.missing_skills?.length && <p className="text-sm text-gray-400">No missing skills identified</p>}
                        </div>
                      </div>
                      {result.certifications?.length > 0 && (
                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                            <Award size={15} className="text-amber-500" /> Certifications
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {result.certifications.map((c: string) => <Badge key={c} label={c} color="cyan" />)}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === 'suggestions' && (
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                        <Lightbulb size={15} className="text-amber-500" /> AI Improvement Suggestions
                      </h4>
                      {result.suggestions?.map((s: string, i: number) => (
                        <div key={i} className="flex gap-3 p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20">
                          <span className="text-amber-500 font-bold text-sm flex-shrink-0">{i + 1}.</span>
                          <p className="text-sm text-gray-700 dark:text-gray-300">{s}</p>
                        </div>
                      ))}
                      {!result.suggestions?.length && <p className="text-sm text-gray-400">No suggestions — your resume looks great!</p>}
                    </div>
                  )}

                  {activeTab === 'experience' && (
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                        <Briefcase size={15} className="text-blue-500" /> Work Experience
                      </h4>
                      {result.experience?.map((exp: any, i: number) => (
                        <div key={i} className="p-4 rounded-xl border border-gray-200 dark:border-white/10">
                          <p className="font-semibold text-gray-900 dark:text-white text-sm">{exp.role}</p>
                          <p className="text-sm text-gray-500">{exp.company} · {exp.duration}</p>
                        </div>
                      ))}
                      {!result.experience?.length && <p className="text-sm text-gray-400">No experience entries detected</p>}
                    </div>
                  )}

                  {activeTab === 'education' && (
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                        <GraduationCap size={15} className="text-purple-500" /> Education
                      </h4>
                      {result.education?.map((edu: any, i: number) => (
                        <div key={i} className="p-4 rounded-xl border border-gray-200 dark:border-white/10">
                          <p className="font-semibold text-gray-900 dark:text-white text-sm">{edu.degree}</p>
                          <p className="text-sm text-gray-500">{edu.institution} · {edu.year}</p>
                        </div>
                      ))}
                      {!result.education?.length && <p className="text-sm text-gray-400">No education entries detected</p>}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </motion.div>
          )}

          {!result && !loading && (
            <div className="card flex flex-col items-center justify-center py-20 text-center">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-500/20 to-blue-500/20 flex items-center justify-center mb-4">
                <FileText size={32} className="text-purple-400" />
              </div>
              <p className="font-semibold text-gray-700 dark:text-gray-300">Upload your resume to get started</p>
              <p className="text-sm text-gray-400 mt-2 max-w-xs">Get AI-powered insights, skill analysis, and personalized suggestions to improve your resume.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
