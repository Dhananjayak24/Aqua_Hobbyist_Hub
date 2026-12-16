import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useLocation } from '../../context/LocationContext';
import { authService, PHONE_OTP_TEST_MODE } from '../../services/authService';
import { dbService } from '../../services/dbService';
import { StorageService } from '../../services/storageService';
import { SellerType, SELLER_TYPE_LABELS } from '../../types/seller';
import { DistrictName } from '../../types/location';
import {
  Users,
  Store,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Upload,
  Compass,
  Sparkles,
  RefreshCw,
  FileCheck,
  Shield,
  Home,
  LogOut,
  Eye,
  EyeOff,
  Clock,
  KeyRound,
  Edit3,
} from 'lucide-react';

export const SignupPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialRole = (searchParams.get('role')?.toUpperCase() as 'BUYER' | 'SELLER') || 'BUYER';

  const [selectedRole, setSelectedRole] = useState<'BUYER' | 'SELLER'>(initialRole);
  const { user, logout, registerBuyer, registerSeller, isAuthenticated, role } = useAuth();
  const { showToast } = useToast();
  const { detectGpsLocation, isDetectingGps } = useLocation();
  const navigate = useNavigate();

  // Registration Stage: 'DETAILS' = Filling form, 'OTP_VERIFICATION' = Verifying Phone
  const [registrationStage, setRegistrationStage] = useState<'DETAILS' | 'OTP_VERIFICATION'>('DETAILS');

  // Common Auth & OTP State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // OTP Verification Specific State
  const [testingOtpCode, setTestingOtpCode] = useState<string>('');
  const [otpExpiresAt, setOtpExpiresAt] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(300);
  const [otpInput, setOtpInput] = useState<string>('');
  const [isSendingOtp, setIsSendingOtp] = useState<boolean>(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState<boolean>(false);
  const [isVerifiedSuccess, setIsVerifiedSuccess] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Buyer Specific Location State
  const [buyerDistrict, setBuyerDistrict] = useState<DistrictName>('Dakshina Kannada');
  const [buyerTaluk, setBuyerTaluk] = useState('Mangalore');
  const [buyerLocality, setBuyerLocality] = useState('');
  const [buyerPincode, setBuyerPincode] = useState('');
  const [buyerGpsCoords, setBuyerGpsCoords] = useState<{ lat?: number; lon?: number }>({});

  // Seller 5-Step Wizard State
  const [sellerStep, setSellerStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [businessName, setBusinessName] = useState('');
  const [sellerType, setSellerType] = useState<SellerType>('FISH_BREEDER');
  const [description, setDescription] = useState('');
  const [sellerDistrict, setSellerDistrict] = useState<DistrictName>('Dakshina Kannada');
  const [sellerTaluk, setSellerTaluk] = useState('Mangalore');
  const [sellerTown, setSellerTown] = useState('Mangalore');
  const [sellerLocality, setSellerLocality] = useState('');
  const [sellerAddress, setSellerAddress] = useState('');
  const [sellerGpsCoords] = useState<{ lat?: number; lon?: number }>({});

  // Seller Optional Details
  const [gstNumber, setGstNumber] = useState('');
  const [panNumber] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [instagram, setInstagram] = useState('');
  const [facebook] = useState('');
  const [website] = useState('');
  const [yearsExp, setYearsExp] = useState<number | ''>(3);
  const [pickupAvailable, setPickupAvailable] = useState(true);
  const [deliveryAvailable, setDeliveryAvailable] = useState(true);
  const [deliveryRadius] = useState<number | ''>(15);
  const [serviceRadius] = useState<number | ''>(10);

  // Seller Image
  const [businessImage, setBusinessImage] = useState<string>('');
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  useEffect(() => {
    const roleParam = searchParams.get('role')?.toUpperCase();
    if (roleParam === 'SELLER') setSelectedRole('SELLER');
    else if (roleParam === 'BUYER') setSelectedRole('BUYER');
  }, [searchParams]);

  // If buyer wants to register as seller, auto-populate verified details
  useEffect(() => {
    if (isAuthenticated && user && role === 'BUYER' && selectedRole === 'SELLER') {
      setName(user.name || '');
      setPhone(user.phone || '');
      setEmail(user.email || '');
    }
  }, [isAuthenticated, user, role, selectedRole]);

  // Countdown timer for 5-minute OTP expiration
  useEffect(() => {
    if (registrationStage !== 'OTP_VERIFICATION' || !otpExpiresAt) return;

    const tick = () => {
      const remaining = Math.max(0, Math.floor((otpExpiresAt - Date.now()) / 1000));
      setTimeLeft(remaining);
    };

    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [registrationStage, otpExpiresAt]);

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Step 1 -> Step 2: Validate Buyer Form & Generate OTP
  const handleBuyerInitiateOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }

    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      setErrorMsg('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    // Check if phone already belongs to an existing account (allow logged-in BUYER upgrading to SELLER)
    const isBuyerUpgrade = Boolean(isAuthenticated && role === 'BUYER' && user?.phone === cleanPhone.slice(-10));
    const existing = dbService.getUserByPhone(cleanPhone.slice(-10));
    if (existing && !isBuyerUpgrade) {
      setErrorMsg('A user with this mobile number is already registered. Please log in.');
      return;
    }

    if (!password || password.length < 6) {
      setErrorMsg('Please choose a password with at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match. Please check and re-enter.');
      return;
    }

    setIsSendingOtp(true);
    const res = await authService.sendOtp(cleanPhone);
    setIsSendingOtp(false);

    if (res.success) {
      setTestingOtpCode(res.code || '');
      setOtpExpiresAt(res.expiresAt || Date.now() + 300000);
      setOtpInput('');
      setRegistrationStage('OTP_VERIFICATION');
      showToast({
        type: 'success',
        title: 'Verification Code Generated',
        message: 'Please enter the 6-digit OTP to verify your phone number.',
      });
    } else {
      setErrorMsg(res.message || 'We could not generate a verification code. Please try again.');
    }
  };

  // Step 1 -> Step 2: Validate Seller Form & Generate OTP
  const handleSellerInitiateOtp = async () => {
    setErrorMsg('');

    if (!name.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }

    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      setErrorMsg('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address for official communication.');
      return;
    }

    // Check if phone already belongs to an existing account (allow logged-in BUYER upgrading to SELLER)
    const isBuyerUpgrade = Boolean(isAuthenticated && role === 'BUYER' && user?.phone === cleanPhone.slice(-10));
    const existing = dbService.getUserByPhone(cleanPhone.slice(-10));
    if (existing && !isBuyerUpgrade) {
      setErrorMsg('A user with this mobile number is already registered. Please log in.');
      return;
    }

    if (!password || password.length < 6) {
      setErrorMsg('Please choose a password with at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match. Please check and re-enter.');
      return;
    }

    if (!businessName.trim()) {
      setErrorMsg('Please enter your Farm / Shop name.');
      return;
    }

    if (!sellerTaluk.trim() || !sellerAddress.trim()) {
      setErrorMsg('Please provide your complete business address and taluk.');
      return;
    }

    setIsSendingOtp(true);
    const res = await authService.sendOtp(cleanPhone);
    setIsSendingOtp(false);

    if (res.success) {
      setTestingOtpCode(res.code || '');
      setOtpExpiresAt(res.expiresAt || Date.now() + 300000);
      setOtpInput('');
      setRegistrationStage('OTP_VERIFICATION');
      showToast({
        type: 'success',
        title: 'Verification Code Generated',
        message: 'Please enter the 6-digit OTP to verify your mobile number.',
      });
    } else {
      setErrorMsg(res.message || 'We could not generate a verification code. Please try again.');
    }
  };

  // Regenerate New OTP (invalidates previous OTP and resets timer)
  const handleRegenerateOtp = async () => {
    setErrorMsg('');
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      setErrorMsg('Invalid mobile number. Please edit your phone number.');
      return;
    }

    setIsSendingOtp(true);
    const res = await authService.sendOtp(cleanPhone);
    setIsSendingOtp(false);

    if (res.success) {
      setTestingOtpCode(res.code || '');
      setOtpExpiresAt(res.expiresAt || Date.now() + 300000);
      setOtpInput('');
      showToast({
        type: 'info',
        title: 'New OTP Generated',
        message: 'Previous code invalidated. Please enter your new 6-digit OTP.',
      });
    } else {
      setErrorMsg(res.message || 'Failed to generate new OTP. Please try again.');
    }
  };

  // Change Phone Number / Edit Details (Returns to Step 1 & Clears Active OTP)
  const handleEditDetails = () => {
    authService.clearOtpState();
    setTestingOtpCode('');
    setOtpInput('');
    setErrorMsg('');
    setRegistrationStage('DETAILS');
  };

  // Step 2: Verify OTP & Complete Account Creation
  const handleVerifyOtpAndSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!otpInput.trim() || otpInput.trim().length !== 6) {
      setErrorMsg('Please enter the complete 6-digit verification code.');
      return;
    }

    setIsVerifyingOtp(true);
    const verifyRes = await authService.verifyOtp(phone, otpInput.trim());
    setIsVerifyingOtp(false);

    if (!verifyRes.success) {
      setErrorMsg(verifyRes.message || 'Invalid OTP. Please try again.');
      return;
    }

    // Phone Verified Successfully -> Mark Verified and Complete Account Creation
    setIsVerifiedSuccess(true);
    setIsSubmitting(true);

    if (selectedRole === 'BUYER') {
      const createRes = await registerBuyer({
        name: name.trim(),
        phone: phone.replace(/\D/g, '').slice(-10),
        email: email.trim() || undefined,
        password,
        district: buyerDistrict,
        taluk: buyerTaluk,
        locality: buyerLocality,
        pincode: buyerPincode,
        latitude: buyerGpsCoords.lat,
        longitude: buyerGpsCoords.lon,
      });

      setIsSubmitting(false);

      if (createRes.success) {
        showToast({
          type: 'success',
          title: 'Welcome to Aqua Hobbyists Hub!',
          message: 'Your buyer account is ready. You can now log in anytime with your mobile number and password.',
        });
        navigate('/', { replace: true });
      } else {
        setErrorMsg(createRes.error || 'Phone verified, but failed to create account.');
      }
    } else {
      // Seller Account Creation
      const createRes = await registerSeller({
        name: name.trim(),
        phone: phone.replace(/\D/g, '').slice(-10),
        email: email.trim(),
        password,
        business_name: businessName.trim(),
        seller_type: sellerType,
        description: description.trim(),
        district: sellerDistrict,
        taluk: sellerTaluk,
        town: sellerTown,
        locality: sellerLocality || sellerTaluk,
        address: sellerAddress.trim(),
        latitude: sellerGpsCoords.lat,
        longitude: sellerGpsCoords.lon,
        business_image: businessImage,
        gst_number: gstNumber.trim() || undefined,
        pan_number: panNumber.trim() || undefined,
        website: website.trim() || undefined,
        instagram: instagram.trim() || undefined,
        facebook: facebook.trim() || undefined,
        whatsapp: whatsapp.trim() || phone,
        years_of_experience: typeof yearsExp === 'number' ? yearsExp : undefined,
        delivery_radius: typeof deliveryRadius === 'number' ? deliveryRadius : 15,
        pickup_available: pickupAvailable,
        delivery_available: deliveryAvailable,
        service_radius: typeof serviceRadius === 'number' ? serviceRadius : 10,
      });

      setIsSubmitting(false);

      if (createRes.success) {
        showToast({
          type: 'success',
          title: 'Application Submitted!',
          message: 'Your seller profile is now under admin review.',
        });
        navigate('/seller/dashboard', { replace: true });
      } else {
        setErrorMsg(createRes.error || 'Phone verified, but failed to submit seller application.');
      }
    }
  };

  // Buyer GPS button handler
  const handleBuyerGps = async () => {
    const res = await detectGpsLocation();
    if (res.success) {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((pos) => {
          setBuyerGpsCoords({
            lat: pos.coords.latitude,
            lon: pos.coords.longitude,
          });
        });
      }
      showToast({
        type: 'success',
        title: 'GPS Matched',
        message: 'Current location applied to your profile.',
      });
    } else {
      showToast({
        type: 'warning',
        title: 'GPS Access',
        message: res.message,
      });
    }
  };

  // Seller Image Upload Handler
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingImage(true);
    const res = await StorageService.uploadImage(file);
    setIsUploadingImage(false);

    if (res.success && res.url) {
      setBusinessImage(res.url);
      showToast({
        type: 'success',
        title: 'Farm/Shop Photo Uploaded',
        message: 'Image validated and attached to your application.',
      });
    } else {
      showToast({
        type: 'error',
        title: 'Upload Failed',
        message: res.error || 'Failed to upload photo.',
      });
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-2xl w-full glass-panel-glow rounded-3xl p-6 sm:p-10 border-aqua-500/30 shadow-2xl space-y-8">
        
        {/* Top Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-aqua-950/80 border border-aqua-500/30 text-cyanGlow text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Join Dakshina Kannada & Udupi’s Local Aqua Community</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
            {registrationStage === 'OTP_VERIFICATION'
              ? 'Verify Your Mobile Number'
              : 'Create Your Free Account'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            {registrationStage === 'OTP_VERIFICATION'
              ? 'Step 2 of 2: Enter the 6-digit verification code'
              : 'Step 1 of 2: Fill in your registration details'}
          </p>
        </div>

        {/* Active Account Status Panels (If User is Already Logged In) */}
        {isAuthenticated && user && role === 'ADMIN' && (
          <div className="p-6 rounded-2xl bg-ocean-900/90 border border-cyan-500/40 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-cyan-950 text-cyanGlow flex items-center justify-center mx-auto border border-cyan-500/30">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Administrator Account Active</h3>
              <p className="text-xs text-slate-300 mt-1">
                You are currently signed in with administrator privileges as <strong className="text-cyanGlow">{user.name}</strong> ({user.email}).
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link
                to="/admin/dashboard"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-xl bg-gradient-to-r from-aqua-500 to-cyanGlow text-ocean-950 font-bold text-xs shadow-glow-cyan"
              >
                <span>Admin Command Center</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-ocean-800 hover:bg-ocean-750 text-slate-200 text-xs font-semibold border border-ocean-700"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Return to Marketplace</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  logout();
                  showToast({ type: 'info', title: 'Signed Out', message: 'You have been signed out.' });
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl text-rose-400 hover:bg-rose-950/40 text-xs font-semibold"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log Out</span>
              </button>
            </div>
          </div>
        )}

        {isAuthenticated && user && role === 'SELLER' && (
          <div className="p-6 rounded-2xl bg-ocean-900/90 border border-emerald-500/40 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-950 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/30">
              <Store className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Seller Account Active</h3>
              <p className="text-xs text-slate-300 mt-1">
                You are already registered as a seller (<strong className="text-emerald-300">{user.name}</strong>).
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link
                to="/seller/dashboard"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-xl bg-gradient-to-r from-emerald-500 to-aqua-500 text-ocean-950 font-bold text-xs shadow-glow-emerald"
              >
                <span>Seller Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-ocean-800 hover:bg-ocean-750 text-slate-200 text-xs font-semibold border border-ocean-700"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Marketplace</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  logout();
                  showToast({ type: 'info', title: 'Signed Out', message: 'You have been signed out.' });
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl text-rose-400 hover:bg-rose-950/40 text-xs font-semibold"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log Out</span>
              </button>
            </div>
          </div>
        )}

        {isAuthenticated && user && role === 'BUYER' && selectedRole === 'BUYER' && (
          <div className="p-6 rounded-2xl bg-ocean-900/90 border border-aqua-500/40 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-aqua-950 text-cyanGlow flex items-center justify-center mx-auto border border-aqua-500/30">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Buyer Account Active</h3>
              <p className="text-xs text-slate-300 mt-1">
                You are currently signed in as <strong className="text-cyanGlow">{user.name}</strong> ({user.phone}).
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link
                to="/account"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-xl bg-gradient-to-r from-aqua-500 to-cyanGlow text-ocean-950 font-bold text-xs shadow-glow-cyan"
              >
                <span>My Account & Orders</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <button
                type="button"
                onClick={() => setSelectedRole('SELLER')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-300 text-xs font-bold"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Register as Seller</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  logout();
                  showToast({ type: 'info', title: 'Signed Out', message: 'You have been signed out.' });
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl text-rose-400 hover:bg-rose-950/40 text-xs font-semibold"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log Out</span>
              </button>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* STAGE 2: PHONE OTP VERIFICATION SCREEN */}
        {/* ========================================================================= */}
        {registrationStage === 'OTP_VERIFICATION' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            {/* Step Progress */}
            <div className="flex items-center justify-between p-3 rounded-2xl bg-ocean-950/80 border border-aqua-500/30">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center text-xs font-bold">
                  ✓
                </div>
                <span className="text-xs text-slate-300 font-medium">1. Details Completed</span>
              </div>
              <div className="h-0.5 w-10 bg-aqua-500/40" />
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-gradient-to-r from-aqua-500 to-cyanGlow text-ocean-950 flex items-center justify-center text-xs font-bold shadow-glow-cyan">
                  2
                </div>
                <span className="text-xs text-cyanGlow font-bold">2. Phone Verification</span>
              </div>
            </div>

            {/* Error Message */}
            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-rose-950/90 border border-rose-500/50 text-rose-300 text-xs flex items-start gap-2 animate-in fade-in">
                <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Success Feedback */}
            {isVerifiedSuccess && (
              <div className="p-3.5 rounded-xl bg-emerald-950/90 border border-emerald-500/50 text-emerald-300 text-xs flex items-center gap-2 animate-in fade-in">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>✓ Phone number verified successfully. Setting up your account...</span>
              </div>
            )}

            {/* Prominent On-Screen Testing Mode Banner */}
            {PHONE_OTP_TEST_MODE && testingOtpCode && (
              <div className="p-5 rounded-2xl bg-gradient-to-br from-aqua-950/90 to-ocean-900/90 border-2 border-dashed border-cyanGlow/60 shadow-xl shadow-cyan-950/40 space-y-2 text-center">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-950 text-cyanGlow border border-cyanGlow/40 text-[11px] font-bold uppercase tracking-wider">
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Testing Mode — OTP displayed on screen</span>
                </div>
                <div>
                  <p className="text-xs text-slate-300 mt-1">Your 6-digit verification code is:</p>
                  <div className="text-3xl font-extrabold tracking-[0.35em] text-cyanGlow font-mono py-1 select-all">
                    {testingOtpCode}
                  </div>
                  <p className="text-[10px] text-slate-400 italic">
                    (Cohort testing mode: Enter the code above to verify your phone instantly)
                  </p>
                </div>
              </div>
            )}

            {/* OTP Form */}
            <form onSubmit={handleVerifyOtpAndSubmit} className="space-y-5">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                    Enter 6-Digit OTP for <span className="text-white font-mono">+91 {phone}</span>
                  </label>
                  
                  {/* Live Expiration Timer */}
                  <div className={`flex items-center gap-1 text-xs font-mono font-semibold ${
                    timeLeft < 60 ? 'text-rose-400 animate-pulse' : 'text-slate-300'
                  }`}>
                    <Clock className="w-3.5 h-3.5" />
                    <span>Expires in: {formatTimer(timeLeft)}</span>
                  </div>
                </div>

                <div className="relative">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    autoFocus
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                    placeholder="• • • • • •"
                    className="w-full py-3.5 px-4 text-center text-2xl font-mono font-bold tracking-[0.5em] rounded-xl glass-input text-white placeholder:text-slate-600 focus:border-cyanGlow"
                  />
                </div>
              </div>

              {/* Verify Button */}
              <button
                type="submit"
                disabled={isVerifyingOtp || isSubmitting || otpInput.trim().length !== 6 || timeLeft === 0}
                className="w-full py-4 px-5 rounded-xl bg-gradient-to-r from-aqua-500 to-cyanGlow hover:from-aqua-400 hover:to-cyan-300 text-ocean-950 font-bold text-sm shadow-glow-cyan disabled:opacity-50 flex items-center justify-center gap-2 transition-all"
              >
                {isVerifyingOtp || isSubmitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Verifying & Creating Account...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Verify Phone Number</span>
                  </>
                )}
              </button>

              {/* Action Buttons: Regenerate OTP & Edit Details */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-ocean-800">
                <button
                  type="button"
                  onClick={handleRegenerateOtp}
                  disabled={isSendingOtp}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-ocean-850 hover:bg-ocean-800 border border-ocean-700 text-slate-300 hover:text-white text-xs font-semibold transition-colors disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSendingOtp ? 'animate-spin' : ''}`} />
                  <span>Generate New OTP</span>
                </button>

                <button
                  type="button"
                  onClick={handleEditDetails}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl text-slate-400 hover:text-rose-300 text-xs font-semibold transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Change Phone Number / Edit Details</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ========================================================================= */}
        {/* STAGE 1: REGISTRATION DETAILS FORM */}
        {/* ========================================================================= */}
        {registrationStage === 'DETAILS' && (
          <>
            {/* Show Upgrade Note if logged in buyer is registering as seller */}
            {isAuthenticated && user && role === 'BUYER' && selectedRole === 'SELLER' && (
              <div className="p-3.5 rounded-xl bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-xs flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Upgrading <strong>{user.name}</strong> to Breeder/Seller status.</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedRole('BUYER')}
                  className="text-[11px] underline text-emerald-400 hover:text-emerald-200"
                >
                  Cancel
                </button>
              </div>
            )}

            {/* Role Chooser Tabs */}
            {(!isAuthenticated || (role === 'BUYER' && selectedRole === 'SELLER')) && (
              <div className="grid grid-cols-2 gap-3 p-1.5 rounded-2xl bg-ocean-950/80 border border-ocean-700/80">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRole('BUYER');
                    setErrorMsg('');
                  }}
                  className={`py-3 px-4 rounded-xl flex items-center justify-center gap-2.5 text-xs sm:text-sm font-bold transition-all ${
                    selectedRole === 'BUYER'
                      ? 'bg-gradient-to-r from-aqua-500 to-cyanGlow text-ocean-950 shadow-glow-cyan'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Users className="w-4 h-4" />
                  <span>I'm a Buyer / Hobbyist</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedRole('SELLER');
                    setErrorMsg('');
                  }}
                  className={`py-3 px-4 rounded-xl flex items-center justify-center gap-2.5 text-xs sm:text-sm font-bold transition-all ${
                    selectedRole === 'SELLER'
                      ? 'bg-gradient-to-r from-emerald-500 to-aqua-500 text-ocean-950 shadow-glow-emerald'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Store className="w-4 h-4" />
                  <span>I'm a Breeder / Seller</span>
                </button>
              </div>
            )}

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-rose-950/90 border border-rose-500/50 text-rose-300 text-xs flex items-start gap-2 animate-in fade-in">
                <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* ------------------------------------------------------------------------- */}
            {/* BUYER REGISTRATION FORM */}
            {/* ------------------------------------------------------------------------- */}
            {!isAuthenticated && selectedRole === 'BUYER' && (
              <form onSubmit={handleBuyerInitiateOtp} className="space-y-5">
                {/* Full Name */}
                <div>
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                    Full Name <span className="text-cyanGlow">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Ramesh Bhandary"
                    className="w-full px-4 py-3 rounded-xl glass-input text-sm placeholder:text-slate-500"
                  />
                </div>

                {/* Mobile Number */}
                <div>
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                    Mobile Number <span className="text-cyanGlow">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 flex items-center gap-1 text-slate-400 border-r border-ocean-700 pr-2 text-xs font-semibold">
                      <span>+91</span>
                    </div>
                    <input
                      type="tel"
                      maxLength={10}
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                      placeholder="10-digit mobile number"
                      className="w-full pl-16 pr-4 py-3 rounded-xl glass-input text-sm font-medium placeholder:text-slate-500"
                    />
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">
                    A 6-digit OTP will be verified in Step 2.
                  </p>
                </div>

                {/* Email (Optional) */}
                <div>
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                    Email Address <span className="text-slate-500">(Optional)</span>
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your.email@example.com"
                    className="w-full px-4 py-3 rounded-xl glass-input text-sm placeholder:text-slate-500"
                  />
                </div>

                {/* Password Section */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                      Account Password <span className="text-cyanGlow">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Min. 6 characters"
                        className="w-full px-4 py-3 rounded-xl glass-input text-sm text-white"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                      Confirm Password <span className="text-cyanGlow">*</span>
                    </label>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-type password"
                      className="w-full px-4 py-3 rounded-xl glass-input text-sm text-white"
                    />
                  </div>
                </div>

                {/* Location Choice */}
                <div className="p-4 rounded-2xl bg-ocean-900/60 border border-ocean-700/60 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      Location Preference (For Local Fish Alerts)
                    </span>
                    <button
                      type="button"
                      onClick={handleBuyerGps}
                      disabled={isDetectingGps}
                      className="flex items-center gap-1.5 text-xs text-cyanGlow hover:text-white font-semibold"
                    >
                      <Compass className="w-3.5 h-3.5 animate-spin-slow" />
                      <span>Use My Location (GPS)</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">District</label>
                      <select
                        value={buyerDistrict}
                        onChange={(e) => setBuyerDistrict(e.target.value as DistrictName)}
                        className="w-full px-3 py-2.5 rounded-xl glass-input text-xs"
                      >
                        <option value="Dakshina Kannada" className="bg-ocean-900">Dakshina Kannada</option>
                        <option value="Udupi" className="bg-ocean-900">Udupi</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">Taluk / Town</label>
                      <input
                        type="text"
                        value={buyerTaluk}
                        onChange={(e) => setBuyerTaluk(e.target.value)}
                        placeholder="e.g. Mangalore, Udupi"
                        className="w-full px-3 py-2.5 rounded-xl glass-input text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">Locality (Optional)</label>
                      <input
                        type="text"
                        value={buyerLocality}
                        onChange={(e) => setBuyerLocality(e.target.value)}
                        placeholder="e.g. Kadri, Bejai, Manipal"
                        className="w-full px-3 py-2.5 rounded-xl glass-input text-xs"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">Pincode (Optional)</label>
                      <input
                        type="text"
                        maxLength={6}
                        value={buyerPincode}
                        onChange={(e) => setBuyerPincode(e.target.value.replace(/\D/g, ''))}
                        placeholder="e.g. 575001"
                        className="w-full px-3 py-2.5 rounded-xl glass-input text-xs"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSendingOtp || !name.trim() || phone.length < 10 || !password || password !== confirmPassword}
                  className="w-full py-4 px-5 rounded-xl bg-gradient-to-r from-aqua-500 to-cyanGlow hover:from-aqua-400 hover:to-cyan-300 text-ocean-950 font-bold text-sm transition-all shadow-glow-cyan disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isSendingOtp ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Generating Verification OTP...</span>
                    </>
                  ) : (
                    <>
                      <span>Continue to Phone Verification</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}

            {/* ------------------------------------------------------------------------- */}
            {/* SELLER 5-STEP ONBOARDING WIZARD */}
            {/* ------------------------------------------------------------------------- */}
            {selectedRole === 'SELLER' && (
              <div className="space-y-6">
                
                {/* Step Progress Indicators */}
                <div className="flex items-center justify-between relative px-2">
                  <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-0.5 bg-ocean-700 -z-0" />
                  {[1, 2, 3, 4, 5].map((step) => {
                    const isCurrent = sellerStep === step;
                    const isPassed = sellerStep > step;
                    return (
                      <div
                        key={step}
                        className={`relative z-10 w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                          isPassed
                            ? 'bg-emerald-500 text-ocean-950 shadow-glow-emerald'
                            : isCurrent
                            ? 'bg-gradient-to-r from-aqua-500 to-cyanGlow text-ocean-950 ring-4 ring-aqua-500/20 shadow-glow-cyan'
                            : 'bg-ocean-800 text-slate-400 border border-ocean-700'
                        }`}
                      >
                        {isPassed ? <CheckCircle2 className="w-5 h-5" /> : step}
                      </div>
                    );
                  })}
                </div>

                {/* Step Subheader */}
                <div className="text-center">
                  <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                    Seller Application — Step {sellerStep} of 5
                  </span>
                  <h3 className="text-lg font-bold text-white font-heading mt-0.5">
                    {sellerStep === 1 && 'Personal Contact & Login Credentials'}
                    {sellerStep === 2 && 'Farm / Shop & Specialist Category'}
                    {sellerStep === 3 && 'Business Location in DK / Udupi'}
                    {sellerStep === 4 && 'Delivery, Services & Socials (Optional)'}
                    {sellerStep === 5 && 'Business Image & Submit Application'}
                  </h3>
                </div>

                {/* ---------------- STEP 1: Personal & Credentials ---------------- */}
                {sellerStep === 1 && (
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                        Your Full Name <span className="text-cyanGlow">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Prashanth Shetty"
                        className="w-full px-4 py-3 rounded-xl glass-input text-sm"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                        Email Address <span className="text-cyanGlow">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="e.g. yourfarm@gmail.com"
                        className="w-full px-4 py-3 rounded-xl glass-input text-sm"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                        Mobile Number <span className="text-cyanGlow">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute left-3.5 top-1/2 -translate-y-1/2 flex items-center gap-1 text-slate-400 border-r border-ocean-700 pr-2 text-xs font-semibold">
                          <span>+91</span>
                        </div>
                        <input
                          type="tel"
                          maxLength={10}
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                          placeholder="10-digit mobile number"
                          className="w-full pl-16 pr-4 py-3 rounded-xl glass-input text-sm"
                        />
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1">
                        Phone verification will take place before application submission.
                      </p>
                    </div>

                    {/* Seller Password Section */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div>
                        <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                          Account Password <span className="text-cyanGlow">*</span>
                        </label>
                        <div className="relative">
                          <input
                            type={showPassword ? 'text' : 'password'}
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Min. 6 characters"
                            className="w-full px-4 py-3 rounded-xl glass-input text-sm text-white"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                          Confirm Password <span className="text-cyanGlow">*</span>
                        </label>
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Re-type password"
                          className="w-full px-4 py-3 rounded-xl glass-input text-sm text-white"
                        />
                      </div>
                    </div>

                    <div className="pt-4">
                      <button
                        type="button"
                        disabled={!name.trim() || !email.trim() || phone.length < 10 || !password || password.length < 6 || password !== confirmPassword}
                        onClick={() => {
                          const existing = dbService.getUserByPhone(phone.replace(/\D/g, ''));
                          if (existing) {
                            setErrorMsg('A user with this mobile number is already registered. Please log in.');
                            return;
                          }
                          setErrorMsg('');
                          setSellerStep(2);
                        }}
                        className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-emerald-500 to-aqua-500 text-ocean-950 font-bold text-sm shadow-glow-emerald disabled:opacity-50 flex items-center justify-center gap-2"
                      >
                        <span>Continue to Business Details</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* ---------------- STEP 2: Farm/Shop Info ---------------- */}
                {sellerStep === 2 && (
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                        Farm / Shop / Firm Name <span className="text-cyanGlow">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        placeholder="e.g. Kudla Ornamental Guppy Farm"
                        className="w-full px-4 py-3 rounded-xl glass-input text-sm"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                        Primary Specialist Category <span className="text-cyanGlow">*</span>
                      </label>
                      <select
                        value={sellerType}
                        onChange={(e) => setSellerType(e.target.value as SellerType)}
                        className="w-full px-4 py-3 rounded-xl glass-input text-sm"
                      >
                        {Object.entries(SELLER_TYPE_LABELS).map(([key, label]) => (
                          <option key={key} value={key} className="bg-ocean-900 text-white">
                            {label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                        Business / Breeding Setup Description <span className="text-cyanGlow">*</span>
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Describe your ornamental fish varieties, tank breeding setup, live feeds, or maintenance services..."
                        className="w-full px-4 py-3 rounded-xl glass-input text-sm"
                      />
                    </div>

                    <div className="flex gap-3 pt-4">
                      <button
                        type="button"
                        onClick={() => setSellerStep(1)}
                        className="px-5 py-3.5 rounded-xl bg-ocean-800 text-slate-300 text-sm font-semibold flex items-center gap-1.5"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back</span>
                      </button>
                      <button
                        type="button"
                        disabled={!businessName.trim() || !description.trim()}
                        onClick={() => setSellerStep(3)}
                        className="flex-1 py-3.5 px-5 rounded-xl bg-gradient-to-r from-emerald-500 to-aqua-500 text-ocean-950 font-bold text-sm shadow-glow-emerald disabled:opacity-50 flex items-center justify-center gap-2"
                      >
                        <span>Continue to Location</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* ---------------- STEP 3: Location ---------------- */}
                {sellerStep === 3 && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                          District <span className="text-cyanGlow">*</span>
                        </label>
                        <select
                          value={sellerDistrict}
                          onChange={(e) => setSellerDistrict(e.target.value as DistrictName)}
                          className="w-full px-3 py-2.5 rounded-xl glass-input text-xs"
                        >
                          <option value="Dakshina Kannada" className="bg-ocean-900">Dakshina Kannada</option>
                          <option value="Udupi" className="bg-ocean-900">Udupi</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                          Taluk <span className="text-cyanGlow">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={sellerTaluk}
                          onChange={(e) => setSellerTaluk(e.target.value)}
                          placeholder="e.g. Mangalore, Ullal, Bantwal, Udupi"
                          className="w-full px-3 py-2.5 rounded-xl glass-input text-xs"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                          Town / City <span className="text-cyanGlow">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={sellerTown}
                          onChange={(e) => setSellerTown(e.target.value)}
                          placeholder="e.g. Mangalore, Manipal, BC Road"
                          className="w-full px-3 py-2.5 rounded-xl glass-input text-xs"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                          Locality / Area <span className="text-cyanGlow">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={sellerLocality}
                          onChange={(e) => setSellerLocality(e.target.value)}
                          placeholder="e.g. Kadri Hills, Bejai, Surathkal"
                          className="w-full px-3 py-2.5 rounded-xl glass-input text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                        Physical Address <span className="text-cyanGlow">*</span>
                      </label>
                      <textarea
                        rows={2}
                        required
                        value={sellerAddress}
                        onChange={(e) => setSellerAddress(e.target.value)}
                        placeholder="Complete farm/shop street address..."
                        className="w-full px-3 py-2.5 rounded-xl glass-input text-xs"
                      />
                    </div>

                    <div className="flex gap-3 pt-4">
                      <button
                        type="button"
                        onClick={() => setSellerStep(2)}
                        className="px-5 py-3.5 rounded-xl bg-ocean-800 text-slate-300 text-sm font-semibold flex items-center gap-1.5"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back</span>
                      </button>
                      <button
                        type="button"
                        disabled={!sellerTaluk.trim() || !sellerAddress.trim()}
                        onClick={() => setSellerStep(4)}
                        className="flex-1 py-3.5 px-5 rounded-xl bg-gradient-to-r from-emerald-500 to-aqua-500 text-ocean-950 font-bold text-sm shadow-glow-emerald disabled:opacity-50 flex items-center justify-center gap-2"
                      >
                        <span>Continue to Services & Socials</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* ---------------- STEP 4: Optional Business Details ---------------- */}
                {sellerStep === 4 && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                          WhatsApp Number (For Direct Enquiries)
                        </label>
                        <input
                          type="tel"
                          value={whatsapp}
                          onChange={(e) => setWhatsapp(e.target.value)}
                          placeholder="e.g. 9845112233"
                          className="w-full px-3 py-2.5 rounded-xl glass-input text-xs"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                          Years of Experience
                        </label>
                        <input
                          type="number"
                          value={yearsExp}
                          onChange={(e) => setYearsExp(Number(e.target.value))}
                          placeholder="e.g. 5"
                          className="w-full px-3 py-2.5 rounded-xl glass-input text-xs"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                          Instagram Handle (Optional)
                        </label>
                        <input
                          type="text"
                          value={instagram}
                          onChange={(e) => setInstagram(e.target.value)}
                          placeholder="@kudla_guppy_farm"
                          className="w-full px-3 py-2.5 rounded-xl glass-input text-xs"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                          GST / PAN / Reg (Optional)
                        </label>
                        <input
                          type="text"
                          value={gstNumber}
                          onChange={(e) => setGstNumber(e.target.value)}
                          placeholder="GSTIN or PAN"
                          className="w-full px-3 py-2.5 rounded-xl glass-input text-xs"
                        />
                      </div>
                    </div>

                    {/* Pickup & Delivery Availability */}
                    <div className="p-3.5 rounded-xl bg-ocean-900/60 border border-ocean-700/60 space-y-2.5">
                      <span className="text-xs font-bold text-white block">Logistics & Services</span>
                      
                      <div className="flex flex-wrap gap-4 text-xs text-slate-300">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={pickupAvailable}
                            onChange={(e) => setPickupAvailable(e.target.checked)}
                            className="rounded border-aqua-500/40 text-aqua-500 focus:ring-0"
                          />
                          <span>Farm / Store Pickup Available</span>
                        </label>

                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={deliveryAvailable}
                            onChange={(e) => setDeliveryAvailable(e.target.checked)}
                            className="rounded border-aqua-500/40 text-aqua-500 focus:ring-0"
                          />
                          <span>Local Delivery Available</span>
                        </label>
                      </div>
                    </div>

                    <div className="flex gap-3 pt-4">
                      <button
                        type="button"
                        onClick={() => setSellerStep(3)}
                        className="px-5 py-3.5 rounded-xl bg-ocean-800 text-slate-300 text-sm font-semibold flex items-center gap-1.5"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSellerStep(5)}
                        className="flex-1 py-3.5 px-5 rounded-xl bg-gradient-to-r from-emerald-500 to-aqua-500 text-ocean-950 font-bold text-sm shadow-glow-emerald flex items-center justify-center gap-2"
                      >
                        <span>Continue to Photo & Review</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* ---------------- STEP 5: Photo & Review Application ---------------- */}
                {sellerStep === 5 && (
                  <div className="space-y-5">
                    {/* Photo Upload */}
                    <div>
                      <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                        Farm / Shop / Aquarium Photo
                      </label>
                      
                      <div className="flex items-center gap-4">
                        <div className="w-24 h-24 rounded-2xl bg-ocean-900 border-2 border-dashed border-aqua-500/40 overflow-hidden flex items-center justify-center flex-shrink-0">
                          {businessImage ? (
                            <img src={businessImage} alt="Farm" className="w-full h-full object-cover" />
                          ) : (
                            <Store className="w-8 h-8 text-slate-500" />
                          )}
                        </div>

                        <div className="flex-1 space-y-1.5">
                          <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-ocean-800 hover:bg-ocean-750 border border-aqua-500/40 text-cyanGlow text-xs font-semibold cursor-pointer">
                            <Upload className="w-4 h-4" />
                            <span>{isUploadingImage ? 'Processing...' : 'Upload Farm / Shop Photo'}</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleImageUpload}
                              className="hidden"
                              disabled={isUploadingImage}
                            />
                          </label>
                          <p className="text-[10px] text-slate-400">JPG, PNG, or WebP. Max 5MB.</p>
                        </div>
                      </div>
                    </div>

                    {/* Application Review Summary */}
                    <div className="p-4 rounded-2xl bg-ocean-950/80 border border-emerald-500/30 space-y-2 text-xs">
                      <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                        <FileCheck className="w-4 h-4" />
                        <span>Application Summary</span>
                      </div>
                      <p><strong className="text-white">Business:</strong> {businessName}</p>
                      <p><strong className="text-white">Category:</strong> {SELLER_TYPE_LABELS[sellerType]}</p>
                      <p><strong className="text-white">Location:</strong> {sellerLocality}, {sellerTaluk} ({sellerDistrict})</p>
                      <p><strong className="text-white">Contact:</strong> +91 {phone} • {email}</p>
                      
                      <div className="pt-2 text-[11px] text-amber-300/90 border-t border-ocean-800">
                        ℹ️ In Step 2, you will verify your mobile number. Upon verification, your application is submitted with <strong className="text-amber-400">PENDING</strong> status for admin review.
                      </div>
                    </div>

                    <div className="flex gap-3 pt-4">
                      <button
                        type="button"
                        onClick={() => setSellerStep(4)}
                        className="px-5 py-3.5 rounded-xl bg-ocean-800 text-slate-300 text-sm font-semibold flex items-center gap-1.5"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back</span>
                      </button>
                      
                      <button
                        type="button"
                        disabled={isSendingOtp}
                        onClick={handleSellerInitiateOtp}
                        className="flex-1 py-4 px-5 rounded-xl bg-gradient-to-r from-emerald-500 to-aqua-500 hover:from-emerald-400 hover:to-aqua-400 text-ocean-950 font-bold text-sm shadow-glow-emerald disabled:opacity-50 flex items-center justify-center gap-2"
                      >
                        {isSendingOtp ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            <span>Generating Verification OTP...</span>
                          </>
                        ) : (
                          <>
                            <span>Continue to Phone Verification</span>
                            <ArrowRight className="w-4 h-4" />
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

              </div>
            )}
          </>
        )}

        {/* Switch to Login */}
        <div className="pt-4 border-t border-ocean-800/80 text-center">
          <p className="text-xs text-slate-400">
            Already registered?{' '}
            <Link to="/login" className="text-cyanGlow font-semibold hover:underline">
              Log in here
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
};
