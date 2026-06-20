import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle, ArrowLeft, ArrowRight, Brain } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { assessmentAPI } from '../api'
import { ProgressBar } from '../components/ui'
import toast from 'react-hot-toast'

const questions = [
  { id: 'q1', text: 'How do you prefer to solve problems?', options: ['Analytically with data', 'Creatively with new ideas', 'Collaboratively with others', 'Systematically step-by-step'] },
  { id: 'q2', text: 'What type of work environment energizes you?', options: ['Quiet, focused, independent', 'Dynamic, fast-paced startup', 'Collaborative team environment', 'Structured corporate setting'] },
  { id: 'q3', text: 'Which activity sounds most appealing?', options: ['Building software systems', 'Designing user experiences', 'Analyzing business data', 'Leading a project team'] },
  { id: 'q4', text: 'How do you feel about public speaking?', options: ['Love it, I seek it out', 'OK with small groups', 'Prefer written communication', 'Working on improving it'] },
  { id: 'q5', text: 'What subject did you enjoy most?', options: ['Math & Sciences', 'Arts & Design', 'Business & Economics', 'Social Sciences'] },
  { id: 'q6', text: 'Your ideal project timeline?', options: ['Quick wins (<1 week)', 'Short sprints (1-4 weeks)', 'Medium projects (1-3 months)', 'Long-term strategy (6+ months)'] },
  { id: 'q7', text: 'How do you handle ambiguity?', options: ['Thrive on it', 'Manageable if I clarify goals', 'Prefer clear requirements', 'Need detailed specifications'] },
  { id: 'q8', text: 'What motivates you most at work?', options: ['Technical challenges', 'Creative expression', 'Helping others', 'Financial rewards', 'Recognition & status'] },
  { id: 'q9', text: 'How important is work-life balance to you?', options: ['Top priority', 'Important but flexible', 'Secondary to career growth', 'Willing to sacrifice for goals'] },
  { id: 'q10', text: 'What type of leadership style appeals to you?', options: ['Lead by example technically', 'Inspire and motivate teams', 'Manage projects and processes', 'Coach and mentor individuals'] },
  { id: 'q11', text: 'How comfortable are you with numbers?', options: ['Very — love statistics & data', 'Comfortable for business use', 'Basic level is enough', 'Prefer non-quantitative work'] },
  { id: 'q12', text: 'What industries interest you most?', options: ['Technology & Software', 'Healthcare & Life Sciences', 'Finance & Fintech', 'Media & Entertainment', 'Education & Research'] },
  { id: 'q13', text: 'How do you prefer to learn new skills?', options: ['Online courses & tutorials', 'Hands-on building projects', 'Reading books & documentation', 'Workshops & bootcamps'] },
  { id: 'q14', text: 'What defines career success to you?', options: ['High salary & financial security', 'Impact on society', 'Mastery of a craft', 'Building something of your own'] },
  { id: 'q15', text: 'How much do you enjoy writing?', options: ['Love technical writing', 'Enjoy creative writing', 'Writing is a necessary skill', 'Prefer other communication'] },
  { id: 'q16', text: 'Remote vs in-office preference?', options: ['Fully remote', 'Mostly remote with some office', 'Hybrid 50/50', 'Prefer in-office'] },
  { id: 'q17', text: 'How do you feel about managing people?', options: ['Aspire to leadership', 'Open to it eventually', 'Prefer individual contribution', 'Interested in small team leads'] },
  { id: 'q18', text: 'How risk-tolerant are you professionally?', options: ['High risk, high reward', 'Calculated risks', 'Moderate — steady growth', 'Prefer stability & security'] },
  { id: 'q19', text: 'What do you value in a company culture?', options: ['Innovation & disruption', 'Mission-driven purpose', 'Diversity & inclusion', 'Meritocracy & performance'] },
  { id: 'q20', text: 'How skilled are you with technology?', options: ['Can code, love tech', 'Comfortable with software tools', 'Basic proficiency', 'Prefer non-tech roles'] },
  { id: 'q21', text: 'What size company appeals to you?', options: ['Early-stage startup (<20)', 'Growth startup (20-200)', 'Mid-size company (200-2000)', 'Large enterprise (2000+)'] },
  { id: 'q22', text: 'How do you approach deadlines?', options: ['Finish early always', 'Right on time', 'Sometimes need extensions', 'Deadlines motivate me'] },
  { id: 'q23', text: 'What type of problems excite you?', options: ['Complex technical puzzles', 'Human behavior & psychology', 'Business optimization', 'Creative & design challenges'] },
  { id: 'q24', text: 'Your current technical skill level?', options: ['Beginner (learning basics)', 'Intermediate (building projects)', 'Advanced (professional)', 'Expert (specialized)'] },
  { id: 'q25', text: 'How important is continuous learning?', options: ['Critical — always upskilling', 'Very important', 'Somewhat — as needed', 'Prefer deep specialization'] },
  { id: 'q26', text: 'What would you build if you could?', options: ['A useful software product', 'A creative media company', 'A social impact organization', 'A profitable business'] },
  { id: 'q27', text: 'How do you handle failure?', options: ['Learn quickly, iterate fast', 'Analyze thoroughly first', 'Seek mentorship & guidance', 'Take time to recover'] },
  { id: 'q28', text: 'Customer interaction preference?', options: ['Love customer-facing work', 'Occasional interaction is fine', 'Prefer internal-only work', 'Depend on the type'] },
  { id: 'q29', text: 'Preferred output of your work?', options: ['Tangible software/products', 'Data insights & reports', 'Strategy & plans', 'Art, design & media'] },
  { id: 'q30', text: 'Where do you see yourself in 5 years?', options: ['Technical expert or architect', 'Product or engineering manager', 'Entrepreneur or founder', 'Executive or C-suite leader'] },
]

