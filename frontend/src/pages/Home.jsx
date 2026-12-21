import { openJobs, JobTypes } from '../components/common/JobFilters';
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import { SkeletonList } from '../components/common/Skeleton';
import {
  Search, MapPin, Briefcase, Building2, CheckCircle2,
  ArrowRight, ChevronDown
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

  const [error, setError] = useState(false);
  const loadHomeData = async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await api.get('/jobs');
      setJobs(openJobs(res.data));
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    loadHomeData();
    api.get('/companies').then(res => setCompanies(res.data)).catch(() => setCompanies([]));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set('search', keyword.trim());
    if (location.trim()) params.set('location', location.trim());
    if (jobType) params.set('type', jobType);
    navigate(`/jobs?${params.toString()}`);
  };

  return (
    <div className="portal-home">
      <section className="launch">
        <div className="flight" aria-hidden="true">
          <svg viewBox="0 0 540 400" fill="none">
            <circle cx="312" cy="196" r="166" fill="#cddcff"/>
            <circle cx="312" cy="196" r="145" stroke="white" strokeOpacity=".65"/>
            <path d="M50 292C146 376 277 275 183 232C95 194 104 336 278 197" stroke="#425ccc" strokeWidth="3" strokeDasharray="6 9" strokeLinecap="round"/>
            <path d="M176 145L472 54L353 259L313 193L252 230L253 176Z" fill="#243baf"/>
            <path d="M176 145L472 54L253 176Z" fill="white"/>
            <path d="M253 176L472 54L277 190L252 230Z" fill="#7999ff"/>
            <path d="M277 190L472 54L353 259Z" fill="#4264ed"/>
            <path d="M277 190L472 54L315 215Z" fill="#547dff"/>
            <path d="M47 115h107a24 24 0 0 0-32-22 32 32 0 0 0-62 4 17 17 0 0 0-13 18M376 300h150a31 31 0 0 0-42-28 40 40 0 0 0-78 5 27 27 0 0 0-30 23" fill="white"/>
            <path d="M220 30v36m-18-18h36m230 118v28m-14-14h28M82 162v22m-11-11h22" stroke="#5474ef" strokeWidth="5" strokeLinecap="round"/>
          </svg>
        </div>
        <h1>Find your next<br/><em>career move.</em></h1>
        <p>Explore openings, save your favourites and track every application in one place.</p>
        <form onSubmit={handleSearch} className="job-search">
          <label><Search/><input aria-label="Job title or skill" placeholder="Job title, skill or company" value={keyword} onChange={e => setKeyword(e.target.value)}/></label>
          <label><MapPin/><input aria-label="Location" placeholder="City or remote" value={location} onChange={e => setLocation(e.target.value)}/></label>
          <label><Briefcase/><JobTypes value={jobType} onChange={e => setJobType(e.target.value)}/></label>
          <Button type="submit">Search jobs <ArrowRight size={17}/></Button>
        </form>
        <div className="shortcuts"><strong>Explore</strong>
          <Link to="/jobs?type=REMOTE">Remote</Link>
          <Link to="/jobs?search=intern">Internships</Link>
          <Link to="/jobs?type=PART_TIME">Part-time</Link>
          <Link to="/jobs?type=CONTRACT">Contract</Link>
        </div>
      </section>
      <section className="space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-heading font-bold text-slate-900 dark:text-white">Latest openings</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{loading ? 'Checking openings…' : error ? 'Listings unavailable' : jobs.length + ' open positions'}</p>
          </div>
          <Link to="/jobs" className="text-sm font-semibold text-primary-600 hover:underline inline-flex items-center gap-1 shrink-0">
            View all jobs <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <SkeletonList count={4} />
        ) : error ? <Card className="p-8 text-center"><p className="mb-4">Couldn’t load the job listings.</p><Button onClick={loadHomeData}>Try again</Button></Card> : jobs.length === 0 ? (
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
                      {job.jobType?.replace('_', ' ') || 'Not specified'}
                    </span>
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{job.location || 'Location not listed'}</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">{job.title}</h3>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{job.recruiterName || 'Employer not listed'}</p>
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
            { step: '02', title: 'Discover & Match', desc: 'Search by skill, location and job type, then save the roles that fit your plans.' },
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
          <Link to="/register?role=recruiter" className="hover:text-primary-600">Register as a recruiter</Link>
        </div>
      </footer>
    </div>
  );
};

export default Home;
