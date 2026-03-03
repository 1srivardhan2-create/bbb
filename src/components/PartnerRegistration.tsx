import { useState } from 'react';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Checkbox } from './ui/checkbox';
import { Upload, X, Plus, Clock, MapPin, User, Mail, Phone, Briefcase, CreditCard, Wallet, Camera, Store, Lock, Eye, EyeOff, ShieldCheck, CheckCircle2, Zap, Shield } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { safeStorage } from '../utils/safeStorage';
import { Switch } from './ui/switch';
import imgLogo from "figma:asset/6acfd9d6c8ee7fd0ee085b43918ec67ad605c2de.png";

interface PartnerRegistrationProps {
  onNavigate: (page: string, data?: any) => void;
}

interface OpeningHours {
  [key: string]: { open: string; close: string; closed: boolean };
}

export default function PartnerRegistration({ onNavigate }: PartnerRegistrationProps) {
  const [showVerificationScreen, setShowVerificationScreen] = useState(false);
  const [formData, setFormData] = useState({
    // 1. Café Information
    cafeName: '',
    cafeAddress: '',
    cafeType: [] as string[],
    averageCostPerPerson: '',
    description: '',
    
    // 2. Account Creation
    accountEmail: '',
    accountPassword: '',
    confirmPassword: '',
    
    // 3. Manager Information
    managerName: '',
    managerRole: '',
    primaryPhone: '',
    secondaryPhone: '',
    
    // 4. Confirmation
    acceptTerms: false,
    acceptPrivacy: false,
    acceptDataProcessing: false,
  });

  // 2. Operating Hours (Day-wise)
  const [openingHours, setOpeningHours] = useState<OpeningHours>({
    Monday: { open: '09:00', close: '22:00', closed: false },
    Tuesday: { open: '09:00', close: '22:00', closed: false },
    Wednesday: { open: '09:00', close: '22:00', closed: false },
    Thursday: { open: '09:00', close: '22:00', closed: false },
    Friday: { open: '09:00', close: '22:00', closed: false },
    Saturday: { open: '09:00', close: '22:00', closed: false },
    Sunday: { open: '09:00', close: '22:00', closed: false },
  });

  // 5. Café Photos (Minimum 5 mandatory)
  const [cafePics, setCafePics] = useState<File[]>([]);
  
  // Profile Picture
  const [profilePic, setProfilePic] = useState<File | null>(null);

  const cafeTypeOptions = ['Coffee Shop', 'Bakery', 'Restaurant', 'Multi-Cuisine', 'Vegan-Friendly', 'Fast Food', 'Fine Dining'];
  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const roleOptions = ['Owner', 'Manager', 'Admin'];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const toggleArrayField = (field: keyof typeof formData, value: string) => {
    const currentArray = formData[field] as string[];
    setFormData({
      ...formData,
      [field]: currentArray.includes(value)
        ? currentArray.filter(item => item !== value)
        : [...currentArray, value],
    });
  };

  const handleOpeningHoursChange = (day: string, field: 'open' | 'close' | 'closed', value: string | boolean) => {
    setOpeningHours({
      ...openingHours,
      [day]: {
        ...openingHours[day],
        [field]: value,
      },
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    setCafePics([...cafePics, ...Array.from(files)]);
  };

  const removeFile = (index: number) => {
    setCafePics(cafePics.filter((_, i) => i !== index));
  };

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // ✅ STRICT VALIDATION
    
    // 1. Café Information - all required
    if (!formData.cafeName || !formData.cafeAddress || 
        !formData.averageCostPerPerson || formData.cafeType.length === 0) {
      toast.error('Please fill in all required café information fields');
      return;
    }

    // 2. Account Creation Validation
    if (!formData.accountEmail || !formData.accountPassword || !formData.confirmPassword) {
      toast.error('Please fill in all account creation fields');
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.accountEmail)) {
      toast.error('Please enter a valid email address for your account');
      return;
    }

    // Password validation - minimum 8 characters
    if (formData.accountPassword.length < 8) {
      toast.error('Password must be at least 8 characters long');
      return;
    }

    // Password match validation
    if (formData.accountPassword !== formData.confirmPassword) {
      toast.error('Passwords do not match. Please check and try again.');
      return;
    }

    // 3. Manager Information - all required
    if (!formData.managerName || !formData.managerRole || !formData.primaryPhone) {
      toast.error('Please fill in all required manager information fields');
      return;
    }
    
    // 3.5. Profile Picture - required
    if (!profilePic) {
      toast.error('Please upload a profile picture');
      return;
    }

    // 4. Café Photos - minimum 5 required
    if (cafePics.length < 5) {
      toast.error('Please upload at least 5 café photos');
      return;
    }

    // 5. Confirmation - all must be accepted
    if (!formData.acceptTerms || !formData.acceptPrivacy || !formData.acceptDataProcessing) {
      toast.error('Please accept all terms and conditions');
      return;
    }

    // Convert photos to base64
    const photoPromises = cafePics.map(file => {
      return new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(file);
      });
    });
    
    const photoBase64Array = await Promise.all(photoPromises);
    
    // Convert profile picture to base64
    const profilePicBase64 = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.readAsDataURL(profilePic);
    });

    // Store café owner credentials securely
    const cafeOwnerCredentials = {
      email: formData.accountEmail,
      password: formData.accountPassword, // In production, this should be hashed
      cafeName: formData.cafeName,
      profilePicture: profilePicBase64,
      registeredDate: new Date().toISOString(),
    };
    safeStorage.setItem('cafeOwnerCredentials', JSON.stringify(cafeOwnerCredentials));

    // Store complete registration data
    const cafeRegistrationData = {
      // 1. Café Information
      cafeName: formData.cafeName,
      cafeAddress: formData.cafeAddress,
      cafeType: formData.cafeType,
      averageCostPerPerson: formData.averageCostPerPerson,
      description: formData.description,
      
      // 2. Account Credentials
      accountEmail: formData.accountEmail,
      
      // 3. Operating Hours
      openingHours: openingHours,
      
      // 4. Manager/Contact Information
      managerName: formData.managerName,
      managerRole: formData.managerRole,
      primaryPhone: formData.primaryPhone,
      secondaryPhone: formData.secondaryPhone,
      profilePicture: profilePicBase64,
      
      // 5. Café Photos
      cafePhotos: photoBase64Array,
      
      // Metadata
      registrationDate: new Date().toISOString(),
      status: 'pending',
    };
    
    safeStorage.setItem('cafeRegistrationData', JSON.stringify(cafeRegistrationData));
    safeStorage.setItem('pendingCafeName', formData.cafeName);
    safeStorage.setItem('pendingCafeEmail', formData.accountEmail);
    
    toast.success(`🎉 ${formData.cafeName} registered successfully! Your account has been created.`);
    
    // Show verification screen
    setShowVerificationScreen(true);
    
    // Redirect after 4 seconds
    setTimeout(() => {
      onNavigate('cafe-verification-pending');
    }, 4000);
  };

  // Verification screen
  if (showVerificationScreen) {
    return (
      <div className="fixed inset-0 bg-[#f7efe8] flex items-center justify-center flex-col z-[9999]">
        <h2 className="text-[24px] mb-[25px] text-[#3b1f0e]">
          Verifying Your Cafe Registration...
        </h2>
        <div className="coffee-container">
          <div className="ball coffee-bean"></div>
          <div className="shadow"></div>
        </div>
        <p className="mt-[18px] text-[#5a3218] text-center text-[15px] max-w-md px-4">
          Please wait while we verify your details...
        </p>
      </div>
    );
  }

  return (
    <div className="bg-[#faf8f5] min-h-screen w-full pb-20 relative">
      {/* Header with warm coffee color */}
      <div className="sticky top-0 z-50 w-full" style={{ backgroundColor: '#be9d80' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-center">
            <img src={imgLogo} alt="Caffélino" className="h-8 w-auto object-contain" />
          </div>
        </div>
      </div>

      {/* Back Button - Positioned on Left Side */}
      <button
        onClick={() => onNavigate('partner-login-choice')}
        className="fixed top-24 left-8 md:left-12 flex items-center gap-2 bg-[#8b5943] text-white px-4 py-2 rounded-2xl shadow-lg hover:scale-105 transition-all z-40"
      >
        <svg className="size-4" fill="none" viewBox="0 0 11 11">
          <g>
            <path d="M10 5.33333L0.666668 5.33333" stroke="white" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.33333" />
            <path d="M5.33333 10L0.666666 5.33333L5.33333 0.666664" stroke="white" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.33333" />
          </g>
        </svg>
        <span className="text-[14px]">Back</span>
      </button>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Page Header */}
        <div className="mb-10 text-center">
          <h1 className="text-[42px] text-[#3b1f0e] mb-3" style={{ fontFamily: 'Arial, sans-serif' }}>
            ☕ Partner with Caffélino
          </h1>
          <p className="text-[18px] text-[#6b4423]">
            Join our network of cafés and connect with amazing communities
          </p>
          <div className="mt-4 inline-block bg-[#fff8f0] border-2 border-[#be9d80] rounded-lg px-6 py-3">
            <p className="text-[14px] text-[#3b1f0e]">
              <span className="text-red-500">*</span> indicates mandatory fields
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* 1. CAFÉ INFORMATION */}
          <Card className="bg-white p-8 rounded-2xl shadow-lg border-2 border-[#e8d5c4]">
            <div className="mb-6 pb-4 border-b-2 border-[#be9d80]/30">
              <h2 className="text-[26px] text-[#3b1f0e] flex items-center gap-3">
                <Store className="w-7 h-7 text-[#be9d80]" />
                1. Café Information
              </h2>
              <p className="text-[14px] text-[#6b4423] mt-2">Tell us about your café</p>
            </div>
            
            <div className="space-y-6">
              {/* Café Name */}
              <div>
                <Label className="text-[#3b1f0e] mb-2 block flex items-center gap-2">
                  Café Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  name="cafeName"
                  value={formData.cafeName}
                  onChange={handleInputChange}
                  placeholder="Enter your café name"
                  className="h-12 bg-[#faf8f5] border-[#be9d80]/40"
                  required
                />
              </div>

              {/* Full Address */}
              <div>
                <Label className="text-[#3b1f0e] mb-2 block flex items-center gap-2">
                  Full Address (with landmark) <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  name="cafeAddress"
                  value={formData.cafeAddress}
                  onChange={handleInputChange}
                  placeholder="Enter complete address with nearby landmarks"
                  className="min-h-[100px] bg-[#faf8f5] border-[#be9d80]/40"
                  required
                />
              </div>

              {/* Café Type */}
              <div>
                <Label className="text-[#3b1f0e] mb-3 block">
                  Café Type <span className="text-red-500">*</span>
                </Label>
                <div className="flex flex-wrap gap-3">
                  {cafeTypeOptions.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => toggleArrayField('cafeType', type)}
                      className={`px-5 py-2.5 rounded-full text-[14px] transition-all ${
                        formData.cafeType.includes(type)
                          ? 'bg-[#8b5943] text-white shadow-md'
                          : 'bg-[#e8d5c4] text-[#3b1f0e] hover:bg-[#be9d80] hover:text-white'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Average Cost Per Person */}
              <div>
                <Label className="text-[#3b1f0e] mb-2 block">
                  Average Cost Per Person (₹) <span className="text-red-500">*</span>
                </Label>
                <Input
                  name="averageCostPerPerson"
                  type="text"
                  value={formData.averageCostPerPerson}
                  onChange={(e) => {
                    const value = e.target.value;
                    // Only allow numbers and limit to 4 digits
                    if (/^\d{0,4}$/.test(value)) {
                      handleInputChange(e);
                    }
                  }}
                  placeholder="e.g., 300"
                  className="h-12 bg-[#faf8f5] border-[#be9d80]/40"
                  pattern="\d{3,4}"
                  maxLength={4}
                  required
                />
                <p className="text-[12px] text-[#6b4423] mt-1">
                  Enter only numbers (3-4 digits)
                </p>
              </div>

              {/* Café Description */}
              <div>
                <Label className="text-[#3b1f0e] mb-2 block">
                  Café Description
                </Label>
                <Textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Tell us about your café's ambiance, specialties, and what makes it unique"
                  className="min-h-[120px] bg-[#faf8f5] border-[#be9d80]/40"
                />
              </div>
            </div>
          </Card>

          {/* 2. ACCOUNT CREATION - SECURE LOGIN CREDENTIALS */}
          <Card className="bg-white p-8 rounded-2xl shadow-lg border-2 border-[#e8d5c4] relative overflow-hidden">
            {/* Security Badge */}
            <div className="absolute top-4 right-4">
              <div className="bg-green-100 rounded-full p-2">
                <ShieldCheck className="w-6 h-6 text-green-600" />
              </div>
            </div>

            <div className="mb-6 pb-4 border-b-2 border-[#be9d80]/30">
              <h2 className="text-[26px] text-[#3b1f0e] flex items-center gap-3">
                <Lock className="w-7 h-7 text-[#be9d80]" />
                2. Account Creation - Login Credentials
              </h2>
              <p className="text-[14px] text-[#6b4423] mt-2">Create your secure account to access the café dashboard</p>
            </div>

            {/* Important Notice */}
            <div className="mb-6 bg-blue-50 border-2 border-blue-400 rounded-xl p-4">
              <p className="text-[14px] text-blue-900">
                🔐 <strong>Important:</strong> These credentials will be used to log in to your café dashboard. Please keep them safe and secure.
              </p>
            </div>
            
            <div className="space-y-6">
              {/* Account Email Address */}
              <div>
                <Label className="text-[#3b1f0e] mb-2 block flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Account Email Address (Login ID) <span className="text-red-500">*</span>
                </Label>
                <Input
                  name="accountEmail"
                  type="email"
                  value={formData.accountEmail}
                  onChange={handleInputChange}
                  placeholder="your.email@example.com"
                  className="h-12 bg-[#faf8f5] border-[#be9d80]/40"
                  required
                />
                <p className="text-[12px] text-[#6b4423] mt-1">
                  This email will be your primary login ID for the café dashboard
                </p>
              </div>

              {/* Password */}
              <div>
                <Label className="text-[#3b1f0e] mb-2 block flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  Password <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <Input
                    name="accountPassword"
                    type={showPassword ? "text" : "password"}
                    value={formData.accountPassword}
                    onChange={handleInputChange}
                    placeholder="Enter a strong password (min 8 characters)"
                    className="h-12 bg-[#faf8f5] border-[#be9d80]/40 pr-12"
                    required
                    minLength={8}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b4423] hover:text-[#3b1f0e]"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                <p className="text-[12px] text-[#6b4423] mt-1">
                  Minimum 8 characters. Use a combination of letters, numbers, and symbols for security.
                </p>
              </div>

              {/* Confirm Password */}
              <div>
                <Label className="text-[#3b1f0e] mb-2 block flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  Confirm Password <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <Input
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    placeholder="Re-enter your password"
                    className="h-12 bg-[#faf8f5] border-[#be9d80]/40 pr-12"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b4423] hover:text-[#3b1f0e]"
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {formData.confirmPassword && formData.accountPassword !== formData.confirmPassword && (
                  <p className="text-[12px] text-red-600 mt-1 flex items-center gap-1">
                    <X className="w-3 h-3" /> Passwords do not match
                  </p>
                )}
                {formData.confirmPassword && formData.accountPassword === formData.confirmPassword && formData.confirmPassword.length >= 8 && (
                  <p className="text-[12px] text-green-600 mt-1 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" /> Passwords match!
                  </p>
                )}
              </div>
            </div>

            {/* Helper Text Box */}
            <div className="mt-6 bg-[#fff8f0] border-2 border-[#be9d80]/40 rounded-xl p-5">
              <p className="text-[14px] text-[#3b1f0e] mb-2">
                <strong>🔑 How to Access Your Dashboard:</strong>
              </p>
              <ul className="text-[13px] text-[#6b4423] space-y-1 ml-4 list-disc">
                <li>After registration, you can log in using the email and password you create here</li>
                <li>Go to the "Partner Sign In" page and enter your credentials</li>
                <li>You'll be redirected to your Café Dashboard to manage bookings, orders, and more</li>
                <li>Keep your password safe - you can reset it later if needed</li>
              </ul>
            </div>
          </Card>

          {/* 3. OPERATING HOURS */}
          <Card className="bg-white p-8 rounded-2xl shadow-lg border-2 border-[#e8d5c4]">
            <div className="mb-6 pb-4 border-b-2 border-[#be9d80]/30">
              <h2 className="text-[26px] text-[#3b1f0e] flex items-center gap-3">
                <Clock className="w-7 h-7 text-[#be9d80]" />
                3. Operating Hours
              </h2>
              <p className="text-[14px] text-[#6b4423] mt-2">Set your café's weekly schedule</p>
            </div>
            
            <div className="space-y-4">
              {daysOfWeek.map((day) => (
                <div key={day} className="flex items-center gap-4 p-4 bg-[#faf8f5] rounded-xl">
                  <div className="w-32">
                    <span className="text-[15px] text-[#3b1f0e]">{day}</span>
                  </div>
                  <div className="flex items-center gap-3 flex-1">
                    <Input
                      type="time"
                      value={openingHours[day].open}
                      onChange={(e) => handleOpeningHoursChange(day, 'open', e.target.value)}
                      disabled={openingHours[day].closed}
                      className="h-10 bg-white border-[#be9d80]/40"
                    />
                    <span className="text-[#6b4423]">to</span>
                    <Input
                      type="time"
                      value={openingHours[day].close}
                      onChange={(e) => handleOpeningHoursChange(day, 'close', e.target.value)}
                      disabled={openingHours[day].closed}
                      className="h-10 bg-white border-[#be9d80]/40"
                    />
                    <label className="flex items-center gap-2 cursor-pointer ml-2">
                      <Checkbox
                        checked={openingHours[day].closed}
                        onCheckedChange={(checked) => handleOpeningHoursChange(day, 'closed', checked as boolean)}
                      />
                      <span className="text-[13px] text-[#6b4423]">Closed</span>
                    </label>
                  </div>
                  <div className="ml-auto">
                    {openingHours[day].closed ? (
                      <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-[12px]">
                        Closed
                      </span>
                    ) : (
                      <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-[12px]">
                        Open
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* 4. MANAGER / CONTACT INFORMATION */}
          <Card className="bg-white p-8 rounded-2xl shadow-lg border-2 border-[#e8d5c4]">
            <div className="mb-6 pb-4 border-b-2 border-[#be9d80]/30">
              <h2 className="text-[26px] text-[#3b1f0e] flex items-center gap-3">
                <User className="w-7 h-7 text-[#be9d80]" />
                4. Manager / Contact Information
              </h2>
              <p className="text-[14px] text-[#6b4423] mt-2">Primary contact details for your café</p>
            </div>
            
            {/* Profile Picture Upload */}
            <div className="mb-8 pb-8 border-b-2 border-[#be9d80]/20">
              <Label className="text-[#3b1f0e] mb-4 block text-[16px]">
                <Camera className="inline w-5 h-5 mr-2" />
                Profile Picture <span className="text-red-500">*</span>
              </Label>
              <div className="flex items-center gap-6">
                <div className="relative">
                  {profilePic ? (
                    <div className="relative group">
                      <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-[#be9d80] shadow-lg">
                        <img
                          src={URL.createObjectURL(profilePic)}
                          alt="Profile"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setProfilePic(null)}
                        className="absolute top-0 right-0 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <label
                      htmlFor="profilePic"
                      className="w-32 h-32 rounded-full border-4 border-dashed border-[#be9d80] flex flex-col items-center justify-center cursor-pointer hover:border-[#8b5943] hover:bg-[#faf8f5] transition-colors"
                    >
                      <Camera className="w-10 h-10 text-[#be9d80] mb-1" />
                      <span className="text-[11px] text-[#6b4423] text-center px-2">Upload Photo</span>
                      <input
                        type="file"
                        id="profilePic"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) setProfilePic(file);
                        }}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
                <div className="flex-1">
                  <div className="bg-[#fff8f0] border-2 border-[#be9d80]/40 rounded-xl p-4">
                    <p className="text-[13px] text-[#3b1f0e] mb-2">
                      <strong>📷 Photo Requirements:</strong>
                    </p>
                    <ul className="text-[12px] text-[#6b4423] space-y-1 ml-4 list-disc">
                      <li>Upload a clear, professional headshot</li>
                      <li>Face should be clearly visible</li>
                      <li>This photo will appear on your dashboard and profile</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="grid md:grid-cols-2 gap-6">
              {/* Manager Full Name */}
              <div>
                <Label className="text-[#3b1f0e] mb-2 block flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Manager Full Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  name="managerName"
                  value={formData.managerName}
                  onChange={handleInputChange}
                  placeholder="Enter manager's full name"
                  className="h-12 bg-[#faf8f5] border-[#be9d80]/40"
                  required
                />
              </div>

              {/* Role */}
              <div>
                <Label className="text-[#3b1f0e] mb-2 block flex items-center gap-2">
                  <Briefcase className="w-4 h-4" />
                  Role <span className="text-red-500">*</span>
                </Label>
                <select
                  name="managerRole"
                  value={formData.managerRole}
                  onChange={(e: any) => handleInputChange(e)}
                  className="w-full h-12 px-4 rounded-lg bg-[#faf8f5] border border-[#be9d80]/40 text-[#3b1f0e]"
                  required
                >
                  <option value="">Select role</option>
                  {roleOptions.map(role => (
                    <option key={role} value={role}>{role}</option>
                  ))}
                </select>
              </div>

              {/* Primary Phone */}
              <div>
                <Label className="text-[#3b1f0e] mb-2 block flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  Primary Phone Number <span className="text-red-500">*</span>
                </Label>
                <Input
                  name="primaryPhone"
                  type="text"
                  value={formData.primaryPhone}
                  onChange={(e) => {
                    const value = e.target.value;
                    // Only allow numbers and limit to 10 digits
                    if (/^\d{0,10}$/.test(value)) {
                      handleInputChange(e);
                    }
                  }}
                  placeholder="9876543210"
                  className="h-12 bg-[#faf8f5] border-[#be9d80]/40"
                  pattern="\d{10}"
                  maxLength={10}
                  required
                />
                <p className="text-[12px] text-[#6b4423] mt-1">
                  Enter only numbers (exactly 10 digits)
                </p>
              </div>

              {/* Secondary Phone */}
              <div>
                <Label className="text-[#3b1f0e] mb-2 block flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  Secondary Phone Number
                </Label>
                <Input
                  name="secondaryPhone"
                  type="text"
                  value={formData.secondaryPhone}
                  onChange={(e) => {
                    const value = e.target.value;
                    // Only allow numbers and limit to 10 digits
                    if (/^\d{0,10}$/.test(value)) {
                      handleInputChange(e);
                    }
                  }}
                  placeholder="9876543210"
                  className="h-12 bg-[#faf8f5] border-[#be9d80]/40"
                  pattern="\d{10}"
                  maxLength={10}
                />
                <p className="text-[12px] text-[#6b4423] mt-1">
                  Enter only numbers (exactly 10 digits)
                </p>
              </div>
            </div>
          </Card>

          {/* 5. CAFÉ PHOTOS */}
          <Card className="bg-white p-8 rounded-2xl shadow-lg border-2 border-[#e8d5c4]">
            <div className="mb-6 pb-4 border-b-2 border-[#be9d80]/30">
              <h2 className="text-[26px] text-[#3b1f0e] flex items-center gap-3">
                <Camera className="w-7 h-7 text-[#be9d80]"/>
                5. Café Photos <span className="text-red-500 text-[18px]">* (Minimum 5 Required)</span>
              </h2>
              <p className="text-[14px] text-[#6b4423] mt-2">
                Upload high-quality photos: interior, exterior, ambiance
              </p>
            </div>
            
            <div className="mb-6">
              <div className="bg-[#fff8f0] border-2 border-[#be9d80]/40 rounded-xl p-6">
                <p className="text-[14px] text-[#3b1f0e]">
                  📸 <strong>Photo Guidelines:</strong> Upload at least 5 clear, high-quality photos showcasing your café's interior, exterior, seating area, and ambiance. Great photos attract more customers!
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
              {cafePics.map((file, index) => (
                <div key={index} className="relative group">
                  <div className="aspect-square rounded-xl overflow-hidden bg-[#faf8f5] border-2 border-[#be9d80]/40">
                    <img
                      src={URL.createObjectURL(file)}
                      alt={`Cafe ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFile(index)}
                    className="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <div className="absolute bottom-2 right-2 bg-[#8b5943]/80 text-white text-[11px] px-2 py-1 rounded">
                    Photo {index + 1}
                  </div>
                </div>
              ))}
              
              <label
                htmlFor="cafePics"
                className="aspect-square rounded-xl border-2 border-dashed border-[#be9d80] flex flex-col items-center justify-center cursor-pointer hover:border-[#8b5943] hover:bg-[#faf8f5] transition-colors"
              >
                <Plus className="w-12 h-12 text-[#be9d80] mb-2" />
                <p className="text-[13px] text-[#6b4423]">Add Photos</p>
                <input
                  type="file"
                  id="cafePics"
                  accept="image/*"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
            
            <div className={`text-[15px] p-4 rounded-xl ${
              cafePics.length < 5
                ? 'bg-red-50 border-2 border-red-200 text-red-700'
                : 'bg-green-50 border-2 border-green-200 text-green-700'
            }`}>
              {cafePics.length < 5 ? (
                <>⚠️ {cafePics.length}/5 photos uploaded. Please add {5 - cafePics.length} more photo(s).</>
              ) : (
                <>✅ {cafePics.length} photos uploaded. Great! You can add more if you like.</>
              )}
            </div>
          </Card>

          {/* 6. CONFIRMATION & SUBMIT */}
          <Card className="bg-white p-8 rounded-2xl shadow-lg border-2 border-[#e8d5c4]">
            <div className="mb-6 pb-4 border-b-2 border-[#be9d80]/30">
              <h2 className="text-[26px] text-[#3b1f0e]">
                6. Confirmation & Submit
              </h2>
            </div>
            
            <div className="space-y-4 mb-8">
              <label className="flex items-start gap-3 cursor-pointer p-4 bg-[#faf8f5] rounded-xl hover:bg-[#fff8f0] transition-colors">
                <Checkbox
                  checked={formData.acceptTerms}
                  onCheckedChange={(checked) => setFormData({ ...formData, acceptTerms: checked as boolean })}
                  className="mt-1"
                />
                <span className="text-[14px] text-[#3b1f0e]">
                  I accept the <strong>Partnership Terms & Conditions</strong> <span className="text-red-500">*</span>
                </span>
              </label>

              <label className="flex items-start gap-3 cursor-pointer p-4 bg-[#faf8f5] rounded-xl hover:bg-[#fff8f0] transition-colors">
                <Checkbox
                  checked={formData.acceptPrivacy}
                  onCheckedChange={(checked) => setFormData({ ...formData, acceptPrivacy: checked as boolean })}
                  className="mt-1"
                />
                <span className="text-[14px] text-[#3b1f0e]">
                  I accept the <strong>Privacy Policy</strong> <span className="text-red-500">*</span>
                </span>
              </label>

              <label className="flex items-start gap-3 cursor-pointer p-4 bg-[#faf8f5] rounded-xl hover:bg-[#fff8f0] transition-colors">
                <Checkbox
                  checked={formData.acceptDataProcessing}
                  onCheckedChange={(checked) => setFormData({ ...formData, acceptDataProcessing: checked as boolean })}
                  className="mt-1"
                />
                <span className="text-[14px] text-[#3b1f0e]">
                  I consent to <strong>Data Processing & Storage</strong> <span className="text-red-500">*</span>
                </span>
              </label>
            </div>

            {/* Commission Notice */}
            <div className="mb-8 bg-[#fff8f0] border-2 border-[#be9d80]/60 rounded-xl p-5">
              <p className="text-[15px] text-[#3b1f0e]">
                💰 <strong>Commission Fee:</strong> We will be charging a 6% commission on all transactions processed through the Caffélino platform.
              </p>
            </div>

            <div className="flex gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onNavigate('partner-login-choice')}
                className="flex-1 h-14 text-[16px] border-2 border-[#be9d80] hover:bg-[#faf8f5]"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 h-14 text-[16px] bg-[#8b5943] hover:bg-[#6b4423] text-white"
              >
                Submit Registration →
              </Button>
            </div>
          </Card>
        </form>
      </div>
    </div>
  );
}