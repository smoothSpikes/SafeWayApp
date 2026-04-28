
import React, { useState, useEffect, useCallback, Suspense, lazy } from 'react';
import { IncidentReport, UserProfile, UserRole, ReportStatus, Language, Notification, IncidentType, Location } from './types';
import { EMERGENCY_CONTACTS } from './constants';
import { backend } from './services/backendService';
import { analytics } from './services/analyticsService';
import { checkRoadClosureIntelligence } from './services/geminiService';
import MapDisplay from './components/MapDisplay';
import RealtimeWeatherTicker from './components/RealtimeWeatherTicker';
import FloatingChatbot from './components/FloatingChatbot';
import ErrorBoundary from './components/ErrorBoundary';
import { translations } from './i18n';
import { 
  ShieldAlert, 
  Map as MapIcon, 
  Plus, 
  Wind, 
  PhoneCall, 
  LogOut, 
  LayoutDashboard, 
  Menu, 
  Bell,
  User as UserIcon,
  Loader2,
  X,
  Navigation
} from 'lucide-react';

const AdminDashboard = lazy(() => import('./components/AdminDashboard'));
const ReportingForm = lazy(() => import('./components/ReportingForm'));
const Auth = lazy(() => import('./components/Auth'));
const ProfileModal = lazy(() => import('./components/ProfileModal'));
const LandingPage = lazy(() => import('./components/LandingPage'));
const PaymentGateway = lazy(() => import('./components/PaymentGateway'));
const NotificationDropdown = lazy(() => import('./components/NotificationDropdown'));
const NotificationDetailModal = lazy(() => import('./components/NotificationDetailModal'));
const WeatherCard = lazy(() => import('./components/WeatherCard'));

