import { openJobs, JobTypes } from '../components/common/JobFilters';
import { Briefcase } from 'lucide-react';
import { useToast } from '../contexts/ToastContext';
import React, { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from '../contexts/AuthContext';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import { Bookmark, MapPin, Search } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';

const Jobs = () => {
  const { user } = useContext(AuthContext);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applyingJobId, setApplyingJobId] = useState(null);
  const [resume, setResume] = useState(null);
  const [filters, setFilters] = useSearchParams();
  const {addToast} = useToast();
  const [failed, setFailed] = useState(false);
  const searchTerm = filters.get('search') || '';
  const city = filters.get('location') || '';
  const type = filters.get('type') || '';
  function update(key, value) {
    const next = new URLSearchParams(filters);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete('page');
    setFilters(next, {replace:true});
  }
  const [savedJobs, setSavedJobs] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setFailed(false);
      const jobsRes = await api.get('/jobs');
      setJobs(openJobs(jobsRes.data));
      if (user?.role === 'JOB_SEEKER') {
        const [appsRes, savedRes] = await Promise.all([
          api.get(`/applications/applicant/${user.id}`),
          api.get(`/saved-jobs/${user.id}`)
        ]);
        setApplications(appsRes.data);
        setSavedJobs(savedRes.data);
      }
    } catch (error) {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSave = async (jobId) => {
    if (!user) {
      addToast('Please login as a Job Seeker to save jobs.');
      return;
    }
    const isSaved = savedJobs.some(j => j.id === jobId);
    try {
      if (isSaved) {
        await api.delete(`/saved-jobs/${user.id}/${jobId}`);
        setSavedJobs(prev => prev.filter(j => j.id !== jobId));
      } else {
        await api.post(`/saved-jobs/${user.id}/${jobId}`);
        const jobToSave = jobs.find(j => j.id === jobId);
        setSavedJobs(prev => [...prev, jobToSave]);
      }
    } catch (err) {
      console.error('Error toggling save:', err);
      const msg = err.response?.data?.message || err.message || 'Check your connection';
      addToast(`Failed to save/unsave job: ${msg}`);
    }
  };

  const isJobSaved = (jobId) => savedJobs.some(j => j.id === jobId);

  const handleApplySubmit = async (e, jobId) => {
    e.preventDefault();
    if (!resume) {
      addToast('Please attach a PDF resume before submitting your application.');
      return;
    }
    setIsSubmitting(true);
    const formData = new FormData();
    formData.append('jobId', jobId);
    formData.append('resume', resume);
    try {
      const response = await api.post('/applications', formData);
      const savedApplication = response.data;

      setApplications(prevApplications => {
        const nextApplications = prevApplications.filter(app => String(app.jobId) !== String(savedApplication.jobId));
        return [savedApplication, ...nextApplications];
      });

      setApplyingJobId(null);
      setResume(null);
      addToast('Application submitted successfully!');
    } catch (error) {
      const message = error.response?.data?.error || error.response?.data?.message || 'Failed to apply. Check file size and format.';
      addToast(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const hasApplied = (jobId) => applications.find(app => app.jobId === jobId);

  const filteredJobs = jobs.filter(job => {
    const text = [job.title, job.skills, job.recruiterName, job.location, job.jobType].join(' ').toLowerCase();
    const place = [job.location, job.jobType === 'REMOTE' ? 'remote' : ''].join(' ').toLowerCase();
    return searchTerm.trim().toLowerCase().split(/\s+/).every(word => text.includes(word))
      && place.includes(city.trim().toLowerCase())
      && (!type || job.jobType === type || (type === 'REMOTE' && place.includes('remote')));
  });
  const pages = Math.ceil(filteredJobs.length / 9);
  const page = Math.max(1, Math.min(pages, parseInt(filters.get('page'), 10) || 1));
  function turn(number) {
    setFilters({...Object.fromEntries(filters), page: String(number)});
    window.scrollTo(0,0);
  }
  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div>
        <h1 className="text-4xl font-bold mb-2">Find jobs</h1>
        <p aria-live="polite">{loading ? 'Checking openings…' : failed ? 'Listings unavailable' : filteredJobs.length + ' matching positions'}</p>
      </div>
      <div className="job-search">
        <label><Search/><input aria-label="Job title or skill" placeholder="Job title, skill or company" value={searchTerm} onChange={e => update('search', e.target.value)}/></label>
        <label><MapPin/><input aria-label="Location" placeholder="City or remote" value={city} onChange={e => update('location', e.target.value)}/></label>
        <label><Briefcase/><JobTypes value={type} onChange={e => update('type', e.target.value)}/></label>
        <Button variant="secondary" onClick={() => setFilters({})}>Clear filters</Button>
      </div>
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-6 space-y-4 animate-pulse transition-colors">
              <div className="h-6 bg-slate-100 dark:bg-slate-800 rounded w-3/4"></div>
              <div className="h-4 bg-slate-50 dark:bg-slate-800/50 rounded w-1/2"></div>
              <div className="flex gap-2"><div className="h-8 bg-slate-50 dark:bg-slate-800/50 rounded w-20"></div><div className="h-8 bg-slate-50 dark:bg-slate-800/50 rounded w-20"></div></div>
              <div className="h-20 bg-slate-50 dark:bg-slate-800/50 rounded w-full"></div>
              <div className="h-10 bg-slate-100 dark:bg-slate-800 rounded w-full mt-4"></div>
            </div>
          ))}
        </div>
      ) : failed ? <Card className="p-8 text-center"><p className="mb-4">Couldn’t load your job feed.</p><Button onClick={fetchData}>Try again</Button></Card> : jobs.length === 0 ? (
        <Card className="p-16 text-center flex flex-col items-center border-dashed border-2 bg-transparent dark:border-slate-800" hover={false}>
          <div className="text-6xl mb-6 grayscale opacity-50">💼</div>
          <h3 className="text-2xl font-heading font-bold text-slate-900 dark:text-white mb-2">No jobs available</h3>
          <p className="text-slate-500 dark:text-slate-400 mb-8 max-w-sm">We're waiting for recruiters to post new opportunities. Check back later!</p>
          <Button onClick={fetchData} variant="secondary">Refresh Feed</Button>
        </Card>
      ) : filteredJobs.length === 0 ? (
        <div className="text-center py-20 transition-colors">
          <div className="text-4xl mb-4">🔍</div>
          <p className="text-slate-500 dark:text-slate-400 text-lg transition-colors">No openings match these filters.</p>
          <Button variant="ghost" onClick={() => setFilters({})} className="mt-4">Clear all filters</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredJobs.slice((page-1)*9,page*9).map((job) => {
            const application = hasApplied(job.id);
            return (
              <Card key={job.id} className="flex flex-col h-full group p-6">
                <div className="flex-grow">
                  <div className="flex justify-between items-start mb-4">
                    <div className="bg-slate-50 dark:bg-slate-800 w-12 h-12 rounded-xl flex items-center justify-center text-xl shadow-sm border border-slate-100 dark:border-slate-700 group-hover:bg-primary-50 dark:group-hover:bg-primary-500/10 group-hover:text-primary-600 transition-colors">
                      {job.title.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex items-center space-x-2">
                       {user?.role === 'JOB_SEEKER' && (
                         <button 
                            aria-label={isJobSaved(job.id) ? "Unsave job" : "Save job"} aria-pressed={isJobSaved(job.id)} onClick={() => handleToggleSave(job.id)}
                            className={`p-2 rounded-lg border-2 transition-all ${
                              isJobSaved(job.id) 
                              ? 'bg-blue-50 border-[#0052cc] text-[#0052cc]' 
                              : 'bg-white border-slate-100 text-slate-300 hover:border-[#0052cc]/50 hover:text-[#0052cc]'
                            }`}
                         >
                            <Bookmark size={18} fill={isJobSaved(job.id) ? "currentColor" : "none"} />
                         </button>
                       )}
                       {application && (
                         <Badge variant={application.status === 'SHORTLISTED' ? 'green' : application.status === 'REJECTED' ? 'red' : 'blue'}>
                           {application.status}
                         </Badge>
                       )}
                    </div>
                  </div>
                  
                  <h3 className="text-xl font-heading font-bold text-slate-900 dark:text-white mb-1 group-hover:text-primary-600 transition-colors leading-tight">
                    <Link to={`/jobs/${job.id}`}>{job.title}</Link>
                  </h3>
                  <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-4 transition-colors">{job.recruiterName || 'Employer not listed'}</p>
                  
                  <div className="flex flex-wrap gap-2 mb-6">
                    <Badge variant="blue">📍 {job.location}</Badge>
                    <Badge variant="green">{job.salary || 'Salary not listed'}</Badge>
                    <Badge variant="yellow">🕒 {job.jobType?.replace('_', ' ')}</Badge>
                    {job.deadline && (
                      <Badge variant={new Date(job.deadline) < new Date() ? 'red' : 'indigo'}>
                        ⌛ {new Date(job.deadline) < new Date() ? 'Expired' : `Ends: ${new Date(job.deadline).toLocaleDateString()}`}
                      </Badge>
                    )}
                  </div>
                  
                  <p className="text-slate-600 dark:text-slate-400 text-sm line-clamp-3 mb-6 leading-relaxed transition-colors">
                    {job.description}
                  </p>

                  <div className="space-y-2">
                    <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest transition-colors">Required Skills</p>
                    <div className="flex flex-wrap gap-1.5">
                      {job.skills?.split(',').map((skill, i) => (
                        <span key={i} className="text-[11px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 transition-colors">
                          {skill.trim()}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 transition-colors">
                  {user?.role === 'JOB_SEEKER' ? (
                    application ? (
                      <Button disabled className="w-full !bg-slate-100 dark:!bg-slate-800 !text-slate-700 dark:!text-slate-400 !border !border-slate-200 dark:!border-slate-700 !opacity-100 !cursor-default shadow-sm transition-colors">
                        Application Sent
                      </Button>
                    ) : applyingJobId === job.id ? (
                      <form onSubmit={(e) => handleApplySubmit(e, job.id)} className="space-y-4">
                        <div className="bg-primary-50 dark:bg-primary-500/10 p-3 rounded-xl border border-primary-100 dark:border-primary-500/20 transition-colors">
                          <label className="text-[10px] font-bold text-primary-700 dark:text-primary-400 uppercase tracking-wider block mb-2">Resume (PDF Only)</label>
                          <input 
                            type="file" 
                            accept=".pdf"
                            onChange={(e) => setResume(e.target.files[0])}
                            className="text-xs text-primary-600 dark:text-primary-400 w-full file:cursor-pointer"
                            required
                          />
                          <p className="mt-1 text-[10px] text-primary-400 dark:text-primary-500">{resume ? resume.name : 'No file selected'}</p>
                        </div>
                        <div className="flex gap-2">
                          <Button type="submit" variant="emerald" className="flex-1" disabled={isSubmitting}>
                            {isSubmitting ? 'Submitting...' : 'Submit'}
                          </Button>
                          <Button type="button" variant="ghost" onClick={() => setApplyingJobId(null)} disabled={isSubmitting}>Cancel</Button>
                        </div>
                      </form>
                    ) : job.deadline && new Date(job.deadline) < new Date() ? (
                      <Button disabled className="w-full !bg-slate-50 dark:!bg-slate-900 !text-slate-400 !border-slate-200 dark:!border-slate-800 !opacity-100 cursor-not-allowed">
                        Deadline Passed
                      </Button>
                    ) : (
                      <Button onClick={() => {setResume(null); setApplyingJobId(job.id)}} className="w-full">
                        Apply Now
                      </Button>
                    )
                  ) : (
                    <Link className="font-semibold text-primary-600" to={`/jobs/${job.id}`}>View job details →</Link>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
      {!failed && pages > 1 && <nav className="flex justify-center items-center gap-4">
        <Button disabled={page===1} onClick={() => turn(page-1)}>Previous</Button>
        {page} / {pages}
        <Button disabled={page===pages} onClick={() => turn(page+1)}>Next</Button>
      </nav>}
    </div>
  );
};

export default Jobs;