export default function Assessment() {
  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)
  const navigate = useNavigate()

  const q = questions[current]
  const progress = (current / questions.length) * 100
  const answered = Object.keys(answers).length

  const select = (opt: string) => {
    setAnswers(a => ({ ...a, [q.id]: opt }))
  }

  const next = () => {
    if (!answers[q.id]) { toast.error('Please select an option'); return }
    if (current < questions.length - 1) setCurrent(c => c + 1)
  }

  const prev = () => { if (current > 0) setCurrent(c => c - 1) }

  const submit = async () => {
    if (Object.keys(answers).length < questions.length) {
      toast.error('Please answer all questions')
      return
    }
    setSubmitting(true)
    try {
      await assessmentAPI.submit({ answers })
      setDone(true)
      toast.success('Assessment completed! +50 points 🎯')
    } catch {
      toast.error('Submission failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (done) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="card max-w-md w-full text-center p-10">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center">
            <CheckCircle size={36} className="text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">Assessment Complete!</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-8">Your personalized career recommendations are ready. You earned 50 points and the "Self-Aware" badge!</p>
          <div className="space-y-3">
            <button onClick={() => navigate('/recommendations')} className="btn-primary w-full">View My Career Matches</button>
            <button onClick={() => navigate('/dashboard')} className="btn-secondary w-full">Back to Dashboard</button>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-6 max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center">
            <Brain size={16} className="text-white" />
          </div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Career Assessment</h1>
        </div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-500">Question {current + 1} of {questions.length}</span>
          <span className="text-sm font-medium text-purple-500">{answered}/{questions.length} answered</span>
        </div>
        <ProgressBar value={progress} gradient="from-purple-500 to-blue-500" />
      </div>

      {/* Question */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.25 }}
          className="card mb-6"
        >
          <p className="text-lg font-semibold text-gray-900 dark:text-white mb-6">{q.text}</p>
          <div className="space-y-3">
            {q.options.map((opt) => (
              <motion.button
                key={opt}
                whileTap={{ scale: 0.98 }}
                onClick={() => select(opt)}
                className={`w-full text-left px-4 py-3 rounded-xl border-2 transition-all text-sm font-medium ${
                  answers[q.id] === opt
                    ? 'border-purple-500 bg-purple-500/10 text-purple-600 dark:text-purple-400'
                    : 'border-gray-200 dark:border-white/10 hover:border-purple-300 dark:hover:border-purple-500/50 text-gray-700 dark:text-gray-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${answers[q.id] === opt ? 'border-purple-500 bg-purple-500' : 'border-gray-300 dark:border-white/20'}`}>
                    {answers[q.id] === opt && <div className="w-2 h-2 bg-white rounded-full" />}
                  </div>
                  {opt}
                </div>
              </motion.button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex gap-3">
        <button onClick={prev} disabled={current === 0} className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5 disabled:opacity-40 font-medium text-sm transition-all">
          <ArrowLeft size={16} /> Back
        </button>
        <div className="flex-1" />
        {current === questions.length - 1 ? (
          <button onClick={submit} disabled={submitting} className="btn-primary flex items-center gap-2">
            {submitting ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><CheckCircle size={16} /><span>Submit Assessment</span></>}
          </button>
        ) : (
          <button onClick={next} className="btn-primary flex items-center gap-2">
            Next <ArrowRight size={16} />
          </button>
        )}
      </div>

      {/* Question dots */}
      <div className="mt-6 flex flex-wrap gap-1.5 justify-center">
        {questions.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`w-6 h-6 rounded-full text-xs font-medium transition-all ${
              i === current ? 'bg-purple-500 text-white' :
              answers[questions[i].id] ? 'bg-green-500/30 text-green-600 dark:text-green-400' :
              'bg-gray-200 dark:bg-white/10 text-gray-500 dark:text-gray-400'
            }`}
          >
            {i + 1}
          </button>
        ))}
      </div>
    </div>
  )
}
