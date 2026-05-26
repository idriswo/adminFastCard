import { ChevronDown, ChevronLeft, ChevronRight, Edit2, Plus, Search, Trash2, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Button } from '../components/ui/button';
import { api } from '../lib/api';
import { useNavigate, useSearchParams } from 'react-router-dom';

interface Product {
  id: number;
  productName: string;
  price: number;
  quantity: number;
  categoryName?: string; 
  images?: string[];
}

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState(initialSearch);
  
  interface ProductCategory {
    id: number;
    categoryName: string;
  }
  
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | ''>('');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get('/Category/get-categories');
        if (res.data?.data) {
          setCategories(res.data.data);
        }
      } catch (error) {
        console.error("Failed to fetch categories", error);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const s = searchParams.get('search') || '';
    if (s !== search) {
      setSearch(s);
      setPage(1); // Reset to page 1 on new search from header
    }
  }, [searchParams]);
  
  
  const totalResults = 274; 
  useEffect(() => {
    fetchProducts();
  }, [page, search, selectedCategoryId]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      
      const response = await api.get('/Product/get-products', {
        params: {
          PageNumber: page,
          PageSize: 4,
          ProductName: search || undefined,
          CategoryId: selectedCategoryId || undefined
        }
      });
      
      console.log("Products response:", response.data);

      const responseData = response.data?.data;
      const productsArray = responseData?.products || [];
      
      if (Array.isArray(productsArray) && productsArray.length > 0) {
        setProducts(productsArray);
      } else {
        setProducts([]);
      }
    } catch (error) {
      console.error("Failed to fetch products:", error);
      setProducts([]); 
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(products.map(p => p.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelect = (id: number) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(item => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const confirmDelete = async () => {
    try {
      setIsDeleting(true);
      if (deletingId !== null) {
        await api.delete(`/Product/delete-product?id=${deletingId}`);
      } else if (selectedIds.length > 0) {
        await Promise.all(selectedIds.map(id => api.delete(`/Product/delete-product?id=${id}`)));
        setSelectedIds([]);
      }
      setDeleteModalOpen(false);
      fetchProducts();
    } catch (error) {
      console.error("Failed to delete product(s):", error);
      alert("Failed to delete. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  const navigate = useNavigate();

  return (
    <div className="flex flex-col h-full bg-white rounded-[8px] p-[24px]">
      <div className="flex items-center justify-between mb-[24px]">
        <h1 className="text-[24px] font-bold text-[#1a1c29]">Products</h1>
        <Button 
          onClick={() =>  navigate("/products/add")}
          className="bg-[#2a64f6] hover:bg-[#2051cf] text-white h-[40px] px-[20px] rounded-[6px] flex items-center gap-[8px] text-[14px] font-medium"
        >
          <Plus size={18} />
          Add product
        </Button>
      </div>

      <div className="flex items-center justify-between mb-[20px]">
        <div className="flex items-center gap-[16px]">
          <div className="relative">
            <Search className="absolute left-[12px] top-[10px] text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search..." 
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1); // Reset page on type
                // Update URL parameter without triggering a full reload
                if (e.target.value) {
                  searchParams.set('search', e.target.value);
                } else {
                  searchParams.delete('search');
                }
                setSearchParams(searchParams, { replace: true });
              }}
              className="h-[40px] w-[260px] pl-[38px] pr-[16px] border border-[#e2e8f0] rounded-[6px] text-[14px] outline-none focus:border-[#2a64f6]"
            />
          </div>

          <div className="relative flex items-center border border-[#e2e8f0] rounded-[6px] h-[40px] px-[12px] bg-white hover:bg-gray-50 focus-within:border-[#2a64f6]">
            <span className="text-[12px] text-gray-400 absolute -top-[8px] left-[10px] bg-white px-[4px]">Filter Category</span>
            <select
              value={selectedCategoryId}
              onChange={(e) => {
                setSelectedCategoryId(e.target.value ? Number(e.target.value) : '');
                setPage(1);
              }}
              className="text-[14px] text-[#1a1c29] font-medium bg-transparent outline-none cursor-pointer w-[130px] appearance-none"
            >
              <option value="">All Categories</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.categoryName}</option>
              ))}
            </select>
            <ChevronDown size={16} className="text-gray-400 pointer-events-none" />
          </div>
        </div>

        <div className="flex items-center gap-[12px]">
          <button className="w-[40px] h-[40px] flex items-center justify-center border border-[#e2e8f0] rounded-[6px] text-[#2a64f6] hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
            <Edit2 size={16} />
          </button>
          <button 
            onClick={() => {
              if (selectedIds.length > 0) {
                setDeletingId(null);
                setDeleteModalOpen(true);
              }
            }}
            disabled={selectedIds.length === 0}
            className="w-[40px] h-[40px] flex items-center justify-center border border-[#e2e8f0] rounded-[6px] text-[#2a64f6] hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="border-b border-[#e2e8f0]">
              <th className="py-[16px] px-[12px] w-[40px]">
                <input 
                  type="checkbox" 
                  checked={selectedIds.length === products.length && products.length > 0}
                  onChange={handleSelectAll}
                  className="w-[16px] h-[16px] rounded-[4px] border-gray-300 text-[#2a64f6] focus:ring-[#2a64f6] cursor-pointer" 
                />
              </th>
              <th className="py-[16px] px-[12px] text-[13px] font-medium text-gray-500 w-[300px]">Product</th>
              <th className="py-[16px] px-[12px] text-[13px] font-medium text-gray-500 w-[150px]">Inventory</th>
              <th className="py-[16px] px-[12px] text-[13px] font-medium text-gray-500 w-[150px]">Category</th>
              <th className="py-[16px] px-[12px] text-[13px] font-medium text-gray-500 w-[100px]">Price</th>
              <th className="py-[16px] px-[12px] text-[13px] font-medium text-gray-500 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="text-center py-[40px] text-gray-500">Loading products...</td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-[40px] text-gray-500">No products found.</td>
              </tr>
            ) : (
              products.map((product) => (
                <tr key={product.id} className="border-b border-[#e2e8f0] hover:bg-gray-50 transition-colors group">
                  <td className="py-[12px] px-[12px]">
                    <input 
                      type="checkbox" 
                      checked={selectedIds.includes(product.id)}
                      onChange={() => handleSelect(product.id)}
                      className="w-[16px] h-[16px] rounded-[4px] border-gray-300 text-[#2a64f6] focus:ring-[#2a64f6] cursor-pointer" 
                    />
                  </td>
                  <td className="py-[12px] px-[12px]">
                    <div className="flex items-center gap-[16px]">
                      <div className="w-[48px] h-[48px] bg-gray-100 rounded-[6px] overflow-hidden flex-shrink-0">
                        {product.images && product.images.length > 0 ? (
                          <img src={product.images[0]} alt={product.productName} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-400 text-[10px]">No Img</div>
                        )}
                      </div>
                      <span className="text-[14px] font-bold text-[#1a1c29]">{product.productName}</span>
                    </div>
                  </td>
                  <td className="py-[12px] px-[12px]">
                    {product.quantity > 0 ? (
                      <span className="text-[14px] text-[#475569]">{product.quantity} in stock</span>
                    ) : (
                      <span className="bg-[#e2e8f0] text-[#475569] px-[10px] py-[4px] rounded-[4px] text-[12px] font-bold">Out of Stock</span>
                    )}
                  </td>
                  <td className="py-[12px] px-[12px]">
                    <span className="text-[14px] text-[#475569]">{product.categoryName || 'T-Shirt'}</span>
                  </td>
                  <td className="py-[12px] px-[12px]">
                    <span className="text-[14px] text-[#475569]">${product.price.toFixed(2)}</span>
                  </td>
                  <td className="py-[12px] px-[12px] text-right">
                    <div className="flex items-center justify-end gap-[12px]">
                      <button className="text-[#2a64f6] hover:bg-blue-50 p-[6px] rounded-[4px] transition-colors">
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => {
                          setDeletingId(product.id);
                          setDeleteModalOpen(true);
                        }}
                        className="text-[#ef4444] hover:bg-red-50 p-[6px] rounded-[4px] transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between mt-[24px] pt-[16px] border-t border-[#e2e8f0]">
        <div className="flex items-center gap-[4px]">
          <button 
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
            className="w-[32px] h-[32px] flex items-center justify-center text-gray-500 hover:bg-gray-100 rounded-[6px] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft size={16} />
          </button>
          
          {[1, 2, 3, 4, 5, 6].map((p) => (
            <button 
              key={p}
              onClick={() => setPage(p)}
              className={`w-[32px] h-[32px] flex items-center justify-center rounded-[6px] text-[14px] font-medium ${
                page === p ? 'bg-[#e0e7ff] text-[#2a64f6]' : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              {p}
            </button>
          ))}
          
          <span className="text-gray-400 mx-[4px]">...</span>
          
          <button 
            onClick={() => setPage(24)}
            className={`w-[32px] h-[32px] flex items-center justify-center rounded-[6px] text-[14px] font-medium ${
              page === 24 ? 'bg-[#e0e7ff] text-[#2a64f6]' : 'text-gray-500 hover:bg-gray-100'
            }`}
          >
            24
          </button>

          <button 
            onClick={() => setPage(page + 1)}
            className="w-[32px] h-[32px] flex items-center justify-center text-gray-500 hover:bg-gray-100 rounded-[6px]"
          >
            <ChevronRight size={16} />
          </button>
        </div>

        <div className="text-[14px] text-gray-500">
          {totalResults} Results
        </div>
      </div>
      {deleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-[8px] w-[400px] p-[24px] shadow-lg flex flex-col relative">
            <button 
              onClick={() => setDeleteModalOpen(false)}
              className="absolute right-[16px] top-[16px] text-gray-400 hover:text-gray-600"
            >
              <X size={20} />
            </button>
            
            <h2 className="text-[20px] font-bold text-[#1a1c29] mb-[16px]">
              {deletingId !== null ? "Delete product" : "Delete Items"}
            </h2>
            
            <p className="text-[14px] text-gray-600 mb-[32px]">
              {deletingId !== null 
                ? "Are you sure you want to delete this product?" 
                : `Are you sure you want to delete ${selectedIds.length} selected items?`}
            </p>
            
            <div className="flex justify-end gap-[12px]">
              <Button 
                onClick={() => setDeleteModalOpen(false)}
                disabled={isDeleting}
                className="bg-[#2a64f6] hover:bg-[#2051cf] text-white px-[20px] h-[40px] rounded-[6px] text-[14px] font-medium min-w-[100px]"
              >
                Cancel
              </Button>
              <Button 
                onClick={confirmDelete}
                disabled={isDeleting}
                className="bg-white border border-[#ef4444] text-[#ef4444] hover:bg-red-50 px-[20px] h-[40px] rounded-[6px] text-[14px] font-medium min-w-[100px]"
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
