import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';

const Layout = () => {
  return (
    <div className="flex h-screen w-full bg-[#f8f9fa] overflow-hidden">
      {/* Sidebar - fixed on the left */}
      <Sidebar />
      
      {/* Main Content Area */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Header - fixed on top of the main area */}
        <Header />
        
        {/* Page Content - scrollable */}
        <main className="flex-1 overflow-auto p-[30px]">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
