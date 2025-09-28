import React, { useState } from 'react';
import { Eye, EyeOff, User, Mail, Lock, Shield, BookOpen } from 'lucide-react';
import { useNavigate } from "react-router-dom";

const AuthSystem = () => {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student'
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!isLogin && !formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Valid email required';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be 6+ characters';
    }

    if (!isLogin && formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords must match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const endpoint = isLogin ? "login" : "register";
      const response = await fetch(`http://localhost:5000/api/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        alert(`❌ ${data.error}`);
      } else {
        alert(`✅ ${data.message}`);
        console.log("User Data:", data);

        // ✅ Redirect after success
        navigate("/dashboard");
      }
    } catch (error) {
      alert("⚠️ Server error, try again!");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setFormData({
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: 'student'
    });
    setErrors({});
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  return (
    <>
      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          33% { transform: translateY(-10px) rotate(1deg); }
          66% { transform: translateY(5px) rotate(-1deg); }
        }
        
        @keyframes slide-up {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes pulse-glow {
          0%, 100% {
            box-shadow: 0 0 20px rgba(59, 130, 246, 0.3);
          }
          50% {
            box-shadow: 0 0 40px rgba(59, 130, 246, 0.6), 0 0 60px rgba(147, 51, 234, 0.4);
          }
        }
        
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
        
        .animate-slide-up {
          animation: slide-up 0.6s ease-out;
        }
        
        .animate-pulse-glow {
          animation: pulse-glow 3s ease-in-out infinite;
        }
        
        .animate-spin-slow {
          animation: spin-slow 8s linear infinite;
        }
        
        .bg-ai-pattern {
          background-image: 
            radial-gradient(circle at 25% 25%, rgba(59, 130, 246, 0.1) 0%, transparent 50%),
            radial-gradient(circle at 75% 75%, rgba(147, 51, 234, 0.1) 0%, transparent 50%),
            radial-gradient(circle at 50% 50%, rgba(6, 182, 212, 0.05) 0%, transparent 50%);
        }
        
        .input-focus {
          transition: all 0.3s ease;
        }
        
        .input-focus:focus {
          outline: none;
          border-color: rgba(59, 130, 246, 0.6);
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
          background-color: rgba(51, 65, 85, 0.8);
        }
        
        .btn-primary {
          background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
          border: none;
          border-radius: 12px;
          color: white;
          font-weight: 600;
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
        }
        
        .btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 25px rgba(59, 130, 246, 0.3);
        }
        
        .shimmer-effect {
          background-size: 200% 100%;
          background-image: linear-gradient(
            135deg,
            #3b82f6 0%,
            #8b5cf6 25%,
            #06b6d4 50%,
            #8b5cf6 75%,
            #3b82f6 100%
          );
          animation: shimmer 3s ease-in-out infinite;
        }
        
        .shimmer-effect:hover {
          animation-duration: 1s;
        }
      `}</style>
      
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-700 flex items-center justify-center relative overflow-hidden">
        
        {/* Animated Background */}
        <div className="absolute inset-0 bg-ai-pattern animate-float opacity-50"></div>
        
        {/* Main Container */}
        <div className="relative z-10 w-full max-w-md mx-4 bg-slate-900/80 backdrop-blur-xl rounded-3xl p-8 border border-slate-600/30 shadow-2xl animate-slide-up">
          
          {/* Header Section */}
          <div className="text-center mb-8">
            {/* AI Logo */}
            <div className="relative w-20 h-20 mx-auto mb-6 rounded-2xl flex items-center justify-center animate-pulse-glow">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                <Shield className="h-10 w-10 text-white" />
              </div>
            </div>
            
            {/* Title */}
            <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-100 to-slate-300 bg-clip-text text-transparent mb-2">
              Research Paper AI Detector
            </h1>
            <p className="text-slate-400 text-sm">Advanced detection of AI-generated academic content</p>
          </div>

          {/* Form Section */}
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-semibold text-slate-100 mb-2">
                {isLogin ? 'Welcome Back' : 'Join Research Community'}
              </h2>
              <p className="text-slate-400 text-sm">
                {isLogin ? 'Access your research integrity tools' : 'Start detecting AI-generated papers'}
              </p>
            </div>

            {/* Name Field (Registration only) */}
            {!isLogin && (
              <div className="space-y-2">
                <label className="flex items-center text-slate-200 text-sm font-medium">
                  <User className="w-4 h-4 mr-2" />
                  Full Name
                </label>
                <input 
                  type="text" 
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter your full name"
                  className="w-full px-4 py-3 bg-slate-800/60 border border-slate-600/40 rounded-xl text-slate-100 placeholder-slate-500 input-focus"
                />
                {errors.name && <div className="text-red-400 text-xs">{errors.name}</div>}
              </div>
            )}

            {/* Email Field */}
            <div className="space-y-2">
              <label className="flex items-center text-slate-200 text-sm font-medium">
                <Mail className="w-4 h-4 mr-2" />
                Email Address
              </label>
              <input 
                type="email" 
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="researcher@university.edu"
                className="w-full px-4 py-3 bg-slate-800/60 border border-slate-600/40 rounded-xl text-slate-100 placeholder-slate-500 input-focus"
              />
              {errors.email && <div className="text-red-400 text-xs">{errors.email}</div>}
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <label className="flex items-center text-slate-200 text-sm font-medium">
                <Lock className="w-4 h-4 mr-2" />
                Password
              </label>
              <div className="relative">
                <input 
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Enter secure password"
                  className="w-full px-4 py-3 pr-12 bg-slate-800/60 border border-slate-600/40 rounded-xl text-slate-100 placeholder-slate-500 input-focus"
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && <div className="text-red-400 text-xs">{errors.password}</div>}
            </div>

            {/* Confirm Password (Registration only) */}
            {!isLogin && (
              <div className="space-y-2">
                <label className="flex items-center text-slate-200 text-sm font-medium">
                  <Lock className="w-4 h-4 mr-2" />
                  Confirm Password
                </label>
                <div className="relative">
                  <input 
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    placeholder="Confirm your password"
                    className="w-full px-4 py-3 pr-12 bg-slate-800/60 border border-slate-600/40 rounded-xl text-slate-100 placeholder-slate-500 input-focus"
                  />
                  <button 
                    type="button" 
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {errors.confirmPassword && <div className="text-red-400 text-xs">{errors.confirmPassword}</div>}
              </div>
            )}

            {/* Role Selection (Registration only) */}
            {!isLogin && (
              <div className="space-y-2">
                <label className="flex items-center text-slate-200 text-sm font-medium">
                  <BookOpen className="w-4 h-4 mr-2" />
                  Academic Role
                </label>
                <select 
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-slate-800/60 border border-slate-600/40 rounded-xl text-slate-100 input-focus"
                >
                  <option value="student">Graduate Student</option>
                  <option value="researcher">Research Scholar</option>
                  <option value="professor">Professor</option>
                  <option value="reviewer">Peer Reviewer</option>
                  <option value="admin">Institution Admin</option>
                </select>
              </div>
            )}

            {/* Submit Button */}
            <button 
              onClick={handleSubmit} 
              disabled={isLoading}
              className="w-full py-3 btn-primary shimmer-effect disabled:opacity-50 disabled:transform-none"
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <div className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
                  Processing...
                </div>
              ) : (
                isLogin ? '🚀 Sign In' : '🎯 Create Account'
              )}
            </button>
          </div>

          {/* Toggle Section */}
          <div className="text-center mt-6 space-y-2">
            <p className="text-slate-400 text-sm">
              {isLogin ? 'New to research integrity? ' : 'Already a researcher? '}
              <button 
                onClick={toggleMode}
                className="text-blue-400 hover:text-blue-300 font-medium underline transition-colors"
              >
                {isLogin ? 'Create Account' : 'Sign In'}
              </button>
            </p>
          </div>

          {/* Educational Notice */}
          <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl text-center">
            <div className="flex items-center justify-center mb-2">
              <Shield className="w-5 h-5 text-blue-400 mr-2" />
              <h4 className="text-blue-400 text-sm font-semibold">Academic Research Tool</h4>
            </div>
            <p className="text-slate-300 text-xs leading-relaxed">
              Empowering academic integrity through AI-powered detection and analysis
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default AuthSystem;