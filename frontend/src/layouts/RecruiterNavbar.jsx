import React from 'react';
import { Link } from 'react-router-dom';
import { Menu, Moon, Sun, Bell, Plus, UserRound } from 'lucide-react';
import { AuthContext } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

export default function RecruiterNavbar({onMenu}) {
  const {user} = React.useContext(AuthContext);
  const {darkMode,toggleDarkMode} = useTheme();
  return <header className="fixed top-0 left-0 md:left-64 right-0 z-40 flex items-center gap-3 px-4 md:px-8 h-20 bg-white dark:bg-slate-900 border-b dark:border-slate-800">
    <button className="md:hidden" aria-label="Open navigation" onClick={onMenu}><Menu/></button>
    <Link to="/" className="hidden lg:block font-semibold">Job Portal</Link>
    <div className="flex-1"/>
    {user.role === 'RECRUITER' && <Link className="portal-register" to="/recruiter/post-job"><Plus size={16}/>Post job</Link>}
    <button onClick={toggleDarkMode} aria-label="Toggle theme">{darkMode ? <Sun/> : <Moon/>}</button>
    <Link to="/notifications" aria-label="Notifications"><Bell/></Link>
    <Link to="/recruiter/profile" aria-label="My profile"><UserRound/></Link>
  </header>;
}
