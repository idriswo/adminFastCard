import { Folder, Home, List, Tag } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const Sidebar = () => {
  const navItems = [
    { name: 'Dashboard', path: '/', end: true, icon: <Home size={18} /> },
    { name: 'Orders', path: '/orders', icon: <List size={18} /> },
    { name: 'Products', path: '/products', icon: <Tag size={18} /> },
    { name: 'Other', path: '/other', icon: <Folder size={18} /> },
  ];

  return (
    <aside className="w-[240px] bg-[#222834] flex flex-col h-screen text-white">
      <div className="h-[70px] flex items-center px-[24px]">
        <div className="flex items-center gap-[10px]">
          <div className="relative w-[30px] h-[30px] flex items-center justify-center">
            <svg width="30" height="30" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M5 10H12L19.5 40H48L53 15H17" stroke="#fbbd0a" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="21" cy="48" r="4" fill="#fbbd0a" />
              <circle cx="45" cy="48" r="4" fill="#fbbd0a" />
              <path d="M19 23H40" stroke="#0052ff" strokeWidth="6" strokeLinecap="round"/>
              <path d="M23 31H35" stroke="#0052ff" strokeWidth="6" strokeLinecap="round"/>
            </svg>
          </div>
          <span className="text-[20px] font-extrabold tracking-wide text-white">fastcart</span>
        </div>
      </div>

      <nav className="flex-1 py-[20px] px-[16px] flex flex-col gap-[8px]">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            end={item.end}
            className={({ isActive }) =>
              `flex items-center justify-between px-[16px] py-[12px] rounded-[8px] transition-colors ${
                isActive
                  ? 'bg-white text-[#222834] font-semibold'
                  : 'text-gray-400 hover:text-white hover:bg-[#2c3344]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div className="flex items-center gap-[12px]">
                  <span className={isActive ? 'text-[#222834]' : 'text-gray-400'}>
                    {item.icon}
                  </span>
                  <span className="text-[14px]">{item.name}</span>
                </div>
                {/* {item.baqge && (
                  <span className={`text-[12px] font-bold px-[8px] py-[2px] rounded-[10px] ${
                    isActive ? 'bg-[#222834] text-white' : 'bg-[#1a1f29] text-white'
                  }`}>
                    {item.badge}
                  </span>
                )} */}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
