import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import { Button } from '../components/ui/button';
import { User, Mail, Phone, Calendar, Lock, Upload, Save, AlertCircle } from 'lucide-react';

const Account = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    dob: ''
  });
  
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user?.id) return;
      try {
        setLoading(true);
        const res = await api.get('/UserProfile/get-user-profile-by-id', {
          params: { id: user.id }
        });
        
        const data = res.data?.data;
        if (data) {
          setFormData({
            firstName: data.firstName || '',
            lastName: data.lastName || '',
            email: data.email || '',
            phoneNumber: data.phoneNumber || '',
            dob: data.dob ? data.dob.split('T')[0] : ''
          });
          if (data.imagePath) {
            setImagePreview(data.imagePath);
          }
        }
      } catch (error: any) {
        if (error.response?.status === 404) {
          setFormData({
            firstName: user.userName || '',
            lastName: '',
            email: user.email || '',
            phoneNumber: '',
            dob: ''
          });
        } else {
          console.error("Failed to fetch user profile", error);
        }
      } finally {
        setLoading(false);
      }
    };
    
    fetchProfile();
  }, [user]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSaveProfile = async () => {
    if (!user?.id) return;
    try {
      setSaving(true);
      
      const payload = new FormData();
      payload.append('userId', user.id.toString());
      if (formData.firstName) payload.append('FirstName', formData.firstName);
      if (formData.lastName) payload.append('LastName', formData.lastName);
      if (formData.email) payload.append('Email', formData.email);
      if (formData.phoneNumber) payload.append('PhoneNumber', formData.phoneNumber);
      if (formData.dob) payload.append('Dob', formData.dob);
      if (imageFile) {
        payload.append('Image', imageFile);
      }

      await api.put('/UserProfile/update-user-profile', payload, {
        headers: {
          'Content-Type': 'multipart/form-data',
        }
      });
      
      alert("Profile updated successfully!");
    } catch (error) {
      console.error("Failed to update profile", error);
      alert("Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = () => {
    alert("Backend API for changing password is not yet available in Swagger! Please ask the backend developer to add an endpoint for changing passwords.");
  };

  if (loading) {
    return <div className="flex h-full w-full items-center justify-center p-10"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div></div>;
  }

  return (
    <div className="flex flex-col gap-[24px] max-w-[800px] mx-auto w-full">
      <h1 className="text-[28px] font-bold text-[#1a1c29]">Account Settings</h1>
      
      <div className="bg-white rounded-[8px] border border-gray-200 overflow-hidden">
        <div className="p-[24px] border-b border-gray-100 flex items-center gap-[24px]">
          <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
            <div className="w-[100px] h-[100px] rounded-full bg-gray-100 overflow-hidden border-4 border-white shadow-sm">
              {imagePreview ? (
                <img src={imagePreview} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-[#10b981] text-white text-[32px] font-bold uppercase">
                  {user?.userName ? user.userName.charAt(0) : 'U'}
                </div>
              )}
            </div>
            <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <Upload size={24} className="text-white" />
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              onChange={handleImageSelect}
            />
          </div>
          <div>
            <h2 className="text-[20px] font-bold text-[#1a1c29]">{user?.userName || 'User'}</h2>
            <p className="text-[14px] text-gray-500">{user?.email}</p>
            <p className="text-[12px] mt-1 bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full inline-block font-medium uppercase tracking-wide">
              {user?.role || 'Admin'}
            </p>
          </div>
        </div>

        <div className="p-[24px]">
          <h3 className="text-[16px] font-bold text-[#1a1c29] mb-[20px]">Personal Information</h3>
          
          <div className="grid grid-cols-2 gap-[20px] mb-[24px]">
            <div className="flex flex-col gap-[8px]">
              <label className="text-[14px] font-medium text-gray-700">First Name</label>
              <div className="relative">
                <User size={18} className="absolute left-[12px] top-[11px] text-gray-400" />
                <input 
                  type="text" 
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  placeholder="First Name"
                  className="h-[40px] w-full pl-[38px] pr-[16px] border border-[#e2e8f0] rounded-[6px] text-[14px] outline-none focus:border-[#2a64f6]"
                />
              </div>
            </div>
            <div className="flex flex-col gap-[8px]">
              <label className="text-[14px] font-medium text-gray-700">Last Name</label>
              <div className="relative">
                <User size={18} className="absolute left-[12px] top-[11px] text-gray-400" />
                <input 
                  type="text" 
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  placeholder="Last Name"
                  className="h-[40px] w-full pl-[38px] pr-[16px] border border-[#e2e8f0] rounded-[6px] text-[14px] outline-none focus:border-[#2a64f6]"
                />
              </div>
            </div>
            <div className="flex flex-col gap-[8px]">
              <label className="text-[14px] font-medium text-gray-700">Email Address</label>
              <div className="relative">
                <Mail size={18} className="absolute left-[12px] top-[11px] text-gray-400" />
                <input 
                  type="email" 
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Email"
                  className="h-[40px] w-full pl-[38px] pr-[16px] border border-[#e2e8f0] rounded-[6px] text-[14px] outline-none focus:border-[#2a64f6]"
                />
              </div>
            </div>
            <div className="flex flex-col gap-[8px]">
              <label className="text-[14px] font-medium text-gray-700">Phone Number</label>
              <div className="relative">
                <Phone size={18} className="absolute left-[12px] top-[11px] text-gray-400" />
                <input 
                  type="text" 
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleInputChange}
                  placeholder="+992..."
                  className="h-[40px] w-full pl-[38px] pr-[16px] border border-[#e2e8f0] rounded-[6px] text-[14px] outline-none focus:border-[#2a64f6]"
                />
              </div>
            </div>
            <div className="flex flex-col gap-[8px]">
              <label className="text-[14px] font-medium text-gray-700">Date of Birth</label>
              <div className="relative">
                <Calendar size={18} className="absolute left-[12px] top-[11px] text-gray-400" />
                <input 
                  type="date" 
                  name="dob"
                  value={formData.dob}
                  onChange={handleInputChange}
                  className="h-[40px] w-full pl-[38px] pr-[16px] border border-[#e2e8f0] rounded-[6px] text-[14px] outline-none focus:border-[#2a64f6]"
                />
              </div>
            </div>
          </div>
          
          <div className="flex justify-end">
            <Button 
              onClick={handleSaveProfile}
              disabled={saving}
              className="bg-[#2a64f6] hover:bg-[#2051cf] text-white h-[40px] px-[24px] rounded-[6px] flex items-center gap-[8px] text-[14px] font-medium"
            >
              <Save size={18} />
              {saving ? 'Saving...' : 'Save Profile'}
            </Button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[8px] border border-gray-200 p-[24px]">
        <h3 className="text-[16px] font-bold text-[#1a1c29] mb-[8px]">Security</h3>
        <p className="text-[14px] text-gray-500 mb-[20px]">Change your account password.</p>
        
        <div className="bg-red-50 border border-red-100 rounded-[6px] p-[16px] mb-[20px] flex items-start gap-[12px]">
          <AlertCircle size={20} className="text-red-500 flex-shrink-0 mt-[2px]" />
          <div>
            <h4 className="text-[14px] font-bold text-red-800">Password Change Unavailable</h4>
            <p className="text-[13px] text-red-600 mt-[4px]">
              The backend API for changing passwords does not exist yet. Please ask the backend developer to add an endpoint.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-[20px] opacity-60 pointer-events-none">
          <div className="flex flex-col gap-[8px]">
            <label className="text-[14px] font-medium text-gray-700">New Password</label>
            <div className="relative">
              <Lock size={18} className="absolute left-[12px] top-[11px] text-gray-400" />
              <input 
                type="password" 
                placeholder="••••••••"
                className="h-[40px] w-full pl-[38px] pr-[16px] border border-[#e2e8f0] rounded-[6px] text-[14px] outline-none bg-gray-50"
              />
            </div>
          </div>
          <div className="flex flex-col gap-[8px]">
            <label className="text-[14px] font-medium text-gray-700">Confirm Password</label>
            <div className="relative">
              <Lock size={18} className="absolute left-[12px] top-[11px] text-gray-400" />
              <input 
                type="password" 
                placeholder="••••••••"
                className="h-[40px] w-full pl-[38px] pr-[16px] border border-[#e2e8f0] rounded-[6px] text-[14px] outline-none bg-gray-50"
              />
            </div>
          </div>
        </div>
        
        <div className="flex justify-end mt-[20px]">
          <Button 
            onClick={handleChangePassword}
            className="bg-[#222834] hover:bg-[#1a1c29] text-white h-[40px] px-[24px] rounded-[6px] text-[14px] font-medium"
          >
            Update Password
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Account;
