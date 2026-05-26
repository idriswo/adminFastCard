import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Bold, Italic, Underline, Link as LinkIcon, List, ListOrdered, Type, Check, Upload, Trash2, Plus, X } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { api } from '../lib/api';

const AddProduct = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [successModal, setSuccessModal] = useState(false);
  const [newColorModal, setNewColorModal] = useState(false);
  const [newOptionModal, setNewOptionModal] = useState(false);

  const [productName, setProductName] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState<string>('');
  const [discount, setDiscount] = useState<string>('');
  const [count, setCount] = useState<string>('');
  const [addTax, setAddTax] = useState(false);
  const [multipleOptions, setMultipleOptions] = useState(true);
  
  const [newColorName, setNewColorName] = useState('Dark blue');
  const [newColorHex, setNewColorHex] = useState('#00599c');
  
  const [tags, setTags] = useState<string[]>(['T-Shirt', 'Men Clothes', 'Summer Collection']);
  const [tagInput, setTagInput] = useState('');
  
  const [sizes, setSizes] = useState<string[]>(['S', 'M', 'L', 'XL']);
  const [sizeInput, setSizeInput] = useState('');
  const [weights, setWeights] = useState<string[]>(['10', '20', '30', '40']);
  const [weightInput, setWeightInput] = useState('');
  
  const [categoryId, setCategoryId] = useState<number>(0);
  const [brandId, setBrandId] = useState<number>(0);
  const [colorId, setColorId] = useState<number>(0);
  
  interface LookupItem {
    id: number;
    categoryName?: string;
    brandName?: string;
    colorName?: string;
    hexCode?: string;
    name?: string;
  }
  
  const [categories, setCategories] = useState<LookupItem[]>([]);
  const [brands, setBrands] = useState<LookupItem[]>([]);
  const [colors, setColors] = useState<LookupItem[]>([]);
  const [images, setImages] = useState<File[]>([]);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    const fetchOptions = async () => {
      try {
        const [catRes, brandRes, colorRes] = await Promise.all([
          api.get('/Category/get-categories'),
          api.get('/Brand/get-brands'),
          api.get('/Color/get-colors')
        ]);
        
        const catData = catRes.data?.data;
        if (Array.isArray(catData)) setCategories(catData);

        const brandData = brandRes.data?.data?.brands;
        if (Array.isArray(brandData)) setBrands(brandData);

        const colorData = colorRes.data?.data;
        if (Array.isArray(colorData)) setColors(colorData);
      } catch (error) {
        console.error("Failed to fetch options", error);
      }
    };
    fetchOptions();
  }, []);

  const handleSave = async () => {
    try {
      setLoading(true);
      const formData = new FormData();
      formData.append('ProductName', productName);
      formData.append('Code', code);
      formData.append('Description', description);
      formData.append('Price', price || '0');
      formData.append('DiscountPrice', discount || '0');
      formData.append('HasDiscount', discount && Number(discount) > 0 ? 'true' : 'false');
      formData.append('Quantity', count || '0');
      formData.append('CategoryId', categoryId.toString());
      formData.append('BrandId', brandId.toString());
      if (colorId !== 0) formData.append('ColorId', colorId.toString());
      formData.append('Size', sizes.join(', ')); 
      formData.append('Weight', weights.join(', '));
      
      images.forEach(img => {
        formData.append('Images', img);
      });

      await api.post('/Product/add-product', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      setSuccessModal(true);
    } catch (error) {
      console.error("Failed to add product", error);
      alert("Failed to add product. Please check the console.");
    } finally {
      setLoading(false);
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);
      setImages(prev => [...prev, ...selectedFiles]);
    }
    // Clear input so same file can be selected again if needed
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeImage = (indexToRemove: number) => {
    setImages(prev => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleCreateColor = async () => {
    try {
      if (!newColorName.trim()) return;
      await api.post('/Color/add-color', { colorName: newColorName });
      const colorRes = await api.get('/Color/get-colors');
      if (Array.isArray(colorRes.data?.data)) setColors(colorRes.data.data);
      setNewColorModal(false);
      setNewColorName('');
      setNewColorHex('#000000');
    } catch (error) {
      console.error("Failed to create color", error);
    }
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  const handleAddSize = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (sizeInput.trim() && !sizes.includes(sizeInput.trim())) {
        setSizes([...sizes, sizeInput.trim()]);
        setSizeInput('');
      }
    }
  };

  const handleAddWeight = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (weightInput.trim() && !weights.includes(weightInput.trim())) {
        setWeights([...weights, weightInput.trim()]);
        setWeightInput('');
      }
    }
  };


