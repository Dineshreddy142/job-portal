import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Briefcase, 
  Users, 
  MessageSquare, 
  Bell, 
  UserCircle, 
  LogOut,
  PlusCircle,
  ShieldCheck,
  Sparkles,
  Mail
} from 'lucide-react';
import { AuthContext } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const RecruiterSidebar = ({open, close}) => {
  const { logout, user } = useContext(AuthContext);
  const navigate = useNavigate();

  const navItems = user?.role === 'SECURITY_ADMIN' 
    ? [
        { name: 'Security Center', path: '/recruiter/security/dashboard', icon: ShieldCheck },
        { name: 'My profile', path: '/recruiter/profile', icon: UserCircle },
      ]
    : [
        { name: 'Dashboard', path: '/recruiter/dashboard', icon: LayoutDashboard },
        { name: 'Manage Jobs', path: '/recruiter/jobs', icon: Briefcase },
        { name: 'Applicants', path: '/recruiter/applicants', icon: Users },
        { name: 'AI Matcher', path: '/recruiter/ai-matcher', icon: Sparkles },
        { name: 'Mail Inbox', path: '/inbox', icon: Mail },
        { name: 'My profile', path: '/recruiter/profile', icon: UserCircle },
      ];

  return (
    <div className={open ? 'block' : 'hidden md:block'}>
    <button aria-label="Close navigation" className="fixed inset-0 z-50 bg-slate-950/40 md:hidden" onClick={close}/>
    <div className="flex w-64 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-r border-slate-200 dark:border-slate-800 h-dvh overflow-y-auto fixed left-0 top-0 flex flex-col z-50 transition-all shadow-xl">
      <div className="p-8">
        <div className="flex items-center space-x-3 group cursor-pointer">
          <img src="/logo.png" alt="Job Portal Logo" className="w-10 h-10 rounded-xl shadow-lg group-hover:scale-110 transition-transform" />
          <div className="flex flex-col">
            <span className="text-xl font-heading font-bold text-slate-900 dark:text-white tracking-tighter leading-none">Job Portal</span>
            <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-[0.2em] mt-1">
              {user?.role === 'SECURITY_ADMIN' ? 'Security Team' : 'Recruiter'}
            </span>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-2">
        {navItems.map((item) => (
          <NavLink onClick={close}
            key={item.name}
            to={item.path}
            className={({ isActive }) => `
              flex items-center space-x-3 px-4 py-3.5 rounded-2xl transition-all duration-300 relative group
              ${isActive 
                ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white font-bold shadow-lg shadow-blue-500/20' 
                : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'}
            `}
          >
            <item.icon size={20} className="transition-transform group-hover:scale-110" />
            <span className="text-sm tracking-wide">{item.name}</span>
            {/* Subtle glow effect for active item */}
          </NavLink>
        ))}
      </nav>

      <div className="p-6">
        <button 
          onClick={() => { logout(); navigate('/login'); }}
          className="flex items-center space-x-3 px-4 py-3 w-full text-slate-500 dark:text-slate-400 hover:text-rose-600 hover:bg-rose-500/5 rounded-2xl transition-all duration-300 font-bold text-sm"
        >
          <LogOut size={18} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
    </div>
  );
};

export default RecruiterSidebar;
