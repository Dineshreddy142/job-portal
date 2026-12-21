import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import { SkeletonList } from '../components/common/Skeleton';
import {
  Search, MapPin, Briefcase, Building2, CheckCircle2,
  ArrowRight, ShieldCheck, Sparkles, Clock, ChevronDown
} from 'lucide-react';

const FAQS = [
  {
    q: 'How do I apply for a job on Job Portal?',
    a: 'Create a free Job Seeker account, upload your PDF resume, browse openings, and click Apply on any role. You can track status updates and interview invites in real time.'
  },
  {
    q: 'How are recruiters and companies verified?',
    a: 'Our Security Admin team reviews every recruiter company ID and profile before granting verified status, helping protect candidates from fraudulent listings.'
  },
  {
    q: 'Does the AI Resume Analyzer share my personal contact details?',
    a: 'No. We require explicit consent before running analysis and automatically redact email addresses and phone numbers. AI insights are advisory only.'
  },
];

const Home = () => {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [jobType, setJobType] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    const loadHomeData = async () => {
      setLoading(true);
      try {
        const [jobsRes, companiesRes] = await Promise.all([
          api.get('/jobs'),
          api.get('/companies'),
        ]);
        setJobs(jobsRes.data || []);
        setCompanies(companiesRes.data || []);
      } catch (err) {
        console.error('Failed to load home data', err);
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set('search', keyword.trim());
    if (location.trim()) params.set('location', location.trim());
    if (jobType) params.set('type', jobType);
    navigate(`/jobs?${params.toString()}`);
  };

  const remoteCount = jobs.filter((j) => j.jobType === 'REMOTE' || (j.location || '').toLowerCase().includes('remote')).length;
  const internshipCount = jobs.filter((j) => j.jobType === 'PART_TIME' || (j.title || '').toLowerCase().includes('intern')).length;
  const verifiedCompanies = companies.filter((c) => c.verified).length;

  return (
    <div className="space-y-20 py-6 sm:py-10">
      {/* Hero Section */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-12 shadow-sm">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-300 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" /> Verified Recruitment Platform
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-heading font-extrabold text-slate-900 dark:text-white tracking-tight leading-[1.12]">
            Find your next <span className="text-primary-600 dark:text-primary-400">career opportunity</span> with confidence
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
            Discover curated roles from verified employers, track applications in real time, and prepare with AI-assisted career tools.
          </p>

          {/* Hero Search Bar */}
          <form onSubmit={handleSearch} className="mt-6 bg-slate-50 dark:bg-slate-800/80 p-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 grid grid-cols-1 md:grid-cols-12 gap-2.5">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Job title, skill, or keyword..."
                className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-600"
              />
            </div>
            <div className="md:col-span-3 relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Location or Remote"
                className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-600"
              />
            </div>
            <div className="md:col-span-2">
              <select
                value={jobType}
                onChange={(e) => setJobType(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-600"
              >
                <option value="">All Types</option>
                <option value="FULL_TIME">Full-Time</option>
                <option value="REMOTE">Remote</option>
                <option value="CONTRACT">Contract</option>
                <option value="PART_TIME">Part-Time / Intern</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <Button type="submit" className="w-full h-full py-2.5">Search Jobs</Button>
            </div>
          </form>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 text-xs text-slate-500 dark:text-slate-400">
            <Link to="/jobs" className="font-semibold text-primary-600 hover:underline">Browse All Openings</Link>
            <span>•</span>
            <Link to="/companies" className="hover:text-slate-800 dark:hover:text-white">Explore Companies</Link>
            <span>•</span>
            <Link to="/register" className="hover:text-slate-800 dark:hover:text-white">Post a Job (Recruiters)</Link>
          </div>
        </div>
      </section>

      {/* Live Database Statistics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {[
          { label: 'Active Job Openings', value: jobs.length, icon: Briefcase, color: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20' },
          { label: 'Verified Companies', value: verifiedCompanies, icon: ShieldCheck, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20' },
          { label: 'Remote Roles', value: remoteCount, icon: MapPin, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-900/20' },
          { label: 'Part-Time & Internships', value: internshipCount, icon: Clock, color: 'text-amber-600 bg-amber-50 dark:bg-amber-900/20' },
        ].map((stat) => (
          <Card key={stat.label} className="p-5 flex items-center gap-4">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${stat.color}`}>
              <stat.icon className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl font-heading font-extrabold text-slate-900 dark:text-white">{stat.value}</div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{stat.label}</div>
            </div>
          </Card>
        ))}
      </section>

      {/* Featured / Latest Jobs from Database */}
      <section className="space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-heading font-bold text-slate-900 dark:text-white">Latest Opportunities</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Live roles pulled directly from our recruitment database.</p>
          </div>
          <Link to="/jobs" className="text-sm font-semibold text-primary-600 hover:underline inline-flex items-center gap-1 shrink-0">
            View all jobs <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <SkeletonList count={4} />
        ) : jobs.length === 0 ? (
          <Card className="p-10 text-center">
            <Briefcase className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="font-semibold text-slate-700 dark:text-slate-200">No job openings posted yet.</p>
            <p className="text-xs text-slate-500 mt-1">Recruiters can register and publish openings in minutes.</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jobs.slice(0, 6).map((job) => (
              <Card key={job.id} className="p-6 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                      {job.jobType?.replace('_', ' ') || 'FULL TIME'}
                    </span>
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{job.location || 'Remote'}</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">{job.title}</h3>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{job.recruiterName || 'Verified Employer'}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2">{job.description}</p>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{job.salary || 'Competitive'}</span>
                  <Link to={`/jobs/${job.id}`} className="text-xs font-bold text-primary-600 hover:underline inline-flex items-center gap-1">
                    View Details <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Featured Companies */}
      {companies.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-heading font-bold text-slate-900 dark:text-white">Featured Companies</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Trusted organizations hiring across engineering, cloud, and product.</p>
            </div>
            <Link to="/companies" className="text-sm font-semibold text-primary-600 hover:underline inline-flex items-center gap-1 shrink-0">
              All companies <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {companies.slice(0, 3).map((company) => (
              <Card key={company.id} className="p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-primary-600">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white">{company.name}</h3>
                      <p className="text-xs text-slate-500">{company.industry}</p>
                    </div>
                  </div>
                  {company.verified && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{company.description}</p>
                <div className="text-xs font-semibold text-primary-600">{company.openJobs || 0} open roles • {company.headquarters}</div>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* How It Works */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-heading font-bold text-slate-900 dark:text-white">How It Works</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Simple, transparent hiring from profile to offer.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { step: '01', title: 'Create Your Profile', desc: 'Sign up as a Job Seeker or Recruiter, verify your email, and upload your resume or company ID.' },
            { step: '02', title: 'Discover & Match', desc: 'Filter roles by skills, salary, and work mode, or use our AI Resume Analyzer for tailored feedback.' },
            { step: '03', title: 'Interview & Hire', desc: 'Track application statuses, receive instant notifications, and schedule interviews in one place.' },
          ].map((item) => (
            <Card key={item.step} className="p-6 space-y-2">
              <span className="text-xs font-extrabold text-primary-600 tracking-widest">STEP {item.step}</span>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{item.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">{item.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto space-y-4">
        <h2 className="text-2xl font-heading font-bold text-slate-900 dark:text-white text-center mb-6">Frequently Asked Questions</h2>
        {FAQS.map((faq, idx) => (
          <Card key={idx} className="p-5">
            <button
              type="button"
              onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
              className="w-full flex items-center justify-between text-left font-bold text-sm text-slate-900 dark:text-white"
            >
              <span>{faq.q}</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`} />
            </button>
            {openFaq === idx && (
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                {faq.a}
              </p>
            )}
          </Card>
        ))}
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 pt-8 pb-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
        <div className="font-semibold text-slate-700 dark:text-slate-200">© {new Date().getFullYear()} Job Portal — Built by Nuthanakalva Dinesh Reddy</div>
        <div className="flex flex-wrap items-center gap-5">
          <Link to="/jobs" className="hover:text-primary-600">Find Jobs</Link>
          <Link to="/companies" className="hover:text-primary-600">Companies</Link>
          <Link to="/resources" className="hover:text-primary-600">Career Resources</Link>
          <Link to="/contact" className="hover:text-primary-600">Contact</Link>
          <Link to="/login" className="hover:text-primary-600">Login</Link>
        </div>
      </footer>
    </div>
  );
};

export default Home;
