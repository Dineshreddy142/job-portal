import React, { useState, useContext } from 'react';
import api from '../services/api';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { AuthContext } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { Sparkles, FileText, HelpCircle, BookOpen, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';

const Resources = () => {
  const { user } = useContext(AuthContext);
  const { addToast } = useToast();
  const [resumeText, setResumeText] = useState('');
  const [targetRole, setTargetRole] = useState('Full Stack Engineer');
  const [consent, setConsent] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

  const [questions, setQuestions] = useState([]);
  const [qLoading, setQLoading] = useState(false);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!consent) {
      addToast('Please confirm consent before analyzing resume text.', 'warning');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/ai/analyze-resume', { resumeText, targetRole, consent });
      setAnalysis(res.data);
      addToast('Resume analysis complete!', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Sign in to use the AI Resume Analyzer.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateQuestions = async () => {
    setQLoading(true);
    try {
      const res = await api.post('/ai/interview-questions', { roleTitle: targetRole, skills: 'Java, Spring Boot, React, SQL' });
      setQuestions(res.data?.questions || (res.data?.questionsText ? res.data.questionsText.split('\n').filter(Boolean) : []));
    } catch (err) {
      addToast('Sign in to generate tailored interview questions.', 'error');
    } finally {
      setQLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div>
        <h1 className="text-3xl font-heading font-bold text-slate-900 dark:text-white">Career Resources & AI Toolkit</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Practical guides, resume feedback, and interview preparation to help you land your next role.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { title: 'ATS-Friendly Resume Guide', desc: 'Use clear section headings, quantify outcomes with metrics, and mirror core job skills.', icon: FileText },
          { title: 'System Design & Coding Prep', desc: 'Practice REST API design, SQL indexing, and React state management patterns.', icon: BookOpen },
          { title: 'Behavioral Interview Framework', desc: 'Structure stories using Situation, Task, Action, and measurable Result (STAR).', icon: HelpCircle },
        ].map((guide) => (
          <Card key={guide.title} className="p-6 space-y-3">
            <guide.icon className="w-7 h-7 text-blue-600" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{guide.title}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">{guide.desc}</p>
          </Card>
        ))}
      </div>

      <Card className="p-6 space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-600" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">AI Resume Analyzer & Interview Prep</h2>
          </div>
          {!user && (
            <Link to="/login" className="text-sm font-semibold text-blue-600 hover:underline">
              Sign in to run analysis →
            </Link>
          )}
        </div>

        <form onSubmit={handleAnalyze} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Target Role</label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm dark:text-white"
              />
            </div>
            <div className="flex items-end">
              <Button type="button" variant="secondary" onClick={handleGenerateQuestions} loading={qLoading}>
                Generate Practice Interview Questions
              </Button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Paste Resume Summary / Skills</label>
            <textarea
              rows={4}
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste your skills and experience summary (personal contact info is automatically redacted)..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm dark:text-white"
              required
            />
          </div>

          <label className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 rounded border-slate-300"
            />
            <span>
              I consent to analyze this resume excerpt. Personal email/phone details are stripped, and AI suggestions are advisory only.
            </span>
          </label>

          <Button type="submit" loading={loading}>Analyze Resume</Button>
        </form>

        {analysis && (
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2 text-sm">
            <div className="font-bold text-slate-900 dark:text-white">Detected Skills: {(analysis.detectedSkills || []).join(', ') || 'None detected'}</div>
            <p className="text-slate-700 dark:text-slate-200 whitespace-pre-line">{analysis.analysis}</p>
            <p className="text-xs text-slate-500 flex items-center gap-1 pt-1">
              <ShieldAlert className="w-3.5 h-3.5" /> {analysis.advisoryNotice}
            </p>
          </div>
        )}

        {questions.length > 0 && (
          <div className="p-4 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900 space-y-2">
            <h3 className="font-bold text-sm text-indigo-900 dark:text-indigo-200">Practice Interview Questions</h3>
            <ul className="list-disc pl-5 text-sm text-slate-700 dark:text-slate-200 space-y-1">
              {questions.map((q, i) => <li key={i}>{q}</li>)}
            </ul>
          </div>
        )}
      </Card>
    </div>
  );
};

export default Resources;