const App: React.FC = () => {
  const [view, setView] = useState<'landing' | 'auth' | 'app'>('landing');
  const [language, setLanguage] = useState<Language>('en');
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [reports, setReports] = useState<IncidentReport[]>([]);
  const [selectedReport, setSelectedReport] = useState<IncidentReport | null>(null);
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportLocation, setReportLocation] = useState<Location | null>(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);
  const [showPayment, setShowPayment] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'map' | 'weather' | 'emergency' | 'admin'>('map');
  const [platformIncome, setPlatformIncome] = useState(0);
  const [userLocation, setUserLocation] = useState<string | null>(null);

  const t = translations[language];
  const isRtl = language === 'ar';

  const refreshAppData = useCallback(async (userId?: string) => {
    const id = userId || currentUser?.id;
    if (!id) return;
    try {
      const [n, r, i] = await Promise.all([
        backend.getNotifications(id),
        backend.getReports(),
        backend.getPlatformIncome()
      ]);
      setNotifications(n);
      setReports(r);
      setPlatformIncome(i);
    } catch (err) {
      console.warn("Refresh failed:", err);
    }
  }, [currentUser?.id]);

  const syncRoadIntelligence = useCallback(async () => {
    if (activeTab !== 'map' || view !== 'app') return;
    try {
      const intel = await checkRoadClosureIntelligence();
      if (intel.isClosed && intel.confidence > 0.8) {
        const checkpointId = `official_ai_lockdown_${new Date().toDateString().replace(/\s/g, '_')}`;
        const allReports = await backend.getReports();
        if (!allReports.find(r => r.id === checkpointId)) {
          await backend.saveReport({
            id: checkpointId,
            type: IncidentType.GENDARMERIE_CHECKPOINT,
            description: `OFFICIAL AI ALERT: ${intel.reason} on ${intel.affectedRoute}.`,
            location: { lat: 33.72, lng: -5.15 }, 
            timestamp: Date.now(),
            reporterId: 'system_ai',
            status: ReportStatus.VERIFIED,
            confirmations: 100,
            isVerified: true,
            isOfficial: true
          });
          await refreshAppData();
        }
      }
    } catch (e) { 
      console.warn("AI Sync failed", e);
    }
  }, [activeTab, view, refreshAppData]);

  // Init auth
  useEffect(() => {
    const rememberedUserId = localStorage.getItem('safeway_remembered_user');
    if (rememberedUserId) {
      backend.getUsers().then(users => {
        const user = users.find(u => u.id === rememberedUserId);
        if (user) {
          setCurrentUser(user);
          setLanguage(user.language);
          setView('app');
        }
      });
    }
    
    // Optional: Get user location for weather cards
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          // In a real app, use reverse geocoding to get city name. 
          // For regional demo, we'll assume they are near Fès if in Morocco.
          setUserLocation("Nearby Region");
        },
        () => console.log("Location access denied for climate tab.")
      );
    }
  }, []);

  // Sync effect
  useEffect(() => {
    if (view !== 'app' || !currentUser) return;
    
    refreshAppData(currentUser.id);
    syncRoadIntelligence();

    const dataInterval = setInterval(() => refreshAppData(currentUser.id), 45000);
    const aiInterval = setInterval(() => syncRoadIntelligence(), 1800000); // 30-min AI check

    return () => {
      clearInterval(dataInterval);
      clearInterval(aiInterval);
    };
  }, [view, currentUser?.id, refreshAppData, syncRoadIntelligence]);

  const handleLoginSuccess = useCallback((user: UserProfile) => {
    setCurrentUser(user);
    setLanguage(user.language);
    setView('app');
    analytics.track('auth_success', { userId: user.id });
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('safeway_remembered_user');
    setCurrentUser(null);
    setView('landing');
    setSidebarOpen(false);
  }, []);

  const handleMapClick = useCallback((lat: number, lng: number) => {
    setReportLocation({ lat, lng });
    setShowReportForm(true);
  }, []);

  const isAdmin = currentUser?.role === UserRole.ADMIN;
  const isUserPremium = currentUser?.isPremium || currentUser?.isTrial || false;
  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className={`min-h-screen bg-[#F8FAFC] overflow-x-hidden ${isRtl ? 'text-right' : 'text-left'}`} dir={isRtl ? 'rtl' : 'ltr'}>
      <ErrorBoundary>
        <FloatingChatbot />
      </ErrorBoundary>

      {view === 'landing' && (
        <Suspense fallback={<div className="h-screen flex items-center justify-center"><Loader2 className="w-12 h-12 animate-spin text-blue-600" /></div>}>
          <LandingPage 
            onStart={() => setView('auth')} 
            onLogin={() => setView('auth')} 
            onPremium={() => setView('auth')} 
            language={language} 
            setLanguage={setLanguage} 
          />
        </Suspense>
      )}
      
      {view === 'auth' && (
        <Suspense fallback={<div className="h-screen flex items-center justify-center"><Loader2 className="w-12 h-12 animate-spin text-blue-600" /></div>}>
          <Auth 
            onLogin={handleLoginSuccess} 
            onBack={() => setView('landing')} 
          />
        </Suspense>
      )}

      {view === 'app' && (
        <div className="flex h-screen overflow-hidden">
          {/* Mobile Overlay */}
          {sidebarOpen && (
            <div 
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-md z-[60] lg:hidden animate-in fade-in duration-300"
              onClick={() => setSidebarOpen(false)}
            />
          )}

          {/* Sidebar */}
          <aside className={`fixed inset-y-0 ${isRtl ? 'right-0' : 'left-0'} z-[70] w-80 bg-white shadow-3xl lg:relative lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : (isRtl ? 'translate-x-full' : '-translate-x-full')} transition-transform duration-500 cubic-bezier(0.16, 1, 0.3, 1) flex flex-col p-8 border-r`}>
            <div className="flex items-center justify-between mb-16 lg:mb-20">
              <div className="flex items-center gap-4">
                <div className="bg-blue-600 p-3 rounded-2xl text-white shadow-lg shadow-blue-500/20"><ShieldAlert className="w-7 h-7" /></div>
                <span className="text-slate-900 font-black text-2xl tracking-tighter uppercase">SafeWay</span>
              </div>
              <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-2 text-slate-400 hover:text-slate-900"><X className="w-6 h-6" /></button>
            </div>
            
            <nav className="flex-1 space-y-4">
              <NavButton active={activeTab === 'map'} onClick={() => {setActiveTab('map'); setSidebarOpen(false);}} icon={<MapIcon />} label={t.nav_map} />
              <NavButton active={activeTab === 'weather'} onClick={() => {setActiveTab('weather'); setSidebarOpen(false);}} icon={<Wind />} label={t.nav_weather} />
              <NavButton active={activeTab === 'emergency'} onClick={() => {setActiveTab('emergency'); setSidebarOpen(false);}} icon={<PhoneCall />} label={t.nav_emergency} />
              {isAdmin && (
                <NavButton active={activeTab === 'admin'} onClick={() => {setActiveTab('admin'); setSidebarOpen(false);}} icon={<LayoutDashboard />} label={t.nav_admin} />
              )}
            </nav>

            <div className="mt-auto pt-8 border-t border-slate-100 space-y-6">
              <div className="p-5 bg-slate-50 rounded-3xl border border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Signed in as</p>
                <p className="text-sm font-black text-slate-900 truncate">{currentUser?.name}</p>
              </div>
              <button onClick={handleLogout} className="w-full flex items-center gap-3 px-6 py-4 text-slate-400 hover:text-red-500 font-black text-xs uppercase transition-all hover:bg-red-50 rounded-2xl">
                <LogOut className="w-4 h-4" /> <span>{t.logout}</span>
              </button>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
            <header className="flex-none bg-white/80 backdrop-blur-xl border-b px-4 md:px-12 py-4 md:py-8 flex items-center justify-between z-[45]">
              <div className="flex items-center gap-3 md:gap-6">
                <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-3 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors"><Menu className="w-6 h-6" /></button>
                <h1 className="text-2xl md:text-4xl font-black text-slate-900 tracking-tighter uppercase truncate">{activeTab}</h1>
              </div>
              
              <div className="flex items-center gap-2 md:gap-6">
                <div className="relative">
                  <button onClick={() => setShowNotifications(!showNotifications)} className="p-3 md:p-5 bg-slate-50 rounded-2xl md:rounded-[28px] relative hover:bg-slate-100 transition-all active:scale-95">
                    <Bell className="w-6 h-6 text-slate-400" />
                    {unreadCount > 0 && <span className="absolute top-4 right-4 md:top-5 md:right-5 w-3 h-3 bg-red-500 border-2 border-white rounded-full"></span>}
                  </button>
                  {showNotifications && (
                    <Suspense fallback={null}>
                      <NotificationDropdown 
                        notifications={notifications} 
                        onClose={() => setShowNotifications(false)} 
                        onSelectNotification={(n) => {setSelectedNotification(n); setShowNotifications(false);}} 
                        isRtl={isRtl} 
                      />
                    </Suspense>
                  )}
                </div>
                <button onClick={() => setShowProfileModal(true)} className="p-3 md:p-5 bg-slate-50 rounded-2xl md:rounded-[28px] hover:bg-slate-100 transition-all active:scale-95">
                  <UserIcon className="w-6 h-6 text-slate-400" />
                </button>
                <button onClick={() => { setReportLocation(null); setShowReportForm(true); }} className="bg-blue-600 text-white px-4 py-3 md:px-10 md:py-5 rounded-2xl md:rounded-[32px] font-black shadow-2xl shadow-blue-500/30 flex items-center gap-3 hover:bg-blue-700 hover:-translate-y-1 transition-all active:scale-95 text-sm md:text-base">
                  <Plus className="w-5 h-5 md:w-6 md:h-6" /> <span className="hidden md:inline">{t.report_btn}</span>
                </button>
              </div>
            </header>

            <div className="flex-1 overflow-y-auto p-4 md:p-12 custom-scrollbar bg-slate-50/30">
              <div className="max-w-[1600px] mx-auto space-y-8 md:space-y-16 reveal">
                {activeTab === 'map' && (
                  <MapDisplay 
                    reports={reports} 
                    onMapClick={handleMapClick} 
                    onConfirm={async (id) => {await backend.confirmIncident(id); await refreshAppData();}} 
                    selectedReport={selectedReport} 
                    onSelectReport={setSelectedReport} 
                    isRtl={isRtl} 
                  />
                )}
                
                {activeTab === 'weather' && (
                  <div className="space-y-8 md:space-y-12 animate-in fade-in duration-700">
                    <RealtimeWeatherTicker />
                    <div className="grid grid-cols-1 2xl:grid-cols-2 gap-8 md:gap-12">
                      <WeatherCard 
                        location={currentUser?.defaultRegion || "Fès"} 
                        isPremium={isUserPremium} 
                        onSetDefault={async (r) => {
                          const updated = await backend.updateUserProfile(currentUser!.id, { defaultRegion: r });
                          if (updated) setCurrentUser(updated);
                        }}
                        currentDefault={currentUser?.defaultRegion}
                      />
                      <WeatherCard location="Ifrane" isPremium={isUserPremium} />
                      {userLocation && <WeatherCard location={userLocation} isPremium={isUserPremium} isGpsLocation />}
                    </div>
                  </div>
                )}
                
                {activeTab === 'emergency' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 md:gap-10">
                    {EMERGENCY_CONTACTS.map((c, i) => (
                      <a key={i} href={`tel:${c.phone}`} className="bg-white p-8 md:p-12 rounded-[48px] border border-slate-100 shadow-xl hover:shadow-4xl transition-all group relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-20 bg-red-500/5 rounded-full blur-3xl -mr-10 -mt-10 group-hover:bg-red-500/10 transition-colors"></div>
                        <div className="flex items-center gap-6 mb-8 md:mb-12 relative">
                          <div className="bg-red-50 p-4 rounded-3xl text-red-600 group-hover:scale-110 group-hover:rotate-12 transition-all duration-500">
                            <PhoneCall className="w-7 h-7 md:w-8 md:h-8" />
                          </div>
                          <div className="text-start">
                            <p className="text-[10px] md:text-xs font-black text-slate-400 uppercase tracking-widest">{c.type}</p>
                            <h4 className="text-xl md:text-3xl font-black text-slate-900 tracking-tight">{c.name}</h4>
                          </div>
                        </div>
                        <div className="w-full flex items-center justify-center bg-slate-900 text-white py-5 md:py-7 rounded-[28px] font-black text-xl md:text-3xl group-hover:bg-blue-600 group-hover:scale-[1.02] transition-all shadow-xl">
                          {c.phone}
                        </div>
                      </a>
                    ))}
                  </div>
                )}
                
                {activeTab === 'admin' && isAdmin && (
                  <Suspense fallback={<div className="p-40 text-center"><Loader2 className="w-16 h-16 animate-spin mx-auto text-blue-600" /></div>}>
                    <AdminDashboard 
                      reports={reports} 
                      onModerate={async (id, s) => {await backend.moderateReport(id, s, currentUser!.id); await refreshAppData();}} 
                      language={language} 
                      income={platformIncome} 
                    />
                  </Suspense>
                )}
              </div>
            </div>

            <Suspense fallback={null}>
              {showReportForm && (
                <ReportingForm 
                  initialLocation={reportLocation || undefined}
                  onClose={() => setShowReportForm(false)} 
                  onSubmit={async (d) => {
                    await backend.saveReport({...d, id: `rep_${Date.now()}`, reporterId: currentUser?.id || '', status: ReportStatus.PENDING, confirmations: 0, isVerified: false}); 
                    await refreshAppData();
                    setShowReportForm(false);
                  }} 
                  isRtl={isRtl} 
                />
              )}
              
              {showProfileModal && currentUser && (
                <ProfileModal 
                  user={currentUser} 
                  onClose={() => setShowProfileModal(false)} 
                  onUpdate={(u) => { 
                    if (u) {
                      setCurrentUser(u);
                      refreshAppData(u.id);
                    } else {
                      setCurrentUser(null);
                    }
                  }} 
                  onUpgradeRequest={() => setShowPayment(true)} 
                  isRtl={isRtl} 
                />
              )}
              
              {showPayment && (
                <PaymentGateway 
                  amount={23} 
                  isTrial={false} 
                  onSuccess={async (res) => {
                    const u = await backend.upgradeToPremium(currentUser!.id, res.last4);
                    if (u) {
                      setCurrentUser(u);
                      refreshAppData(u.id);
                    }
                    setShowPayment(false);
                  }} 
                  onClose={() => setShowPayment(false)} 
                  language={language} 
                />
              )}
              
              {selectedNotification && (
                <NotificationDetailModal 
                  notification={selectedNotification} 
                  onClose={() => setSelectedNotification(null)} 
                  isRtl={isRtl} 
                />
              )}
            </Suspense>
          </main>
        </div>
      )}
    </div>
  );
};

const NavButton = ({ active, onClick, icon, label }: any) => (
  <button 
    onClick={onClick} 
    className={`w-full flex items-center gap-5 px-8 py-5 rounded-[28px] transition-all group relative overflow-hidden ${
      active 
        ? 'bg-slate-900 text-white shadow-2xl shadow-slate-900/20' 
        : 'text-slate-400 hover:text-slate-900 hover:bg-slate-50'
    }`}
  >
    {active && <div className="absolute inset-y-0 left-0 w-1.5 bg-blue-500"></div>}
    <span className={`w-6 h-6 transition-transform group-hover:scale-110 ${active ? 'text-blue-400' : ''}`}>{icon}</span>
    <span className="text-sm font-black uppercase tracking-widest">{label}</span>
  </button>
);

export default App;
