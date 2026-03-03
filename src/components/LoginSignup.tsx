import { useState } from 'react';
import { X, Mail, Lock, User, Chrome, Eye, EyeOff } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { toast } from 'sonner@2.0.3';
import { safeStorage } from '../utils/safeStorage';

interface LoginSignupProps {
  onClose: () => void;
  onLogin: (user: any) => void;
}

type Step = 'choice' | 'google-email' | 'email-auth';

export default function LoginSignup({ onClose, onLogin }: LoginSignupProps) {
  const [step, setStep] = useState<Step>('choice');
  const [isLogin, setIsLogin] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Email credentials
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Handle Continue with Google
  const handleGoogleClick = () => {
    setStep('google-email');
  };

  // Handle Continue with Email
  const handleEmailClick = () => {
    setStep('email-auth');
    setIsLogin(true);
  };

  // Handle Google Email Submission (auto login/signup)
  const handleGoogleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email) {
      toast.error('Please enter your email');
      return;
    }

    if (!email.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }

    setIsProcessing(true);
    
    // Simulate Google authentication
    await new Promise(resolve => setTimeout(resolve, 1000));

    const googleId = 'google_' + email.replace(/[^a-zA-Z0-9]/g, '_');
    const name = email.split('@')[0].charAt(0).toUpperCase() + email.split('@')[0].slice(1);
    
    // Check if user exists
    const existingUsers = JSON.parse(safeStorage.getItem('google_users') || '{}');
    const existingUser = existingUsers[googleId];
    
    if (existingUser) {
      // Returning user - login
      setIsProcessing(false);
      toast.success('Logged in successfully!');
      onLogin(existingUser);
    } else {
      // New user - create account and login
      const newUser = {
        id: googleId,
        googleId: googleId,
        name: name,
        email: email,
        photo: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=be9d80&color=fff`,
        verified: true,
        authProvider: 'google',
        age: 0,
        gender: '',
        city: '',
        interests: []
      };

      existingUsers[googleId] = newUser;
      safeStorage.setItem('google_users', JSON.stringify(existingUsers));

      setIsProcessing(false);
      toast.success('Account created successfully!');
      onLogin(newUser);
    }
  };

  // Handle Email Authentication (Login or Sign Up)
  const handleEmailAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast.error('Please fill in all fields');
      return;
    }

    if (!email.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }

    if (isLogin) {
      // LOGIN FLOW
      setIsProcessing(true);
      await new Promise(resolve => setTimeout(resolve, 800));

      const emailId = 'email_' + email.replace(/[^a-zA-Z0-9]/g, '_');
      const emailUsers = JSON.parse(safeStorage.getItem('email_users') || '{}');
      const user = emailUsers[emailId];

      if (!user) {
        setIsProcessing(false);
        toast.error('No account found with this email. Please sign up first.');
        return;
      }

      if (user.password !== password) {
        setIsProcessing(false);
        toast.error('Incorrect password');
        return;
      }

      setIsProcessing(false);
      toast.success('Logged in successfully!');
      onLogin(user);
    } else {
      // SIGN UP FLOW
      if (!confirmPassword) {
        toast.error('Please confirm your password');
        return;
      }

      if (password.length < 8) {
        toast.error('Password must be at least 8 characters');
        return;
      }

      if (password !== confirmPassword) {
        toast.error('Passwords do not match');
        return;
      }

      setIsProcessing(true);
      await new Promise(resolve => setTimeout(resolve, 800));

      const emailId = 'email_' + email.replace(/[^a-zA-Z0-9]/g, '_');
      const emailUsers = JSON.parse(safeStorage.getItem('email_users') || '{}');

      if (emailUsers[emailId]) {
        setIsProcessing(false);
        toast.error('An account with this email already exists. Please login.');
        return;
      }

      const name = email.split('@')[0].charAt(0).toUpperCase() + email.split('@')[0].slice(1);
      const newUser = {
        id: emailId,
        name: name,
        email: email,
        password: password,
        photo: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=be9d80&color=fff`,
        verified: true,
        authProvider: 'email',
        age: 0,
        gender: '',
        city: '',
        interests: []
      };

      emailUsers[emailId] = newUser;
      safeStorage.setItem('email_users', JSON.stringify(emailUsers));

      setIsProcessing(false);
      toast.success('Account created successfully!');
      onLogin(newUser);
    }
  };

  const getTitle = () => {
    if (step === 'choice') return 'Welcome to Caffélino!';
    if (step === 'google-email') return 'Continue with Google';
    if (step === 'email-auth') return isLogin ? 'Login with Email' : 'Sign Up with Email';
    return 'Welcome';
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div 
        className="rounded-2xl max-w-md w-full max-h-[90vh] overflow-hidden shadow-2xl"
        style={{
          background: 'linear-gradient(180deg, #d4b5a0 0%, #be9d80 50%, #a8866c 100%)'
        }}
      >
        {/* Header */}
        <div className="bg-gray-100 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">☕</span>
            <h2 className="text-lg">{getTitle()}</h2>
          </div>
          <button 
            onClick={onClose} 
            className="p-1 hover:bg-gray-200 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {/* Step 1: Choose Authentication Method */}
          {step === 'choice' && (
            <div className="space-y-4">
              <div className="text-center mb-2">
                <p className="text-sm text-gray-800">
                  Choose how you'd like to continue
                </p>
              </div>

              {/* Continue with Google */}
              <button
                onClick={handleGoogleClick}
                className="w-full bg-white hover:bg-gray-50 py-3.5 px-4 rounded-lg flex items-center justify-center gap-3 transition-colors shadow-sm"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                <span className="text-sm">Continue with Google</span>
              </button>

              {/* Divider */}
              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-gray-800/20"></div>
                <span className="text-xs text-gray-800">OR</span>
                <div className="flex-1 h-px bg-gray-800/20"></div>
              </div>

              {/* Continue with Email */}
              <button
                onClick={handleEmailClick}
                className="w-full bg-white hover:bg-gray-50 py-3.5 px-4 rounded-lg flex items-center justify-center gap-3 transition-colors shadow-sm"
              >
                <svg className="w-5 h-5 text-neutral-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <span className="text-sm">Continue with Email</span>
              </button>

              {/* Terms & Privacy */}
              <p className="text-xs text-center text-gray-800 mt-4">
                By continuing, you agree to our Terms of Service and Privacy Policy
              </p>
            </div>
          )}

          {/* Step 2: Google Email Input */}
          {step === 'google-email' && (
            <div className="space-y-6 bg-white p-6 rounded-lg">
              <div className="text-center mb-4">
                <p className="text-sm text-neutral-600">
                  Enter your Google email to continue
                </p>
              </div>

              <form onSubmit={handleGoogleEmailSubmit} className="space-y-6">
                <div>
                  <Label htmlFor="google-email" className="text-neutral-950 mb-2 block">
                    Email
                  </Label>
                  <Input 
                    id="google-email"
                    type="email"
                    placeholder="Enter your Google email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="bg-slate-100 border-0 h-[44px] rounded-[8px]"
                    required
                    autoFocus
                  />
                </div>

                <Button 
                  type="submit" 
                  className="w-full h-[44px] bg-[#030213] hover:bg-[#030213]/90"
                  disabled={isProcessing}
                >
                  {isProcessing ? 'Authenticating...' : 'Continue'}
                </Button>

                <button
                  type="button"
                  onClick={() => {
                    setStep('choice');
                    setEmail('');
                  }}
                  className="w-full text-sm text-neutral-600 hover:text-neutral-950 transition-colors"
                >
                  ← Back to options
                </button>
              </form>
            </div>
          )}

          {/* Step 3: Email Authentication (Login or Sign Up) */}
          {step === 'email-auth' && (
            <div className="space-y-6 bg-white p-6 rounded-lg">
              {/* Login / Sign Up Tabs */}
              <div className="grid grid-cols-2 gap-2 bg-gray-100 p-1 rounded-lg">
                <button
                  onClick={() => {
                    setIsLogin(true);
                    setPassword('');
                    setConfirmPassword('');
                  }}
                  className={`py-2.5 px-4 rounded-md transition-all ${
                    isLogin 
                      ? 'bg-white shadow-sm' 
                      : 'bg-transparent hover:bg-white/50'
                  }`}
                >
                  <span className="text-sm">Login</span>
                </button>
                <button
                  onClick={() => {
                    setIsLogin(false);
                    setPassword('');
                    setConfirmPassword('');
                  }}
                  className={`py-2.5 px-4 rounded-md transition-all ${
                    !isLogin 
                      ? 'bg-white shadow-sm' 
                      : 'bg-transparent hover:bg-white/50'
                  }`}
                >
                  <span className="text-sm">Sign Up</span>
                </button>
              </div>

              <form onSubmit={handleEmailAuthSubmit} className="space-y-6">
                {/* Email */}
                <div>
                  <Label htmlFor="email" className="text-neutral-950 mb-2 block">
                    Email
                  </Label>
                  <Input 
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="bg-slate-100 border-0 h-[44px] rounded-[8px]"
                    required
                  />
                </div>

                {/* Password */}
                <div>
                  <Label htmlFor="password" className="text-neutral-950 mb-2 block">
                    Password
                  </Label>
                  <div className="relative">
                    <Input 
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder={isLogin ? "Enter your password" : "Create a password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="bg-slate-100 border-0 h-[44px] rounded-[8px] pr-10"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  {!isLogin && (
                    <p className="text-xs text-neutral-500 mt-2">
                      Minimum 8 characters
                    </p>
                  )}
                </div>

                {/* Confirm Password - Only for Sign Up */}
                {!isLogin && (
                  <div>
                    <Label htmlFor="confirm-password" className="text-neutral-950 mb-2 block">
                      Confirm Password
                    </Label>
                    <div className="relative">
                      <Input 
                        id="confirm-password"
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="Confirm your password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="bg-slate-100 border-0 h-[44px] rounded-[8px] pr-10"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                      >
                        {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                    {confirmPassword && password !== confirmPassword && (
                      <p className="text-xs text-red-600 mt-2">
                        Passwords do not match
                      </p>
                    )}
                  </div>
                )}

                <Button 
                  type="submit" 
                  className="w-full h-[44px] bg-[#030213] hover:bg-[#030213]/90"
                  disabled={isProcessing}
                >
                  {isProcessing 
                    ? (isLogin ? 'Logging in...' : 'Creating Account...') 
                    : (isLogin ? 'Login' : 'Sign Up')
                  }
                </Button>

                <button
                  type="button"
                  onClick={() => {
                    setStep('choice');
                    setEmail('');
                    setPassword('');
                    setConfirmPassword('');
                  }}
                  className="w-full text-sm text-neutral-600 hover:text-neutral-950 transition-colors"
                >
                  ← Back to options
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}