return (
    <div className="flex flex-col h-full bg-[#f8f9fa] overflow-auto pb-[40px]">
      <div className="flex items-center justify-between px-[32px] py-[24px] bg-white border-b border-[#e2e8f0] sticky top-0 z-10">
        <div className="flex items-center gap-[12px]">
          <button onClick={() => navigate('/products')} className="text-gray-500 hover:text-gray-700">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-[20px] font-bold text-[#1a1c29]">Products / <span className="text-gray-500">Add new</span></h1>
        </div>
        <div className="flex items-center gap-[12px]">
          <Button onClick={() => navigate('/products')} className="bg-white border border-[#e2e8f0] text-[#1a1c29] hover:bg-gray-50 px-[24px] h-[40px] rounded-[6px] text-[14px] font-medium">
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={loading} className="bg-[#2a64f6] hover:bg-[#2051cf] text-white px-[32px] h-[40px] rounded-[6px] text-[14px] font-medium min-w-[100px]">
            {loading ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </div>

      <div className="flex gap-[24px] p-[32px] max-w-[1200px] mx-auto w-full items-start">
        <div className="flex-1 flex flex-col gap-[24px]">
          <div>
            <h2 className="text-[16px] font-bold text-[#1a1c29] mb-[16px]">Information</h2>
            <div className="bg-white p-[24px] rounded-[8px] border border-[#e2e8f0] flex flex-col gap-[16px]">
              <div className="flex gap-[16px]">
                <Input 
                  placeholder="Product name" 
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  className="flex-1 h-[44px] text-[14px]" 
                />
                <Input 
                  placeholder="Code" 
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-[160px] h-[44px] text-[14px]" 
                />
              </div>

              <div className="border border-[#e2e8f0] rounded-[6px] overflow-hidden">
                <div className="flex items-center gap-[16px] p-[12px] border-b border-[#e2e8f0] bg-gray-50">
                  <span className="text-[13px] font-medium text-gray-700">Normal</span>
                  <div className="w-[1px] h-[16px] bg-gray-300"></div>
                  <div className="flex items-center gap-[12px] text-gray-600">
                    <Bold size={16} className="cursor-pointer" />
                    <Italic size={16} className="cursor-pointer" />
                    <Underline size={16} className="cursor-pointer" />
                    <LinkIcon size={16} className="cursor-pointer" />
                    <div className="w-[1px] h-[16px] bg-gray-300 mx-[4px]"></div>
                    <List size={16} className="cursor-pointer" />
                    <ListOrdered size={16} className="cursor-pointer" />
                    <Type size={16} className="cursor-pointer" />
                  </div>
                </div>
                <textarea 
                  placeholder="Description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-[16px] h-[150px] text-[14px] outline-none resize-none"
                ></textarea>
              </div>
              <div className="flex gap-[16px]">
                <select 
                  value={categoryId}
                  onChange={(e) => setCategoryId(Number(e.target.value))}
                  className="flex-1 h-[44px] border border-[#e2e8f0] rounded-[6px] px-[12px] text-[14px] text-gray-500 outline-none"
                >
                  <option value={0} disabled>Categories</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.categoryName}</option>
                  ))}
                </select>
                <select 
                  value={brandId}
                  onChange={(e) => setBrandId(Number(e.target.value))}
                  className="flex-1 h-[44px] border border-[#e2e8f0] rounded-[6px] px-[12px] text-[14px] text-gray-500 outline-none"
                >
                  <option value={0} disabled>Brands</option>
                  {brands.map(b => (
                    <option key={b.id} value={b.id}>{b.brandName || b.name || `Brand ${b.id}`}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          <div>
            <h2 className="text-[16px] font-bold text-[#1a1c29] mb-[16px]">Price</h2>
            <div className="flex flex-col gap-[16px]">
              <div className="flex gap-[16px]">
                <div className="relative flex-1">
                  <Input type="number" placeholder="Product price" value={price} onChange={e => setPrice(e.target.value)} className="w-full h-[44px] text-[14px]" />
                </div>
                <div className="relative flex-1">
                  <Input type="number" placeholder="Discount" value={discount} onChange={e => setDiscount(e.target.value)} className="w-full h-[44px] text-[14px]" />
                </div>
                <div className="relative flex-1">
                  <Input type="number" placeholder="Count" value={count} onChange={e => setCount(e.target.value)} className="w-full h-[44px] text-[14px]" />
                </div>
              </div>
              <div className="flex items-center gap-[12px]">
                <div 
                  className={`w-[44px] h-[24px] rounded-full p-[2px] cursor-pointer transition-colors ${addTax ? 'bg-[#2a64f6]' : 'bg-[#e2e8f0]'}`}
                  onClick={() => setAddTax(!addTax)}
                >
                  <div className={`bg-white w-[20px] h-[20px] rounded-full shadow-sm transition-transform ${addTax ? 'translate-x-[20px]' : 'translate-x-0'}`}></div>
                </div>
                <span className="text-[14px] text-[#1a1c29] font-medium">Add tax for this product</span>
              </div>
            </div>
          </div>

          <div className="bg-white p-[24px] rounded-[8px] border border-[#e2e8f0] flex items-center justify-between">
            <div>
              <h3 className="text-[15px] font-bold text-[#1a1c29]">Different Options</h3>
              <p className="text-[13px] text-gray-500 mt-[2px]">This product has multiple options</p>
            </div>
            <div 
              className={`w-[44px] h-[24px] rounded-full p-[2px] cursor-pointer transition-colors ${multipleOptions ? 'bg-[#2a64f6]' : 'bg-[#e2e8f0]'}`}
              onClick={() => setMultipleOptions(!multipleOptions)}
            >
              <div className={`bg-white w-[20px] h-[20px] rounded-full shadow-sm transition-transform ${multipleOptions ? 'translate-x-[20px]' : 'translate-x-0'}`}></div>
            </div>
          </div>

          {multipleOptions && (
            <div>
              <h2 className="text-[16px] font-bold text-[#1a1c29] mb-[16px]">Options</h2>
              <div className="flex flex-col gap-[16px]">
                {/* Option 1 */}
                <div className="flex gap-[16px]">
                  <div className="relative flex-1">
                    <span className="absolute -top-[8px] left-[12px] bg-[#f8f9fa] px-[4px] text-[12px] text-gray-500">Option 1</span>
                    <Input value="Size" readOnly className="w-full h-[44px] text-[14px] bg-white text-gray-700" />
                  </div>
                  <div className="relative flex-1">
                    <span className="absolute -top-[8px] left-[12px] bg-[#f8f9fa] px-[4px] text-[12px] text-gray-500">Value (Press Enter to add)</span>
                    <div className="w-full min-h-[44px] border border-[#e2e8f0] rounded-[6px] bg-white flex items-center gap-[8px] px-[12px] py-[8px] flex-wrap focus-within:border-[#2a64f6]">
                      {sizes.map(sz => (
                        <div key={sz} className="flex items-center gap-[4px] bg-[#f1f5f9] px-[8px] py-[4px] rounded-[4px] text-[13px] text-gray-700">
                          {sz} <X size={14} className="text-gray-400 cursor-pointer hover:text-red-500" onClick={() => setSizes(sizes.filter(s => s !== sz))} />
                        </div>
                      ))}
                      <input 
                        className="outline-none text-[13px] flex-1 min-w-[50px]" 
                        placeholder="Add size..."
                        value={sizeInput}
                        onChange={e => setSizeInput(e.target.value)}
                        onKeyDown={handleAddSize}
                      />
                    </div>
                  </div>
                </div>
                {/* Option 2 */}
                <div className="flex gap-[16px]">
                  <div className="relative flex-1">
                    <span className="absolute -top-[8px] left-[12px] bg-[#f8f9fa] px-[4px] text-[12px] text-gray-500">Option 2</span>
                    <Input value="Weight" readOnly className="w-full h-[44px] text-[14px] bg-white text-gray-700" />
                  </div>
                  <div className="relative flex-1">
                    <span className="absolute -top-[8px] left-[12px] bg-[#f8f9fa] px-[4px] text-[12px] text-gray-500">Value (Press Enter to add)</span>
                    <div className="w-full min-h-[44px] border border-[#e2e8f0] rounded-[6px] bg-white flex items-center gap-[8px] px-[12px] py-[8px] flex-wrap focus-within:border-[#2a64f6]">
                      {weights.map(wt => (
                        <div key={wt} className="flex items-center gap-[4px] bg-[#e0e7ff] text-[#2a64f6] px-[8px] py-[4px] rounded-[4px] text-[13px]">
                          {wt} <X size={14} className="cursor-pointer hover:text-red-500" onClick={() => setWeights(weights.filter(w => w !== wt))} />
                        </div>
                      ))}
                      <input 
                        className="outline-none text-[13px] flex-1 min-w-[50px]" 
                        placeholder="Add weight..."
                        value={weightInput}
                        onChange={e => setWeightInput(e.target.value)}
                        onKeyDown={handleAddWeight}
                      />
                    </div>
                  </div>
                </div>
                <div className="flex gap-[16px]">
                  <div className="flex-1"><Input placeholder="Option 2" className="w-full h-[44px] text-[14px] bg-white" /></div>
                  <div className="flex-1"><Input placeholder="Value" className="w-full h-[44px] text-[14px] bg-white" /></div>
                </div>
                <button onClick={() => setNewOptionModal(true)} className="flex items-center gap-[8px] text-[#2a64f6] text-[14px] font-medium w-fit hover:underline">
                  <Plus size={16} /> Add more
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="w-[360px] flex flex-col gap-[24px]">
          <div className="bg-white p-[24px] rounded-[8px] border border-[#e2e8f0]">
            <div className="flex items-center justify-between mb-[16px]">
              <h3 className="text-[15px] font-bold text-[#1a1c29]">Colour:</h3>
              <button onClick={() => setNewColorModal(true)} className="flex items-center gap-[4px] text-[#2a64f6] text-[13px] font-medium hover:underline">
                <Check size={14} /> Create new
              </button>
            </div>
            <div className="flex items-center gap-[12px] flex-wrap">
              {colors.map(color => {
                const isSelected = colorId === color.id;
                const colorValue = color.colorName ? color.colorName.toLowerCase() : 'white';
                let cssColor = color.hexCode || colorValue;
                if (colorValue === 'white' && !color.hexCode) cssColor = '#f8f9fa';
                
                return (
                  <div 
                    key={color.id}
                    onClick={() => setColorId(color.id)}
                    className={`w-[32px] h-[32px] rounded-full cursor-pointer hover:opacity-80 transition-all ${isSelected ? 'border-2 border-white ring-2 ring-[#93c5fd]' : 'border border-gray-200'}`}
                    style={{ backgroundColor: cssColor }}
                    title={color.colorName}
                  ></div> 
                );
              })}
              {colors.length === 0 && <p className="text-[13px] text-gray-500">Loading colors...</p>}
            </div>
          </div>
          {/* Tags */}
          <div className="bg-white p-[24px] rounded-[8px] border border-[#e2e8f0]">
            <h3 className="text-[15px] font-bold text-[#1a1c29] mb-[16px]">Tags</h3>
            <div className="flex gap-[12px] mb-[16px]">
              <Input 
                placeholder="Tags name" 
                value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                className="flex-1 h-[44px] text-[14px]" 
              />
              <button 
                onClick={handleAddTag}
                className="w-[44px] h-[44px] border border-[#e2e8f0] rounded-[6px] flex items-center justify-center text-[#2a64f6] hover:bg-gray-50 flex-shrink-0"
              >
                <Check size={20} />
              </button>
            </div>
            <div className="flex flex-wrap gap-[8px]">
              {tags.map((tag, idx) => (
                <div key={idx} className="flex items-center gap-[6px] bg-[#e0e7ff] text-[#4f46e5] px-[12px] py-[6px] rounded-[6px] text-[13px] font-medium">
                  {tag} <X size={14} className="cursor-pointer hover:text-red-500" onClick={() => handleRemoveTag(tag)} />
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-[15px] font-bold text-[#1a1c29] mb-[16px]">Images</h3>
            
            <input 
              type="file" 
              multiple 
              accept="image/*" 
              className="hidden" 
              ref={fileInputRef}
              onChange={handleImageSelect}
            />

            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border border-dashed border-gray-300 rounded-[8px] p-[32px] flex flex-col items-center justify-center text-center bg-white cursor-pointer hover:bg-gray-50 transition-colors mb-[16px]"
            >
              <div className="w-[48px] h-[48px] bg-gray-100 rounded-full flex items-center justify-center mb-[12px]">
                <Upload size={20} className="text-gray-500" />
              </div>
              <p className="text-[14px] text-[#1a1c29] font-medium"><span className="underline">Click to upload</span> or drag and drop</p>
              <p className="text-[12px] text-gray-500 mt-[4px]">(SVG, JPG, PNG, or gif maximum 900x400)</p>
            </div>

            {images.length > 0 && (
              <div className="bg-white border border-[#e2e8f0] rounded-[8px] overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-[#f8f9fa] border-b border-[#e2e8f0]">
                    <tr>
                      <th className="py-[12px] px-[16px] text-[13px] font-medium text-gray-500">Image</th>
                      <th className="py-[12px] px-[16px] text-[13px] font-medium text-gray-500">File name</th>
                      <th className="py-[12px] px-[16px] text-[13px] font-medium text-gray-500 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {images.map((img, idx) => (
                      <tr key={idx} className="border-b border-[#e2e8f0] last:border-0">
                        <td className="py-[12px] px-[16px]">
                          <img src={URL.createObjectURL(img)} alt="preview" className="w-[40px] h-[40px] object-cover rounded-[6px] border border-[#e2e8f0]" />
                        </td>
                        <td className="py-[12px] px-[16px] text-[13px] font-medium text-[#1a1c29] truncate max-w-[150px]">{img.name}</td>
                        <td className="py-[12px] px-[16px] text-right">
                          <button onClick={() => removeImage(idx)} className="text-gray-400 hover:text-red-500 transition-colors">
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {successModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-[12px] w-[450px] p-[32px] flex flex-col items-center relative">
            <button onClick={() => setSuccessModal(false)} className="absolute right-[16px] top-[16px] text-gray-400 hover:text-gray-600">
              <X size={20} />
            </button>
            <div className="w-[64px] h-[64px] bg-[#e0e7ff] rounded-full flex items-center justify-center text-[#2a64f6] mb-[20px]">
              <Check size={32} />
            </div>
            <h2 className="text-[20px] font-bold text-[#1a1c29] mb-[8px]">Successfully add</h2>
            <p className="text-[14px] text-gray-500 mb-[32px] text-center">Do you want to add new product to your store?</p>
            <div className="flex gap-[16px] w-full justify-center">
              <Button onClick={() => navigate('/products')} className="bg-white border border-[#e2e8f0] text-[#2a64f6] font-medium px-[24px] h-[40px] rounded-[6px]">Go to products</Button>
              <Button onClick={() => { setSuccessModal(false); setProductName(''); setPrice(''); }} className="bg-[#2a64f6] text-white px-[32px] h-[40px] rounded-[6px] flex items-center gap-[8px]">
                <Plus size={16} /> Add new
              </Button>
            </div>
          </div>
        </div>
      )}

      {newColorModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-[12px] w-[400px] p-[24px] relative shadow-lg">
            <button onClick={() => setNewColorModal(false)} className="absolute right-[16px] top-[16px] text-gray-400 hover:text-gray-600">
              <X size={20} />
            </button>
            <h2 className="text-[18px] font-bold text-[#1a1c29] mb-[24px]">New color</h2>
            
            <div className="flex gap-[12px] mb-[24px]">
              <div className="relative flex-[2]">
                <span className="absolute -top-[8px] left-[12px] bg-white px-[4px] text-[12px] text-gray-500">Color name</span>
                <Input 
                  value={newColorName}
                  onChange={e => setNewColorName(e.target.value)}
                  className="w-full h-[44px] text-[14px]" 
                />
              </div>
              <div className="flex-1 flex items-center gap-[8px] border border-[#e2e8f0] rounded-[6px] px-[12px] h-[44px] bg-white relative">
                <div 
                  className="relative w-[20px] h-[20px] rounded-[4px] overflow-hidden flex-shrink-0 cursor-pointer border border-gray-200" 
                  style={{ backgroundColor: newColorHex }}
                >
                  <input 
                    type="color" 
                    value={newColorHex}
                    onChange={e => setNewColorHex(e.target.value)}
                    className="absolute inset-0 opacity-0 cursor-pointer w-[300px] h-[300px] -top-[50px] -left-[50px]" 
                  />
                </div>
                <span className="text-[13px] font-medium text-[#1a1c29] uppercase">{newColorHex}</span>
              </div>
            </div>

            <div className="flex justify-end gap-[12px]">
              <Button onClick={() => setNewColorModal(false)} className="bg-white border border-[#e2e8f0] text-[#1a1c29] px-[24px] h-[40px] rounded-[6px] hover:bg-gray-50">Cancel</Button>
              <Button onClick={handleCreateColor} className="bg-[#2a64f6] text-white px-[32px] h-[40px] rounded-[6px] hover:bg-[#2051cf]">Create</Button>
            </div>
          </div>
        </div>
      )}

      {newOptionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-[12px] w-[400px] p-[24px] relative">
            <button onClick={() => setNewOptionModal(false)} className="absolute right-[16px] top-[16px] text-gray-400 hover:text-gray-600">
              <X size={20} />
            </button>
            <h2 className="text-[18px] font-bold text-[#1a1c29] mb-[24px]">Option 1</h2>
            <div className="flex gap-[12px] mb-[16px]">
              <Input placeholder="Enter value name" className="flex-1 h-[44px]" />
              <button className="w-[44px] h-[44px] border border-[#2a64f6] rounded-[6px] flex items-center justify-center text-[#2a64f6]">
                <Check size={20} />
              </button>
            </div>
            <div className="flex gap-[8px] mb-[32px] flex-wrap">
               {['S', 'M', 'L', 'XL'].map(sz => (
                  <div key={sz} className="flex items-center gap-[4px] bg-[#f1f5f9] px-[8px] py-[4px] rounded-[4px] text-[13px] text-gray-700">
                    {sz} <X size={14} className="text-gray-400 cursor-pointer" />
                  </div>
                ))}
            </div>
            <div className="flex justify-end gap-[12px]">
              <Button onClick={() => setNewOptionModal(false)} className="bg-white border border-[#e2e8f0] text-[#2a64f6] px-[24px] h-[40px] rounded-[6px]">Cancel</Button>
              <Button onClick={() => setNewOptionModal(false)} className="bg-[#2a64f6] text-white px-[32px] h-[40px] rounded-[6px]">Save</Button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AddProduct;
