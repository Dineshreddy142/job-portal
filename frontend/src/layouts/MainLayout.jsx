import { useLocation } from 'react-router-dom';
import React, { useContext } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

import { AuthContext } from '../contexts/AuthContext';

const MainLayout = () => {
  const [drawer, setDrawer] = React.useState(false);
  const route = useLocation();
  React.useEffect(() => {
    setDrawer(false);
    window.scrollTo(0,0);
  }, [route.pathname]);
  React.useEffect(() => {
    const dismiss = event => { if (event.key === 'Escape') setDrawer(false); };
    window.addEventListener('keydown', dismiss);
    return () => window.removeEventListener('keydown', dismiss);
  }, []);
  const { user } = useContext(AuthContext);

  return (
    <div className="min-h-screen flex bg-[#f8fafc] dark:bg-slate-950 transition-colors font-sans overflow-x-clip">
      {user && <Sidebar open={drawer} close={() => setDrawer(false)} />}
      
      <div className={`flex-1 flex flex-col min-w-0 ${user ? 'md:pl-64' : ''}`}>
        <Navbar onMenu={() => setDrawer(true)} />
        <main className="flex-grow w-full px-4 sm:px-8 py-6 sm:py-8">
          <div className="max-w-[1280px] mx-auto">
            <Outlet />
          </div>
        </main>

      </div>
    </div>
  );
};

export default MainLayout;
