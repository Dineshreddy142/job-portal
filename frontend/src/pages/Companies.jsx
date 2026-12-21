import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Card from '../components/common/Card';
import { SkeletonList } from '../components/common/Skeleton';
import { Building2, MapPin, Users, Globe, CheckCircle2, Search, Briefcase } from 'lucide-react';

const Companies = () => {
  const [companies, setCompanies] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCompanies = async () => {
      setLoading(true);
      try {
        const res = await api.get('/companies', { params: search ? { search } : {} });
        setCompanies(res.data || []);
      } catch (err) {
        console.error('Failed to load companies', err);
      } finally {
        setLoading(false);
      }
    };
    const timer = setTimeout(fetchCompanies, 250);
    return () => clearTimeout(timer);
  }, [search]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-slate-900 dark:text-white">Featured Companies</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Explore verified employers actively hiring on Job Portal.</p>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search companies..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {loading ? (
        <SkeletonList count={4} />
      ) : companies.length === 0 ? (
        <Card className="p-12 text-center">
          <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-800 dark:text-white">No companies found</h3>
          <p className="text-sm text-slate-500 mt-1">Try adjusting your search query.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {companies.map((company) => (
            <Card key={company.id} className="p-6 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 flex items-center justify-center font-bold text-lg">
                    {company.name?.charAt(0) || 'C'}
                  </div>
                  {company.verified && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                    </span>
                  )}
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-4">{company.name}</h2>
                <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mt-0.5">{company.industry || 'Technology'}</p>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-3 line-clamp-3">{company.description}</p>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs text-slate-500 dark:text-slate-400">
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5" /> <span>{company.headquarters || 'Remote'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-3.5 h-3.5" /> <span>{company.size || 'Growing team'}</span>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-200">
                    <Briefcase className="w-3.5 h-3.5 text-blue-600" /> {company.openJobs || 0} open roles
                  </span>
                  <Link to={`/jobs?search=${encodeURIComponent(company.name)}`} className="text-blue-600 dark:text-blue-400 font-semibold hover:underline inline-flex items-center gap-1">
                    View Jobs <Globe className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default Companies;
