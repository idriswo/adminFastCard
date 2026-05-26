import { Eye } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { api } from "../lib/api";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    if (!email || !password) return;
    
    try {
      setLoading(true);
      setError("");
      
      const response = await api.post("/Account/login", {
        userName: email,
        password,
      });

      console.log("Login Response Data:", response.data);

      let token = null;
      if (typeof response.data === 'string') {
        token = response.data;
      } else if (response.data?.data) {
        token = response.data.data; 
      } else if (response.data?.token) {
        token = response.data.token;
      } else if (response.data?.accessToken) {
        token = response.data.accessToken;
      } else if (response.data?.jwt) {
        token = response.data.jwt;
      }
      
      if (token) {
        login(token);
        navigate("/"); 
      } else {
        setError("Token not received from server");
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Login failed. Please check credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full h-screen flex">
      <div className="w-1/2 h-full bg-[#1f2737] flex flex-col items-center justify-center">
        <div className="flex flex-col items-start w-[360px]">
          <h2 className="text-white text-[24px] mb-[20px]">Welcome to admin panel</h2>
          <div className="flex items-center gap-[15px]">
            <div className="relative">
              <svg width="60" height="60" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M5 10H12L19.5 40H48L53 15H17" stroke="#fbbd0a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="21" cy="48" r="4" stroke="#fbbd0a" strokeWidth="3"/>
                <circle cx="45" cy="48" r="4" stroke="#fbbd0a" strokeWidth="3"/>
                <path d="M19 23H40" stroke="#0052ff" strokeWidth="6" strokeLinecap="round"/>
                <path d="M23 31H35" stroke="#0052ff" strokeWidth="6" strokeLinecap="round"/>
              </svg>
            </div>
            <span className="text-white text-[42px] font-extrabold tracking-wide" style={{ textShadow: "2px 2px 0px rgba(0,0,0,0.5)" }}>fastcart</span>
          </div>
        </div>
      </div>

      <div className="w-1/2 h-full bg-white flex items-center justify-center">
        <div className="w-[420px] flex flex-col">
          <h2 className="text-[#1a1c29] text-[26px] font-bold mb-[35px]">Log in</h2>
          
          <div className="flex flex-col gap-[20px]">
            <Input 
              type="text" 
              placeholder="Username or Email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-[50px] px-[16px] text-[16px] rounded-[6px] border-[#e2e8f0] focus-visible:ring-0 focus-visible:border-[#2a64f6]" 
            />
            
            <div className="relative">
              <Input 
                type="password" 
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-[50px] px-[16px] text-[16px] rounded-[6px] border-[#e2e8f0] pr-[44px] focus-visible:ring-0 focus-visible:border-[#2a64f6]" 
              />
              <Eye className="absolute right-[16px] top-[15px] w-[20px] h-[20px] text-[#94a3b8] cursor-pointer" />
            </div>

            <div className="flex justify-center mt-[5px]">
              <a href="#" className="text-[#2a64f6] text-[15px] font-medium hover:underline">Forgot password?</a>
            </div>

            {error && <p className="text-red-500 text-[14px] text-center">{error}</p>}

            <Button 
              onClick={handleLogin} 
              disabled={loading}
              className="w-full h-[50px] bg-[#2a64f6] hover:bg-[#2051cf] text-white text-[16px] font-medium rounded-[6px] mt-[15px]"
            >
              {loading ? "Logging in..." : "Log in"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
