import { Search, Bell, ChevronDown, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui/button';
import { useNavigate } from 'react-router-dom';
import { useState, useRef, useEffect } from 'react';
import { api } from '../lib/api';

const Header = () => {
  const { isAuthenticated, logout, user } = useAuth();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showResults, setShowResults] = useState(false);
  interface HeaderCategory {
    id: number;
    categoryName: string;
  }
  interface HeaderProduct {
    id: number;
    productName: string;
  }
  const [searchCategories, setSearchCategories] = useState<HeaderCategory[]>([]);
  const [searchProducts, setSearchProducts] = useState<HeaderProduct[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const fetchSearchResults = async () => {
      if (!searchTerm.trim()) {
        setSearchCategories([]);
        setSearchProducts([]);
        return;
      }
      try {
        const prodRes = await api.get('/Product/get-products', {
          params: { ProductName: searchTerm, PageSize: 5, PageNumber: 1 }
        });
        setSearchProducts(prodRes.data?.data?.products || []);

        const catRes = await api.get('/Category/get-categories');
        const catData = catRes.data?.data || [];
        const filteredCats = catData.filter((c: HeaderCategory) => 
          c.categoryName.toLowerCase().includes(searchTerm.toLowerCase())
        ).slice(0, 3);
        
        setSearchCategories(filteredCats);
      } catch (error) {
        console.error("Search failed", error);
      }
    };

    const delayDebounceFn = setTimeout(() => {
      fetchSearchResults();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="h-[70px] bg-[#222834] flex items-center justify-between px-[24px]">
      {/* Search Bar */}
      <div className="relative flex items-center gap-[12px] text-gray-400" ref={searchRef}>
        <Search size={20} className="text-gray-400 z-10" />
        <input
          type="text"
          placeholder="Search..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onFocus={() => setShowResults(true)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && searchTerm.trim()) {
              navigate(`/products?search=${encodeURIComponent(searchTerm.trim())}`);
              setShowResults(false);
            }
          }}
          className="bg-transparent text-white placeholder-gray-400 text-[14px] outline-none w-[200px]"
        />

        {showResults && searchTerm.trim() && (searchCategories.length > 0 || searchProducts.length > 0) && (
          <div className="absolute top-[40px] left-[-16px] w-[320px] bg-white rounded-[8px] shadow-[0_4px_20px_rgba(0,0,0,0.15)] border border-gray-100 overflow-hidden z-50">
            {searchCategories.length > 0 && (
              <div className="py-[8px]">
                {searchCategories.map(cat => (
                  <div 
                    key={`cat-${cat.id}`}
                    onClick={() => {
                      navigate(`/products`); // Assuming user will filter it there or we can just redirect to products
                      setShowResults(false);
                      setSearchTerm('');
                    }}
                    className="flex items-center justify-between px-[16px] py-[12px] hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-[12px]">
                      <Search size={16} className="text-[#ef4444]" />
                      <span className="text-[14px] font-semibold text-[#1a1c29]">{cat.categoryName}</span>
                    </div>
                    <span className="bg-[#f1f5f9] text-[#64748b] text-[10px] font-bold px-[8px] py-[4px] rounded-[4px] uppercase tracking-wider">Category</span>
                  </div>
                ))}
              </div>
            )}
            
            {searchCategories.length > 0 && searchProducts.length > 0 && <div className="h-[1px] bg-gray-100 w-full" />}

            {searchProducts.length > 0 && (
              <div className="py-[8px]">
                {searchProducts.map(prod => (
                  <div 
                    key={`prod-${prod.id}`}
                    onClick={() => {
                      navigate(`/products?search=${encodeURIComponent(prod.productName)}`);
                      setShowResults(false);
                      setSearchTerm('');
                    }}
                    className="flex items-center gap-[12px] px-[16px] py-[12px] hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    <Search size={16} className="text-[#94a3b8]" />
                    <span className="text-[14px] font-semibold text-[#1a1c29]">{prod.productName}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-[24px]">
        <button className="relative text-gray-400 hover:text-white transition-colors">
          <Bell size={20} />
          <span className="absolute -top-[4px] -right-[4px] w-[14px] h-[14px] bg-[#2a64f6] text-white text-[9px] font-bold flex items-center justify-center rounded-full border border-[#222834]">
            5
          </span>
        </button>

        {isAuthenticated ? (
          <div className="relative" ref={dropdownRef}>
            <div 
              className="flex items-center gap-[12px] cursor-pointer hover:bg-[#2c3344] p-[6px] rounded-[8px] transition-colors" 
              onClick={() => setDropdownOpen(!dropdownOpen)}
            >
              <div className="w-[32px] h-[32px] rounded-full bg-[#10b981] flex items-center justify-center text-white text-[14px] font-bold uppercase">
                {user?.userName ? user.userName.charAt(0) : 'U'}
              </div>
              <span className="text-white text-[14px]">{user?.userName || 'User'}</span>
              <ChevronDown size={16} className={`text-gray-400 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
            </div>

            {dropdownOpen && (
              <div className="absolute right-0 mt-[8px] w-[200px] bg-white rounded-[8px] shadow-lg overflow-hidden z-50 border border-gray-100 py-[8px]">
                <div 
                  className="px-[16px] py-[10px] border-b border-gray-100 mb-[4px] cursor-pointer hover:bg-gray-50 transition-colors"
                  onClick={() => {
                    navigate('/account');
                    setDropdownOpen(false);
                  }}
                >
                  <p className="text-[14px] font-bold text-[#1a1c29]">{user?.userName}</p>
                  <p className="text-[12px] text-gray-500 truncate">{user?.email}</p>
                </div>
                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center gap-[10px] px-[16px] py-[10px] text-left text-[14px] text-red-600 hover:bg-red-50 transition-colors font-medium"
                >
                  <LogOut size={16} />
                  Log out
                </button>
              </div>
            )}
          </div>
        ) : (
          <Button 
            onClick={() => navigate('/login')}
            className="bg-[#2a64f6] hover:bg-[#2051cf] text-white text-[14px] h-[36px] px-[16px] rounded-[6px]"
          >
            Log In
          </Button>
        )}
      </div>
    </header>
  );
};

export default Header;
