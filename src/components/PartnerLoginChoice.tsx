import { useState } from 'react';
import { ArrowLeft, Coffee, Building2, Mail, Lock, LogIn } from 'lucide-react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { toast } from 'sonner@2.0.3';
import { safeStorage } from '../utils/safeStorage';
import svgPaths from "../imports/svg-fpideojqow";

interface PartnerLoginChoiceProps {
  onNavigate: (page: string) => void;
}

export default function PartnerLoginChoice({ onNavigate }: PartnerLoginChoiceProps) {
  const [showLoginForm, setShowLoginForm] = useState(false);
  const [loginData, setLoginData] = useState({
    managerEmail: '',
    password: '',
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!loginData.managerEmail || !loginData.password) {
      toast.error('Please fill in all fields');
      return;
    }

    // Validate credentials from localStorage
    const storedCredentials = safeStorage.getItem('cafeOwnerCredentials');
    
    if (!storedCredentials) {
      toast.error('No café account found. Please register first.');
      return;
    }

    try {
      const credentials = JSON.parse(storedCredentials);
      
      // Validate email and password
      if (credentials.email !== loginData.managerEmail) {
        toast.error('Invalid email address. Please check your credentials.');
        return;
      }

      if (credentials.password !== loginData.password) {
        toast.error('Incorrect password. Please try again.');
        return;
      }

      // Success! Credentials match
      toast.success(`Welcome back to ${credentials.cafeName}!`);
      
      // Navigate to cafe owner dashboard after 1 second with cafe data
      setTimeout(() => {
        onNavigate('cafe-owner-dashboard', {
          cafeName: credentials.cafeName,
          email: loginData.managerEmail,
          isCafeOwner: true
        });
      }, 1000);
    } catch (error) {
      toast.error('Error validating credentials. Please try again.');
    }
  };

  if (showLoginForm) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#8b5943] via-[#d9bf9d] to-[#8b5943] flex items-center justify-center p-4">
        <Card className="w-full max-w-md p-8">
          {/* Back Button */}
          <button
            onClick={() => setShowLoginForm(false)}
            className="flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-6 transition-colors"
          >
            <ArrowLeft className="size-4" />
            <span className="text-[14px]">Back</span>
          </button>

          {/* Header */}
          <div className="text-center mb-8">
            <div className="bg-gradient-to-br from-amber-400 to-orange-500 size-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Coffee className="size-8 text-white" />
            </div>
            <h1 className="text-[28px] leading-[36px] text-neutral-950 mb-2">Welcome Back</h1>
            <p className="text-[14px] text-slate-600">Sign in to your café dashboard</p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <Label htmlFor="managerEmail" className="text-neutral-950 mb-2 block">
                <Mail className="inline size-4 mr-2" />
                Manager Email ID
              </Label>
              <Input
                id="managerEmail"
                type="email"
                value={loginData.managerEmail}
                onChange={(e) => setLoginData({ ...loginData, managerEmail: e.target.value })}
                placeholder="manager@cafe.com"
                className="bg-slate-50 border-slate-200 h-[44px] text-neutral-950"
                required
              />
            </div>

            <div>
              <Label htmlFor="password" className="text-neutral-950 mb-2 block">
                <Lock className="inline size-4 mr-2" />
                Password
              </Label>
              <Input
                id="password"
                type="password"
                value={loginData.password}
                onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                placeholder="Enter your password"
                className="bg-slate-50 border-slate-200 h-[44px] text-neutral-950"
                required
              />
            </div>

            {/* Forgot Password Link */}
            <div className="text-right">
              <button
                type="button"
                onClick={() => toast.info('Password reset feature coming soon!')}
                className="text-[14px] text-indigo-600 hover:text-indigo-700 transition-colors"
              >
                Forgot Password?
              </button>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full h-[44px] bg-[#030213] hover:bg-[#030213]/90"
            >
              <LogIn className="size-4 mr-2" />
              Sign In
            </Button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200"></div>
            </div>
            <div className="relative flex justify-center text-[12px]">
              <span className="bg-white px-2 text-slate-500">Don't have an account?</span>
            </div>
          </div>

          {/* Register Link */}
          <Button
            variant="outline"
            onClick={() => onNavigate('partner-registration')}
            className="w-full h-[44px]"
          >
            Register Your Café
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div 
      className="relative min-h-screen flex items-center justify-center p-4 md:p-8"
      style={{ 
        backgroundImage: "linear-gradient(148.305deg, rgb(139, 89, 67) 8.4573%, rgb(217, 191, 157) 50%, rgb(139, 89, 67) 95.478%), linear-gradient(90deg, rgb(248, 250, 252) 0%, rgb(248, 250, 252) 100%)" 
      }}
    >
      {/* Back Button */}
      <button
        onClick={() => onNavigate('landing')}
        className="absolute top-8 left-8 md:top-12 md:left-12 flex items-center gap-2 bg-black text-white px-4 py-2 rounded-2xl shadow-lg hover:scale-105 transition-all"
      >
        <svg className="size-4" fill="none" viewBox="0 0 11 11">
          <g>
            <path d={svgPaths.p1e27af80} stroke="white" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.33333" />
            <path d="M10 5.33333H0.666665" stroke="white" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.33333" />
          </g>
        </svg>
        <span className="text-[14px]">Back</span>
      </button>

      {/* Main Content */}
      <div className="w-full max-w-[896px]">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="font-['Arial:Regular',sans-serif] text-[32px] md:text-[40px] leading-[48px] text-neutral-950 mb-4">
            Partner with Caffélino
          </h1>
          <p className="font-['Arial:Regular',sans-serif] text-[16px] md:text-[18px] leading-[27px] text-[#314158]">
            Join our network of cafés and connect with amazing communities
          </p>
        </div>

        {/* Cards Grid */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* Already Registered Card */}
          <div className="bg-white rounded-2xl p-8 shadow-lg relative">
            {/* Icon */}
            <div className="flex justify-center mb-6">
              <div className="size-20 rounded-full bg-[#be9d80] flex items-center justify-center">
                <svg className="size-10" fill="none" viewBox="0 0 34 34">
                  <g>
                    <path d={svgPaths.p126c7780} stroke="#0A0A0A" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.33333" />
                    <path d="M21.6667 16.6667H1.66666" stroke="#0A0A0A" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.33333" />
                    <path d={svgPaths.p171c8ec0} stroke="#0A0A0A" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.33333" />
                  </g>
                </svg>
              </div>
            </div>

            {/* Title & Description */}
            <h2 className="font-['Arial:Regular',sans-serif] text-[24px] leading-[32px] text-neutral-950 text-center mb-2">
              Already Registered?
            </h2>
            <p className="font-['Arial:Regular',sans-serif] text-[14px] leading-[21px] text-[#45556c] text-center mb-12">
              Sign in to access your café dashboard
            </p>

            {/* Features List */}
            <ul className="space-y-3 mb-12">
              <li className="flex items-start gap-3">
                <div className="bg-indigo-100 rounded-full p-1 mt-0.5 flex-shrink-0">
                  <svg className="size-4" fill="none" viewBox="0 0 15 11">
                    <path clipRule="evenodd" d={svgPaths.p39063b00} fill="#4F39F6" fillRule="evenodd" />
                  </svg>
                </div>
                <span className="font-['Arial:Regular',sans-serif] text-[14px] leading-[21px] text-[#314158]">Manage bookings & orders</span>
              </li>
              <li className="flex items-start gap-3">
                <div className="bg-indigo-100 rounded-full p-1 mt-0.5 flex-shrink-0">
                  <svg className="size-4" fill="none" viewBox="0 0 15 11">
                    <path clipRule="evenodd" d={svgPaths.p39063b00} fill="#4F39F6" fillRule="evenodd" />
                  </svg>
                </div>
                <span className="font-['Arial:Regular',sans-serif] text-[14px] leading-[21px] text-[#314158]">Track revenue & payments</span>
              </li>
              <li className="flex items-start gap-3">
                <div className="bg-indigo-100 rounded-full p-1 mt-0.5 flex-shrink-0">
                  <svg className="size-4" fill="none" viewBox="0 0 15 11">
                    <path clipRule="evenodd" d={svgPaths.p39063b00} fill="#4F39F6" fillRule="evenodd" />
                  </svg>
                </div>
                <span className="font-['Arial:Regular',sans-serif] text-[14px] leading-[21px] text-[#314158]">Engage with loyal groups</span>
              </li>
              <li className="flex items-start gap-3">
                <div className="bg-indigo-100 rounded-full p-1 mt-0.5 flex-shrink-0">
                  <svg className="size-4" fill="none" viewBox="0 0 15 11">
                    <path clipRule="evenodd" d={svgPaths.p39063b00} fill="#4F39F6" fillRule="evenodd" />
                  </svg>
                </div>
                <span className="font-['Arial:Regular',sans-serif] text-[14px] leading-[21px] text-[#314158]">Update menu & profile</span>
              </li>
            </ul>

            {/* Sign In Button */}
            <button
              onClick={() => setShowLoginForm(true)}
              className="w-full h-[48px] rounded-[10px] bg-gradient-to-r from-[#8b5943] via-[#d9bf9d] to-[#8b5943] flex items-center justify-center gap-2 hover:scale-105 transition-all shadow-md"
            >
              <svg className="size-5" fill="none" viewBox="0 0 17 17">
                <g>
                  <path d={svgPaths.p340df400} stroke="#0A0A0A" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                  <path d="M10.8333 8.33333H0.833335" stroke="#0A0A0A" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                  <path d={svgPaths.p362dc100} stroke="#0A0A0A" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                </g>
              </svg>
              <span className="font-['Arial:Regular',sans-serif] text-[14px] leading-[21px] text-black">Sign In</span>
            </button>
          </div>

          {/* Register Now Card */}
          <div className="bg-white rounded-2xl p-8 shadow-lg relative">
            {/* Icon */}
            <div className="flex justify-center mb-6">
              <div className="size-20 rounded-full bg-[#be9d80] flex items-center justify-center">
                <svg className="size-10" fill="none" viewBox="0 0 37 34">
                  <g>
                    <path d={svgPaths.p1a232700} stroke="#0A0A0A" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.33333" />
                    <path d={svgPaths.p1bbf7800} stroke="#0A0A0A" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.33333" />
                    <path d="M30 9.99996V20" stroke="#0A0A0A" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.33333" />
                    <path d="M35 15H25" stroke="#0A0A0A" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.33333" />
                  </g>
                </svg>
              </div>
            </div>

            {/* Title & Description */}
            <h2 className="font-['Arial:Regular',sans-serif] text-[24px] leading-[32px] text-neutral-950 text-center mb-2">
              Register Now
            </h2>
            <p className="font-['Arial:Regular',sans-serif] text-[14px] leading-[21px] text-[#45556c] text-center mb-12">
              New to Caffélino? Get started today
            </p>

            {/* Features List */}
            <ul className="space-y-3 mb-12">
              <li className="flex items-start gap-3">
                <div className="bg-green-100 rounded-full p-1 mt-0.5 flex-shrink-0">
                  <svg className="size-4" fill="none" viewBox="0 0 15 11">
                    <path clipRule="evenodd" d={svgPaths.p39063b00} fill="#00A63E" fillRule="evenodd" />
                  </svg>
                </div>
                <span className="font-['Arial:Regular',sans-serif] text-[14px] leading-[21px] text-[#314158]">Free to join & list your café</span>
              </li>
              <li className="flex items-start gap-3">
                <div className="bg-green-100 rounded-full p-1 mt-0.5 flex-shrink-0">
                  <svg className="size-4" fill="none" viewBox="0 0 15 11">
                    <path clipRule="evenodd" d={svgPaths.p39063b00} fill="#00A63E" fillRule="evenodd" />
                  </svg>
                </div>
                <span className="font-['Arial:Regular',sans-serif] text-[14px] leading-[21px] text-[#314158]">Reach new customers</span>
              </li>
              <li className="flex items-start gap-3">
                <div className="bg-green-100 rounded-full p-1 mt-0.5 flex-shrink-0">
                  <svg className="size-4" fill="none" viewBox="0 0 15 11">
                    <path clipRule="evenodd" d={svgPaths.p39063b00} fill="#00A63E" fillRule="evenodd" />
                  </svg>
                </div>
                <span className="font-['Arial:Regular',sans-serif] text-[14px] leading-[21px] text-[#314158]">Build community connections</span>
              </li>
              <li className="flex items-start gap-3">
                <div className="bg-green-100 rounded-full p-1 mt-0.5 flex-shrink-0">
                  <svg className="size-4" fill="none" viewBox="0 0 15 11">
                    <path clipRule="evenodd" d={svgPaths.p39063b00} fill="#00A63E" fillRule="evenodd" />
                  </svg>
                </div>
                <span className="font-['Arial:Regular',sans-serif] text-[14px] leading-[21px] text-[#314158]">Powerful management tools</span>
              </li>
            </ul>

            {/* Register Button */}
            <button
              onClick={() => onNavigate('partner-registration')}
              className="w-full h-[48px] rounded-[10px] bg-gradient-to-r from-[#8b5943] via-[#d9bf9d] to-[#8b5943] flex items-center justify-center gap-2 hover:scale-105 transition-all shadow-md"
            >
              <svg className="size-5" fill="none" viewBox="0 0 19 17">
                <g>
                  <path d={svgPaths.p19805780} stroke="black" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                  <path d={svgPaths.p10fdbe80} stroke="black" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                  <path d="M15 5V10" stroke="black" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                  <path d="M17.5 7.5H12.5" stroke="black" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                </g>
              </svg>
              <span className="font-['Arial:Regular',sans-serif] text-[14px] leading-[21px] text-black">Register Your Café</span>
            </button>
          </div>
        </div>

        {/* Info Banner */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-[#fee685]">
          <div className="flex items-start gap-4">
            <div className="bg-[#fef3c6] rounded-full p-3 flex-shrink-0">
              <svg className="size-6" fill="none" viewBox="0 0 21 15">
                <path d={svgPaths.p96d8b00} stroke="#E17100" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="font-['Arial:Regular',sans-serif] text-[18px] leading-[26px] text-neutral-950 mb-2">
                Why Partner with Caffélino?
              </h3>
              <p className="font-['Arial:Regular',sans-serif] text-[14px] leading-[22.75px] text-[#45556c]">
                Join hundreds of cafés that are building meaningful connections with their communities. Our platform helps you manage group bookings, track revenue, engage with loyal customers, and grow your business—all from one simple dashboard.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}