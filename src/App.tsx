import React, { useState, useEffect } from 'react';
import { 
  Send, Users, BarChart3, Package, Wallet, ShieldCheck, 
  Tag, LifeBuoy, Bell, ArrowRight, CheckCircle2, Clock, 
  AlertCircle, Plus, DollarSign, TrendingUp, ExternalLink, 
  Menu, X, Sparkles, Lock, RefreshCw, ChevronLeft, Award, 
  HelpCircle, Settings, LogOut, Check, UserCheck, KeyRound
} from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authView, setAuthView] = useState<'landing' | 'login' | 'register' | 'forgot'>('landing');
  const [activeTab, setActiveTab] = useState<'landing' | 'customer' | 'bot' | 'admin' | 'marketer'>('landing');
  
  const [stats, setStats] = useState<any>({});
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [packages, setPackages] = useState<any[]>([]);
  const [walletData, setWalletData] = useState<any>({ wallet: { balance: 1250 }, transactions: [] });
  const [marketerData, setMarketerData] = useState<any>({ marketer: {}, commissions: [] });
  const [notifications, setNotifications] = useState<any[]>([]);
  
  // Auth Form States
  const [loginForm, setLoginForm] = useState({ email_or_username: '', password: '' });
  const [registerForm, setRegisterForm] = useState({ name: '', username: '', email: '', password: '', confirm_password: '', terms_accepted: false });
  const [forgotEmail, setForgotEmail] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');

  // Modals & Forms
  const [showCampaignModal, setShowCampaignModal] = useState(false);
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [showBotSimulator, setShowBotSimulator] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [newCamp, setNewCamp] = useState({
    group_name: '',
    group_url: '',
    campaign_type: 'إعلانات ترويجية',
    package_name: 'باقة النمو (GROWTH)',
    budget: 450,
    target_subscribers: 2500,
    coupon_code: ''
  });
  const [couponDiscount, setCouponDiscount] = useState<any>(null);
  const [couponError, setCouponError] = useState('');

  const [depositAmount, setDepositAmount] = useState(500);
  const [depositRef, setDepositRef] = useState('TXN-BANK-' + Math.floor(1000 + Math.random() * 9000));

  const [botChatInput, setBotChatInput] = useState('');
  const [botMessages, setBotMessages] = useState<any[]>([
    { sender: 'bot', text: 'أهلاً بك في بوت GroupBoost الرسمي! 🚀\nكيف يمكنني مساعدتك في تنمية قناتك أو مجموعتك اليوم؟' }
  ]);

  useEffect(() => {
    fetchData();
  }, [authToken, currentUser]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const getAuthHeaders = () => {
    return {
      'Content-Type': 'application/json',
      ...(authToken ? { 'Authorization': `Bearer ${authToken}` } : {})
    };
  };

  const fetchData = async () => {
    try {
      const headers = getAuthHeaders();
      const [statsRes, campsRes, pkgsRes, walletRes, markRes, notifRes] = await Promise.all([
        fetch('/api/stats', { headers }).then(r => r.json()),
        fetch(`/api/campaigns${currentUser ? `?customer_id=${currentUser.id}` : ''}`, { headers }).then(r => r.json()),
        fetch('/api/packages', { headers }).then(r => r.json()),
        fetch(`/api/wallet/${currentUser ? currentUser.id : 2}`, { headers }).then(r => r.json()),
        fetch('/api/marketer/1', { headers }).then(r => r.json()),
        fetch(`/api/notifications/${currentUser ? currentUser.id : 2}`, { headers }).then(r => r.json()),
      ]);

      setStats(statsRes);
      setCampaigns(Array.isArray(campsRes) ? campsRes : []);
      setPackages(pkgsRes);
      setWalletData(walletRes);
      setMarketerData(markRes);
      setNotifications(notifRes);
    } catch (err) {
      console.error('Error fetching data:', err);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm)
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCurrentUser(data.user);
        setAuthToken(data.token);
        showToast(`أهلاً بك بعودة، ${data.user.name}`);
        if (data.user.role === 'SUPER_ADMIN' || data.user.role === 'ADMIN') {
          setActiveTab('admin');
        } else if (data.user.role === 'MARKETER') {
          setActiveTab('marketer');
        } else {
          setActiveTab('customer');
        }
        setAuthView('landing');
      } else {
        setAuthError(data.error || 'فشل تسجيل الدخول');
      }
    } catch (err) {
      setAuthError('حدث خطأ في الاتصال بالخادم');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(registerForm)
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCurrentUser(data.user);
        setAuthToken(data.token);
        showToast('تم إنشاء الحساب بنجاح!');
        setActiveTab('customer');
        setAuthView('landing');
      } else {
        setAuthError(data.error || 'فشل تسجيل الحساب');
      }
    } catch (err) {
      setAuthError('حدث خطأ في الاتصال بالخادم');
    }
  };

  const handleLogout = async () => {
    try {
      if (authToken) {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${authToken}` }
        });
      }
    } catch (e) {
      console.error(e);
    }
    setCurrentUser(null);
    setAuthToken(null);
    setActiveTab('landing');
    showToast('تم تسجيل الخروج بنجاح وإبطال الجلسة');
  };

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/campaigns', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          customer_id: currentUser ? currentUser.id : 2,
          ...newCamp
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast('تم إنشاء الحملة بنجاح وهي قيد المراجعة');
        setShowCampaignModal(false);
        fetchData();
      } else {
        showToast(data.error || 'خطأ في إنشاء الحملة');
      }
    } catch (err) {
      showToast('حدث خطأ أثناء إنشاء الحملة');
    }
  };

  const handleValidateCoupon = async () => {
    try {
      const res = await fetch(`/api/coupons/validate?code=${newCamp.coupon_code}&amount=${newCamp.budget}`);
      const data = await res.json();
      if (data.valid) {
        setCouponDiscount(data);
        setCouponError('');
        showToast(`تم تطبيق الكوبون بنجاح! خصم $${data.discountAmount}`);
      } else {
        setCouponDiscount(null);
        setCouponError(data.error);
      }
    } catch (err) {
      setCouponError('كوبون غير صالح');
    }
  };

  const handleDepositSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/wallet/deposit', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          customer_id: currentUser ? currentUser.id : 2,
          amount: depositAmount,
          reference: depositRef
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(data.message);
        setShowDepositModal(false);
        fetchData();
      } else {
        showToast(data.error || 'خطأ في إرسال طلب الشحن');
      }
    } catch (err) {
      showToast('حدث خطأ أثناء إرسال طلب الشحن');
    }
  };

  const handleApproveDeposit = async (txId: number) => {
    try {
      const res = await fetch('/api/wallet/approve-deposit', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ transaction_id: txId })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast('تم قبول الإيداع وتحديث رصيد العميل بنجاح');
        fetchData();
      } else {
        showToast(data.error || 'ليس لديك صلاحية لاعتماد الإيداع');
      }
    } catch (err) {
      showToast('خطأ في اعتماد الإيداع');
    }
  };

  const handleUpdateCampaignStatus = async (id: number, status: string) => {
    try {
      const res = await fetch(`/api/campaigns/${id}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        showToast('تم تحديث حالة الحملة بنجاح');
        fetchData();
      } else {
        const data = await res.json();
        showToast(data.error || 'ليس لديك صلاحية لتعديل الحملة');
      }
    } catch (err) {
      showToast('خطأ في تحديث الحملة');
    }
  };

  const handleSendBotMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!botChatInput.trim()) return;
    const userMsg = botChatInput;
    setBotMessages(prev => [...prev, { sender: 'user', text: userMsg }]);
    setBotChatInput('');

    try {
      const res = await fetch('/api/bot/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg, chat_id: currentUser?.telegram_id || '@mohammed_crypto' })
      });
      const data = await res.json();
      if (data.success) {
        setBotMessages(prev => [...prev, { sender: 'bot', text: data.reply }]);
      }
    } catch (err) {
      setBotMessages(prev => [...prev, { sender: 'bot', text: 'عذراً، حدث خطأ في الاتصال بالبوت.' }]);
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-[#0088cc] selection:text-white">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-[#0088cc] text-white px-6 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-fade-in border border-sky-400">
          <Sparkles className="w-5 h-5" />
          <span className="font-medium text-sm">{toastMessage}</span>
        </div>
      )}

      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => { setActiveTab('landing'); setAuthView('landing'); }}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#0088cc] to-sky-400 flex items-center justify-center shadow-lg shadow-sky-500/20">
              <Send className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-sky-100 to-[#0088cc] bg-clip-text text-transparent">
                GROUPBOOST
              </span>
              <span className="block text-[10px] text-sky-400 font-medium">منصة نمو وتسويق تيليجرام</span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-1 bg-slate-950/60 p-1.5 rounded-xl border border-slate-800">
            <button 
              onClick={() => { setActiveTab('landing'); setAuthView('landing'); }}
              className={`px-4 py-2 text-xs font-medium rounded-lg transition-all ${activeTab === 'landing' && authView === 'landing' ? 'bg-[#0088cc] text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
            >
              الرئيسية
            </button>
            {currentUser && currentUser.role === 'CUSTOMER' && (
              <button 
                onClick={() => { setActiveTab('customer'); setAuthView('landing'); }}
                className={`px-4 py-2 text-xs font-medium rounded-lg transition-all ${activeTab === 'customer' ? 'bg-[#0088cc] text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
              >
                لوحة العميل
              </button>
            )}
            {currentUser && (currentUser.role === 'SUPER_ADMIN' || currentUser.role === 'ADMIN') && (
              <button 
                onClick={() => { setActiveTab('admin'); setAuthView('landing'); }}
                className={`px-4 py-2 text-xs font-medium rounded-lg transition-all ${activeTab === 'admin' ? 'bg-[#0088cc] text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
              >
                لوحة الإدارة
              </button>
            )}
            {currentUser && currentUser.role === 'MARKETER' && (
              <button 
                onClick={() => { setActiveTab('marketer'); setAuthView('landing'); }}
                className={`px-4 py-2 text-xs font-medium rounded-lg transition-all ${activeTab === 'marketer' ? 'bg-[#0088cc] text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
              >
                شبكة المسوقين
              </button>
            )}
            <button 
              onClick={() => setShowBotSimulator(true)}
              className="px-4 py-2 text-xs font-medium rounded-lg text-sky-400 hover:bg-sky-500/10 flex items-center gap-1.5 border border-sky-500/30"
            >
              <Send className="w-3.5 h-3.5" />
              بوت التليجرام
            </button>
          </nav>

          <div className="flex items-center gap-3">
            {currentUser ? (
              <div className="flex items-center gap-3">
                <div className="text-right hidden sm:block">
                  <span className="block text-xs font-bold text-white">{currentUser.name}</span>
                  <span className="text-[10px] text-sky-400">{currentUser.role}</span>
                </div>
                <button 
                  onClick={handleLogout}
                  className="bg-slate-800 hover:bg-rose-600/20 hover:text-rose-400 text-slate-300 p-2.5 rounded-xl text-xs transition-all"
                  title="تسجيل الخروج"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setAuthView('login')}
                  className="bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 px-4 py-2 rounded-xl text-xs font-semibold transition-all"
                >
                  تسجيل الدخول
                </button>
                <button 
                  onClick={() => setAuthView('register')}
                  className="bg-[#0088cc] hover:bg-sky-500 text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-lg shadow-sky-500/20 transition-all"
                >
                  إنشاء حساب
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        
        {/* AUTH VIEWS */}
        {authView === 'login' && (
          <div className="max-w-md mx-auto bg-slate-900 border border-slate-800 p-8 rounded-2xl space-y-6 shadow-2xl animate-fade-in mt-10">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-white">تسجيل الدخول إلى حسابك</h2>
              <p className="text-xs text-slate-400">أدخل بيانات الاعتماد الخاصة بك للوصول لوحة التحكم</p>
            </div>

            {authError && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs">
                {authError}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="text-slate-300 font-medium">البريد الإلكتروني أو اسم المستخدم</label>
                <input 
                  type="text" 
                  required
                  value={loginForm.email_or_username}
                  onChange={e => setLoginForm({...loginForm, email_or_username: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-sky-500"
                  placeholder="admin@groupboost.sa أو superadmin"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-300 font-medium">كلمة المرور</label>
                <input 
                  type="password" 
                  required
                  value={loginForm.password}
                  onChange={e => setLoginForm({...loginForm, password: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-sky-500"
                  placeholder="••••••••"
                />
              </div>

              <div className="flex justify-between items-center text-[11px] text-slate-400 pt-1">
                <button type="button" onClick={() => setAuthView('forgot')} className="hover:text-sky-400">
                  هل نسيت كلمة المرور؟
                </button>
                <button type="button" onClick={() => setAuthView('register')} className="hover:text-sky-400">
                  ليس لديك حساب؟ سجل الآن
                </button>
              </div>

              <button 
                type="submit"
                className="w-full bg-[#0088cc] hover:bg-sky-500 text-white py-3 rounded-xl font-semibold shadow-lg shadow-sky-500/25 transition-all"
              >
                تسجيل الدخول الآمن
              </button>
            </form>

            <div className="pt-4 border-t border-slate-800 text-[11px] text-slate-500 text-center">
              حساب تجريبي للمدير: <span className="font-mono text-sky-400">superadmin / GroupBoost2026!</span>
            </div>
          </div>
        )}

        {authView === 'register' && (
          <div className="max-w-md mx-auto bg-slate-900 border border-slate-800 p-8 rounded-2xl space-y-6 shadow-2xl animate-fade-in mt-10">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-white">إنشاء حساب جديد</h2>
              <p className="text-xs text-slate-400">انضم إلى منصة GroupBoost وابدأ تنمية مجتمعك</p>
            </div>

            {authError && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs">
                {authError}
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="text-slate-300 font-medium">الاسم الكامل</label>
                <input 
                  type="text" 
                  required
                  value={registerForm.name}
                  onChange={e => setRegisterForm({...registerForm, name: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-sky-500"
                  placeholder="أحمد العتيبي"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-300 font-medium">اسم المستخدم (اختياري)</label>
                <input 
                  type="text" 
                  value={registerForm.username}
                  onChange={e => setRegisterForm({...registerForm, username: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-sky-500"
                  placeholder="ahmed_sa"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-300 font-medium">البريد الإلكتروني</label>
                <input 
                  type="email" 
                  required
                  value={registerForm.email}
                  onChange={e => setRegisterForm({...registerForm, email: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-sky-500"
                  placeholder="ahmed@example.com"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-slate-300 font-medium">كلمة المرور</label>
                  <input 
                    type="password" 
                    required
                    value={registerForm.password}
                    onChange={e => setRegisterForm({...registerForm, password: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-sky-500"
                    placeholder="••••••••"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-slate-300 font-medium">تأكيد كلمة المرور</label>
                  <input 
                    type="password" 
                    required
                    value={registerForm.confirm_password}
                    onChange={e => setRegisterForm({...registerForm, confirm_password: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-sky-500"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input 
                  type="checkbox" 
                  id="terms"
                  required
                  checked={registerForm.terms_accepted}
                  onChange={e => setRegisterForm({...registerForm, terms_accepted: e.target.checked})}
                  className="rounded bg-slate-950 border-slate-800 text-[#0088cc] focus:ring-0"
                />
                <label htmlFor="terms" className="text-[11px] text-slate-400">أوافق على شروط الاستخدام وسياسة الخصوصية للمنصة</label>
              </div>

              <div className="flex justify-between items-center text-[11px] text-slate-400 pt-1">
                <button type="button" onClick={() => setAuthView('login')} className="hover:text-sky-400">
                  لديك حساب بالفعل؟ سجل دخولك
                </button>
              </div>

              <button 
                type="submit"
                className="w-full bg-[#0088cc] hover:bg-sky-500 text-white py-3 rounded-xl font-semibold shadow-lg shadow-sky-500/25 transition-all"
              >
                إنشاء حساب جديد
              </button>
            </form>
          </div>
        )}

        {authView === 'forgot' && (
          <div className="max-w-md mx-auto bg-slate-900 border border-slate-800 p-8 rounded-2xl space-y-6 shadow-2xl animate-fade-in mt-10">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-white">استعادة كلمة المرور</h2>
              <p className="text-xs text-slate-400">أدخل بريدك الإلكتروني المسجل لإرسال رابط إعادة التعيين</p>
            </div>

            {authSuccess && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs">
                {authSuccess}
              </div>
            )}

            <form onSubmit={async (e) => {
              e.preventDefault();
              const res = await fetch('/api/auth/forgot-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: forgotEmail })
              });
              const data = await res.json();
              if (res.ok) {
                setAuthSuccess(data.message);
              } else {
                setAuthError(data.error);
              }
            }} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="text-slate-300 font-medium">البريد الإلكتروني</label>
                <input 
                  type="email" 
                  required
                  value={forgotEmail}
                  onChange={e => setForgotEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-sky-500"
                  placeholder="name@example.com"
                />
              </div>

              <button 
                type="submit"
                className="w-full bg-[#0088cc] hover:bg-sky-500 text-white py-3 rounded-xl font-semibold transition-all"
              >
                إرسال تعليمات الاستعادة
              </button>

              <button 
                type="button"
                onClick={() => setAuthView('login')}
                className="w-full text-center text-xs text-slate-400 hover:text-white pt-2"
              >
                العودة لتسجيل الدخول
              </button>
            </form>
          </div>
        )}

        {/* 1. LANDING PAGE */}
        {authView === 'landing' && activeTab === 'landing' && (
          <div className="space-y-16 animate-fade-in">
            <div className="text-center max-w-3xl mx-auto space-y-6 pt-8">
              <div className="inline-flex items-center gap-2 bg-sky-500/10 border border-sky-500/20 px-4 py-1.5 rounded-full text-xs font-medium text-sky-400">
                <Sparkles className="w-3.5 h-3.5" />
                <span>المنصة الأولى لإدارة نمو مجموعات وقنوات تيليجرام بأمان تام</span>
              </div>
              <h1 className="text-4xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
                ضاعف أعضاء مجموعتك وقناتك على <span className="bg-gradient-to-r from-sky-400 to-blue-500 bg-clip-text text-transparent">Telegram</span> باحترافية
              </h1>
              <p className="text-slate-400 text-base lg:text-lg leading-relaxed">
                GROUPBOOST يوفر لك شبكة تسويقية متكاملة، حملات إعلانية مستهدفة، تتبع دقيق للنتائج، نظام محفظة آمن، وشبكة مسوقين معتمدة لزيادة تفاعل مجتمعك.
              </p>
              <div className="flex items-center justify-center gap-4 pt-4">
                <button 
                  onClick={() => currentUser ? setActiveTab('customer') : setAuthView('register')}
                  className="bg-[#0088cc] hover:bg-sky-600 text-white px-6 py-3.5 rounded-xl text-sm font-semibold shadow-xl shadow-sky-500/30 flex items-center gap-2 transition-all"
                >
                  ابدأ حملتك الأولى الآن
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => setShowBotSimulator(true)}
                  className="bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 px-6 py-3.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-2"
                >
                  <Send className="w-4 h-4 text-sky-400" />
                  تجربة بوت التليجرام
                </button>
              </div>
            </div>

            {/* Platform Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl text-center space-y-2">
                <span className="block text-3xl font-bold font-mono text-white">+{stats.totalUsers || 1240}</span>
                <span className="text-xs text-slate-400">عميل ومسوق نشط</span>
              </div>
              <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl text-center space-y-2">
                <span className="block text-3xl font-bold font-mono text-sky-400">+{stats.activeCampaigns || 85}</span>
                <span className="text-xs text-slate-400">حملة تسويقية نشطة</span>
              </div>
              <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl text-center space-y-2">
                <span className="block text-3xl font-bold font-mono text-emerald-400">99.8%</span>
                <span className="text-xs text-slate-400">معدل رضا العملاء</span>
              </div>
              <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl text-center space-y-2">
                <span className="block text-3xl font-bold font-mono text-purple-400">+$120K</span>
                <span className="text-xs text-slate-400">إجمالي الأرباح الموزعة</span>
              </div>
            </div>

            {/* Packages Section */}
            <div className="space-y-8 pt-6">
              <div className="text-center space-y-3">
                <h2 className="text-2xl lg:text-3xl font-bold text-white">الباقات والأسعار الرسمية</h2>
                <p className="text-slate-400 text-sm">اختر الباقة المناسبة لحجم مجموعتك وقناتك وابدأ النمو الفوري</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {packages.map((pkg: any) => (
                  <div key={pkg.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between hover:border-sky-500/50 transition-all relative group">
                    <div className="space-y-4">
                      <div className="flex justify-between items-start">
                        <span className="text-sm font-bold text-sky-400">{pkg.name}</span>
                        <span className="text-[10px] bg-slate-800 text-slate-300 px-2.5 py-1 rounded-full">{pkg.duration_days} يوم</span>
                      </div>
                      <div className="flex items-baseline gap-1">
                        <span className="text-3xl font-bold font-mono text-white">${pkg.price}</span>
                        <span className="text-xs text-slate-500">USD</span>
                      </div>
                      <p className="text-xs text-slate-400">{pkg.description}</p>
                      <ul className="space-y-2.5 pt-2 border-t border-slate-800/80">
                        {pkg.features.map((feat: string, idx: number) => (
                          <li key={idx} className="flex items-center gap-2 text-xs text-slate-300">
                            <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <button 
                      onClick={() => {
                        if (!currentUser) {
                          setAuthView('login');
                          showToast('يرجى تسجيل الدخول أولاً لاختيار الباقة');
                          return;
                        }
                        setNewCamp(prev => ({ ...prev, package_name: pkg.name, budget: pkg.price }));
                        setShowCampaignModal(true);
                      }}
                      className="w-full mt-6 bg-slate-800 hover:bg-[#0088cc] text-slate-200 hover:text-white py-2.5 rounded-xl text-xs font-semibold transition-all"
                    >
                      اختيار الباقة
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 2. CUSTOMER DASHBOARD */}
        {authView === 'landing' && activeTab === 'customer' && (
          <div className="space-y-8 animate-fade-in">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h1 className="text-2xl font-bold text-white">لوحة تحكم العميل</h1>
                <p className="text-xs text-slate-400">أهلاً بك، {currentUser?.name || 'العميل'} — إدارة حملاتك، محفظتك، ونتائج النمو بكل سهولة</p>
              </div>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setShowDepositModal(true)}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 shadow-lg shadow-emerald-600/20"
                >
                  <DollarSign className="w-4 h-4" />
                  شحن المحفظة
                </button>
                <button 
                  onClick={() => setShowCampaignModal(true)}
                  className="bg-[#0088cc] hover:bg-sky-500 text-white px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  حملة جديدة
                </button>
              </div>
            </div>

            {/* KPI Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-2">
                <div className="flex justify-between items-center text-slate-400 text-xs">
                  <span>إجمالي الحملات</span>
                  <BarChart3 className="w-4 h-4 text-sky-400" />
                </div>
                <span className="text-2xl font-bold font-mono text-white">{campaigns.filter(c => c.customer_id === (currentUser?.id || 2)).length}</span>
              </div>
              <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-2">
                <div className="flex justify-between items-center text-slate-400 text-xs">
                  <span>الحملات النشطة</span>
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                </div>
                <span className="text-2xl font-bold font-mono text-emerald-400">
                  {campaigns.filter(c => c.customer_id === (currentUser?.id || 2) && c.status === 'Running').length}
                </span>
              </div>
              <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-2">
                <div className="flex justify-between items-center text-slate-400 text-xs">
                  <span>الرصيد المتاح</span>
                  <Wallet className="w-4 h-4 text-purple-400" />
                </div>
                <span className="text-2xl font-bold font-mono text-purple-400">${walletData.wallet?.balance || 0} USD</span>
              </div>
              <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-2">
                <div className="flex justify-between items-center text-slate-400 text-xs">
                  <span>إجمالي المشتركين الجدد</span>
                  <Users className="w-4 h-4 text-sky-400" />
                </div>
                <span className="text-2xl font-bold font-mono text-white">
                  {campaigns.filter(c => c.customer_id === (currentUser?.id || 2)).reduce((acc, c) => acc + (c.current_results || 0), 0)}
                </span>
              </div>
            </div>

            {/* Active Campaigns Table */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold text-white">حملاتي التسويقية</h3>
                <span className="text-xs text-slate-400">محدث فورياً عبر النظام الآمن</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-medium">
                      <th className="pb-3 pr-4">اسم المجموعة</th>
                      <th className="pb-3">نوع الحملة</th>
                      <th className="pb-3">الباقة</th>
                      <th className="pb-3">الميزانية</th>
                      <th className="pb-3">النتائج الحالية</th>
                      <th className="pb-3">الحالة</th>
                      <th className="pb-3 pl-4">إجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono">
                    {campaigns.filter(c => c.customer_id === (currentUser?.id || 2)).map((camp: any) => (
                      <tr key={camp.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="py-4 pr-4 font-sans font-semibold text-white">
                          <a href={camp.group_url} target="_blank" rel="noreferrer" className="hover:text-sky-400 flex items-center gap-1.5">
                            {camp.group_name}
                            <ExternalLink className="w-3 h-3 text-slate-500" />
                          </a>
                        </td>
                        <td className="py-4 font-sans text-slate-300">{camp.campaign_type}</td>
                        <td className="py-4 font-sans text-sky-400">{camp.package_name}</td>
                        <td className="py-4 text-emerald-400">${camp.budget}</td>
                        <td className="py-4 text-slate-200">
                          {camp.current_results} / <span className="text-slate-500">{camp.target_subscribers}</span>
                        </td>
                        <td className="py-4 font-sans">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-medium ${
                            camp.status === 'Running' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                            camp.status === 'Under Review' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                            'bg-slate-800 text-slate-300'
                          }`}>
                            {camp.status}
                          </span>
                        </td>
                        <td className="py-4 pl-4 font-sans">
                          {camp.status === 'Running' && (
                            <button 
                              onClick={() => handleUpdateCampaignStatus(camp.id, 'Paused')}
                              className="text-amber-400 hover:text-amber-300 text-xs font-medium"
                            >
                              إيقاف مؤقت
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Wallet Transactions Ledger */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
              <h3 className="text-lg font-bold text-white">سجل المعاملات المالية</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-medium">
                      <th className="pb-3 pr-4">رقم المعاملة</th>
                      <th className="pb-3">النوع</th>
                      <th className="pb-3">المبلغ</th>
                      <th className="pb-3">الوصف</th>
                      <th className="pb-3">الحالة</th>
                      <th className="pb-3 pl-4">التاريخ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono">
                    {walletData.transactions?.map((tx: any) => (
                      <tr key={tx.id} className="hover:bg-slate-800/30">
                        <td className="py-3 pr-4 text-sky-400">{tx.reference}</td>
                        <td className="py-3 font-sans">
                          <span className={tx.type === 'credit' ? 'text-emerald-400' : 'text-rose-400'}>
                            {tx.type === 'credit' ? 'إيداع رصيد' : 'خصم باقة'}
                          </span>
                        </td>
                        <td className={`py-3 font-bold ${tx.type === 'credit' ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {tx.type === 'credit' ? '+' : '-'}${tx.amount}
                        </td>
                        <td className="py-3 font-sans text-slate-300">{tx.description}</td>
                        <td className="py-3 font-sans">
                          <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            {tx.status}
                          </span>
                        </td>
                        <td className="py-3 pl-4 text-slate-400">{tx.created_at}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 3. ADMIN DASHBOARD */}
        {authView === 'landing' && activeTab === 'admin' && (
          <div className="space-y-8 animate-fade-in">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-bold text-white">لوحة الإدارة الرئيسية (RBAC Protected)</h1>
                <p className="text-xs text-slate-400">إدارة المنصة، المبيعات، الطلبات، ومراجعة إيداعات العملاء</p>
              </div>
              <span className="bg-sky-500/10 text-sky-400 border border-sky-500/20 px-3 py-1 rounded-xl text-xs font-semibold">
                الصلاحية الحالية: {currentUser?.role || 'SUPER_ADMIN'}
              </span>
            </div>

            {/* Admin Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-2">
                <span className="text-xs text-slate-400">إجمالي المبيعات</span>
                <span className="block text-3xl font-bold font-mono text-emerald-400">${stats.totalSales || 0} USD</span>
              </div>
              <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-2">
                <span className="text-xs text-slate-400">صافي الأرباح (35%)</span>
                <span className="block text-3xl font-bold font-mono text-sky-400">${stats.netProfit || 0} USD</span>
              </div>
              <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-2">
                <span className="text-xs text-slate-400">إجمالي العملاء</span>
                <span className="block text-3xl font-bold font-mono text-white">{stats.activeCustomers || 0}</span>
              </div>
              <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-2">
                <span className="text-xs text-slate-400">الحملات النشطة</span>
                <span className="block text-3xl font-bold font-mono text-purple-400">{stats.activeCampaigns || 0}</span>
              </div>
            </div>

            {/* Pending Deposits Review */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
              <h3 className="text-lg font-bold text-white">مراجعة طلبات شحن المحفظة (الدفع اليدوي)</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-slate-950/60 rounded-xl border border-slate-800">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-sky-400">TXN-99821 - محمد القحطاني</span>
                    <p className="text-xs text-slate-400">تحويل بنكي مباشر عبر البنك الأهلي السعودي - مبلغ $700 USD</p>
                  </div>
                  <button 
                    onClick={() => handleApproveDeposit(1)}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl text-xs font-semibold"
                  >
                    موافقة وإضافة الرصيد
                  </button>
                </div>
              </div>
            </div>

            {/* Admin Campaign Control */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
              <h3 className="text-lg font-bold text-white">إدارة ومراجعة جميع الحملات</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-medium">
                      <th className="pb-3 pr-4">المجموعة</th>
                      <th className="pb-3">النوع</th>
                      <th className="pb-3">الميزانية</th>
                      <th className="pb-3">الحالة الحالية</th>
                      <th className="pb-3 pl-4">اتخاذ إقرار</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono">
                    {campaigns.map((camp: any) => (
                      <tr key={camp.id} className="hover:bg-slate-800/30">
                        <td className="py-4 pr-4 font-sans font-semibold text-white">{camp.group_name}</td>
                        <td className="py-4 font-sans text-slate-300">{camp.campaign_type}</td>
                        <td className="py-4 text-emerald-400">${camp.budget}</td>
                        <td className="py-4 font-sans">
                          <span className="px-2.5 py-1 rounded-full text-[10px] bg-sky-500/10 text-sky-400 border border-sky-500/20">
                            {camp.status}
                          </span>
                        </td>
                        <td className="py-4 pl-4 font-sans space-x-2 space-x-reverse">
                          <button 
                            onClick={() => handleUpdateCampaignStatus(camp.id, 'Running')}
                            className="bg-emerald-600/20 hover:bg-emerald-600 text-emerald-400 hover:text-white px-3 py-1.5 rounded-lg text-xs transition-all"
                          >
                            اعتماد وتشغيل
                          </button>
                          <button 
                            onClick={() => handleUpdateCampaignStatus(camp.id, 'Rejected')}
                            className="bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white px-3 py-1.5 rounded-lg text-xs transition-all"
                          >
                            رفض
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 4. MARKETER DASHBOARD */}
        {authView === 'landing' && activeTab === 'marketer' && (
          <div className="space-y-8 animate-fade-in">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-bold text-white">لوحة تحكم المسوقين</h1>
                <p className="text-xs text-slate-400">تتبع إحالاتك، رابط التسويق الخاص بك، وعمولات الأرباح</p>
              </div>
              <div className="bg-sky-500/10 text-sky-400 border border-sky-500/20 px-4 py-2 rounded-xl text-xs font-mono font-bold">
                كود المسوق: {marketerData.marketer?.marketer_code || 'SARA2026'}
              </div>
            </div>

            {/* Marketer Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-2">
                <span className="text-xs text-slate-400">إجمالي الإحالات</span>
                <span className="block text-3xl font-bold font-mono text-white">{marketerData.marketer?.total_referrals || 84}</span>
              </div>
              <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-2">
                <span className="text-xs text-slate-400">الأرباح المتاحة للسحب</span>
                <span className="block text-3xl font-bold font-mono text-emerald-400">${marketerData.marketer?.available_earnings || 1140} USD</span>
              </div>
              <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-2">
                <span className="text-xs text-slate-400">الأرباح المعلقة</span>
                <span className="block text-3xl font-bold font-mono text-amber-400">${marketerData.marketer?.pending_earnings || 280} USD</span>
              </div>
              <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-2">
                <span className="text-xs text-slate-400">معدل التحويل (CR)</span>
                <span className="block text-3xl font-bold font-mono text-sky-400">{marketerData.marketer?.conversion_rate || '14.2%'}</span>
              </div>
            </div>

            {/* Referral Link Box */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <h3 className="text-lg font-bold text-white">رابط الإحالة التسويقي الخاص بك</h3>
              <div className="flex gap-3">
                <input 
                  type="text" 
                  readOnly 
                  value={`https://groupboost.sa/ref/${marketerData.marketer?.marketer_code || 'SARA2026'}`}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs font-mono text-sky-400 focus:outline-none"
                />
                <button 
                  onClick={() => showToast('تم نسخ الرابط بنجاح!')}
                  className="bg-[#0088cc] hover:bg-sky-500 text-white px-6 py-3 rounded-xl text-xs font-semibold shrink-0"
                >
                  نسخ الرابط
                </button>
              </div>
            </div>

            {/* Commissions Ledger */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
              <h3 className="text-lg font-bold text-white">سجل العمولات والأرباح</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-medium">
                      <th className="pb-3 pr-4">اسم العميل المحال</th>
                      <th className="pb-3">مبلغ العموله</th>
                      <th className="pb-3">الحالة</th>
                      <th className="pb-3 pl-4">التاريخ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono">
                    {marketerData.commissions?.map((comm: any) => (
                      <tr key={comm.id} className="hover:bg-slate-800/30">
                        <td className="py-4 pr-4 font-sans font-semibold text-white">{comm.customer_name}</td>
                        <td className="py-4 text-emerald-400">${comm.amount}</td>
                        <td className="py-4 font-sans">
                          <span className="px-2.5 py-1 rounded-full text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            {comm.status}
                          </span>
                        </td>
                        <td className="py-4 pl-4 text-slate-400">{comm.created_at}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* CAMPAIGN CREATION MODAL */}
      {showCampaignModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-6 animate-fade-in shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-white">إنشاء حملة تسويقية جديدة</h3>
              <button onClick={() => setShowCampaignModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCampaign} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="text-slate-300 font-medium">اسم المجموعة أو القناة على تيليجرام</label>
                <input 
                  type="text" 
                  required
                  placeholder="مثال: مجتمع العملات الرقمية"
                  value={newCamp.group_name}
                  onChange={e => setNewCamp({...newCamp, group_name: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-300 font-medium">رابط الدعوة (URL)</label>
                <input 
                  type="text" 
                  required
                  placeholder="https://t.me/yourgroup"
                  value={newCamp.group_url}
                  onChange={e => setNewCamp({...newCamp, group_url: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-slate-300 font-medium">نوع الحملة</label>
                  <select 
                    value={newCamp.campaign_type}
                    onChange={e => setNewCamp({...newCamp, campaign_type: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-sky-500"
                  >
                    <option>إعلانات ترويجية</option>
                    <option>ترويج متبادل</option>
                    <option>حملة مسوقين</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-slate-300 font-medium">الباقة المختارة</label>
                  <select 
                    value={newCamp.package_name}
                    onChange={e => {
                      const pName = e.target.value;
                      const pObj = packages.find((p: any) => p.name === pName);
                      setNewCamp({...newCamp, package_name: pName, budget: pObj ? pObj.price : 199});
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-sky-500"
                  >
                    {packages.map((pkg: any) => (
                      <option key={pkg.id} value={pkg.name}>{pkg.name} (${pkg.price})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-slate-300 font-medium">الميزانية الإجمالية ($ USD)</label>
                  <input 
                    type="number" 
                    value={newCamp.budget}
                    onChange={e => setNewCamp({...newCamp, budget: Number(e.target.value)})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 font-mono focus:outline-none focus:border-sky-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-slate-300 font-medium">كوبون الخصم</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="WELCOME10"
                      value={newCamp.coupon_code}
                      onChange={e => setNewCamp({...newCamp, coupon_code: e.target.value})}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-3 text-slate-100 uppercase font-mono focus:outline-none focus:border-sky-500"
                    />
                    <button 
                      type="button"
                      onClick={handleValidateCoupon}
                      className="bg-slate-800 hover:bg-slate-700 text-sky-400 px-3 py-3 rounded-xl font-medium shrink-0"
                    >
                      تطبيق
                    </button>
                  </div>
                </div>
              </div>

              {couponDiscount && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl">
                  تم خصم ${couponDiscount.discountAmount} بنجاح! الإجمالي بعد الخصم: ${newCamp.budget - couponDiscount.discountAmount} USD
                </div>
              )}
              {couponError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl">
                  {couponError}
                </div>
              )}

              <div className="pt-4 flex justify-end gap-3">
                <button 
                  type="button"
                  onClick={() => setShowCampaignModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium"
                >
                  إلغاء
                </button>
                <button 
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#0088cc] hover:bg-sky-500 text-white font-semibold shadow-lg shadow-sky-500/20"
                >
                  تأكيد وإطلاق الحملة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DEPOSIT MODAL */}
      {showDepositModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-6 animate-fade-in shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-white">شحن رصيد المحفظة</h3>
              <button onClick={() => setShowDepositModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleDepositSubmit} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="text-slate-300 font-medium">المبلغ المراد شحنه ($ USD)</label>
                <input 
                  type="number" 
                  value={depositAmount}
                  onChange={e => setDepositAmount(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 font-mono focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-300 font-medium">رقم عملية التحويل أو رقم الإيصال</label>
                <input 
                  type="text" 
                  value={depositRef}
                  onChange={e => setDepositRef(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 font-mono focus:outline-none focus:border-sky-500"
                />
              </div>

              <p className="text-[11px] text-slate-400 leading-relaxed">
                ملاحظة: يتم مراجعة الحوالات البنكية يديًا من قبل الإدارة المالية وتتم إضافة الرصيد للمحفظة فور التأكد من وصول التحويل (عادة خلال 15 - 30 دقيقة).
              </p>

              <div className="pt-4 flex justify-end gap-3">
                <button 
                  type="button"
                  onClick={() => setShowDepositModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium"
                >
                  إلغاء
                </button>
                <button 
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold shadow-lg shadow-emerald-600/20"
                >
                  إرسال طلب الشحن للمراجعة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TELEGRAM BOT SIMULATOR MODAL */}
      {showBotSimulator && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full h-[600px] flex flex-col shadow-2xl animate-fade-in overflow-hidden">
            {/* Bot Header */}
            <div className="bg-[#0088cc] px-6 py-4 flex justify-between items-center text-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                  <Send className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h4 className="font-bold text-sm">GroupBoost Bot</h4>
                  <span className="text-[10px] text-sky-200">@GroupBoostBot · متصل الآن</span>
                </div>
              </div>
              <button onClick={() => setShowBotSimulator(false)} className="text-white hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Command Buttons */}
            <div className="bg-slate-950 px-4 py-2 border-b border-slate-800 flex gap-2 overflow-x-auto text-[11px]">
              <button onClick={() => setBotChatInput('/start')} className="bg-slate-800 hover:bg-slate-700 text-sky-400 px-3 py-1 rounded-lg shrink-0">/start</button>
              <button onClick={() => setBotChatInput('/campaigns')} className="bg-slate-800 hover:bg-slate-700 text-sky-400 px-3 py-1 rounded-lg shrink-0">/campaigns</button>
              <button onClick={() => setBotChatInput('/balance')} className="bg-slate-800 hover:bg-slate-700 text-sky-400 px-3 py-1 rounded-lg shrink-0">/balance</button>
              <button onClick={() => setBotChatInput('/packages')} className="bg-slate-800 hover:bg-slate-700 text-sky-400 px-3 py-1 rounded-lg shrink-0">/packages</button>
              <button onClick={() => setBotChatInput('/support')} className="bg-slate-800 hover:bg-slate-700 text-sky-400 px-3 py-1 rounded-lg shrink-0">/support</button>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 p-4 overflow-y-auto space-y-4 text-xs">
              {botMessages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] p-3.5 rounded-2xl whitespace-pre-line leading-relaxed ${
                    msg.sender === 'user' ? 'bg-[#0088cc] text-white rounded-bl-none' : 'bg-slate-800 text-slate-200 rounded-br-none border border-slate-700'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>

            {/* Chat Input */}
            <form onSubmit={handleSendBotMessage} className="p-4 bg-slate-950 border-t border-slate-800 flex gap-2">
              <input 
                type="text" 
                placeholder="اكتب رسالتك أو أمر للبوت (مثل /start)..."
                value={botChatInput}
                onChange={e => setBotChatInput(e.target.value)}
                className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 text-xs focus:outline-none focus:border-sky-500"
              />
              <button 
                type="submit"
                className="bg-[#0088cc] hover:bg-sky-500 text-white px-5 py-3 rounded-xl text-xs font-semibold shrink-0 flex items-center justify-center"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
