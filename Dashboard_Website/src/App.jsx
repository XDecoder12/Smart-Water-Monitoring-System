import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import Analytics from './components/Analytics';
import Alerts from './components/Alerts';
import { translations } from './translations';

function App() {
    const [activePage, setActivePage] = useState('dashboard');
    const [language, setLanguage] = useState('en');

    const t = translations[language];

    const renderContent = () => {
        switch (activePage) {
            case 'dashboard': return <Dashboard t={t} language={language} />;
            case 'analytics': return <Analytics t={t} language={language} />;
            case 'alerts': return <Alerts t={t} language={language} />;
            default: return <Dashboard t={t} language={language} />;
        }
    };

    return (
        <div className="min-h-screen text-on-surface bg-background transition-colors">
            <nav className="sticky top-0 z-50 flex justify-between items-center px-6 py-4 w-full bg-slate-50/80 backdrop-blur-xl border-b border-slate-200/15">
                <div className="flex items-center gap-8">
                    <span className="text-2xl font-bold tracking-tighter text-sky-700 font-manrope">{t.appName}</span>
                    <div className="hidden md:flex items-center gap-6">
                        <button onClick={() => setActivePage('dashboard')} className={`font-manrope tracking-tight font-bold transition-colors ${activePage === 'dashboard' ? 'text-sky-700 border-b-2 border-sky-600' : 'text-slate-500 hover:bg-slate-100/50 px-2 py-1 rounded'}`}>{t.dashboard}</button>
                        <button onClick={() => setActivePage('analytics')} className={`font-manrope tracking-tight font-bold transition-colors ${activePage === 'analytics' ? 'text-sky-700 border-b-2 border-sky-600' : 'text-slate-500 hover:bg-slate-100/50 px-2 py-1 rounded'}`}>{t.analytics}</button>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <div className="flex bg-surface-container rounded-full p-1 text-xs font-semibold">
                        <button onClick={() => setLanguage('en')} className={`px-3 py-1 rounded-full transition-colors ${language === 'en' ? 'bg-primary-container text-on-primary-container' : 'text-on-surface-variant'}`}>EN</button>
                        <button onClick={() => setLanguage('gu')} className={`px-3 py-1 rounded-full transition-colors ${language === 'gu' ? 'bg-primary-container text-on-primary-container' : 'text-on-surface-variant'}`}>ગુજરાતી</button>
                    </div>

                    <div className="flex items-center gap-3 ml-2 pl-4 border-l border-outline-variant/20">
                        <div className="text-right hidden sm:block">
                            <p className="text-sm font-bold leading-none">{t.adminProfile}</p>
                            <p className="text-[10px] text-on-surface-variant">{t.universityLead}</p>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center overflow-hidden">
                            <img className="w-full h-full object-cover" alt="professional portrait" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBnwJsWpPYvPQDQO1s7AHjKAR1jyJJrykDAg6_M3ilj2x7-n426hLIBo1BQfzMFOBoU1p2QStDXDlkiEM7xsfezzHmAgxHeTMTjdpOOVfw1bouGaX8_evNCH0dejN751LMY14-FGATsGO7Br_vMFjbbDQIhgTTMLZfSoN2ZZysUijDq31ovPi911AKb5987pxlIO3JKa5bOfka6zgsnJvxtMqigoResPWrj566EkiMBfl9cVJ5YxlImOk3hMvJ2wXFSY3kDJXQlSLOb" />
                        </div>
                    </div>
                </div>
            </nav>

            <div className="flex h-[calc(100vh-72px)]">
                <aside className="hidden lg:flex flex-col h-full w-64 p-4 gap-2 bg-slate-50 border-r border-slate-200/15">
                    <div className="px-4 py-6 mb-4">
                        <h2 className="font-manrope font-black text-sky-800 text-xl tracking-tight">{t.smartWater}</h2>
                        <p className="font-public-sans leading-[1.2] text-xs text-on-surface-variant opacity-70">{t.institutionalHub}</p>
                    </div>
                    <nav className="flex-1 space-y-1">
                        <button onClick={() => setActivePage('dashboard')} className={`flex items-center gap-3 px-4 py-3 w-full text-left rounded-lg transition-all duration-300 ease-out ${activePage === 'dashboard' ? 'bg-sky-50 text-sky-700 font-semibold' : 'text-slate-600 hover:text-sky-600 hover:bg-slate-100'}`}>
                            <span className="material-symbols-outlined" style={{ fontVariationSettings: activePage === 'dashboard' ? "'FILL' 1" : "" }}>dashboard</span>
                            <span className="font-public-sans text-sm">{t.dashboard}</span>
                        </button>
                        <button onClick={() => setActivePage('analytics')} className={`flex items-center gap-3 px-4 py-3 w-full text-left rounded-lg transition-all duration-300 ease-out ${activePage === 'analytics' ? 'bg-sky-50 text-sky-700 font-semibold' : 'text-slate-600 hover:text-sky-600 hover:bg-slate-100'}`}>
                            <span className="material-symbols-outlined" style={{ fontVariationSettings: activePage === 'analytics' ? "'FILL' 1" : "" }}>analytics</span>
                            <span className="font-public-sans text-sm">{t.analytics}</span>
                        </button>
                        <button onClick={() => setActivePage('alerts')} className={`flex items-center gap-3 px-4 py-3 w-full text-left rounded-lg transition-all duration-300 ease-out ${activePage === 'alerts' ? 'bg-sky-50 text-sky-700 font-semibold' : 'text-slate-600 hover:text-sky-600 hover:bg-slate-100'}`}>
                            <span className="material-symbols-outlined" style={{ fontVariationSettings: activePage === 'alerts' ? "'FILL' 1" : "" }}>error</span>
                            <span className="font-public-sans text-sm">{t.alerts}</span>
                        </button>
                    </nav>
                    <div className="mt-auto pt-4 border-t border-outline-variant/10 space-y-1">
                        <a className="flex items-center gap-3 px-4 py-3 text-slate-600 hover:text-sky-600 hover:bg-slate-100 transition-all duration-300 ease-out" href="#">
                            <span className="material-symbols-outlined">settings</span>
                            <span className="font-public-sans text-sm">{t.settings}</span>
                        </a>
                        <a className="flex items-center gap-3 px-4 py-3 text-slate-600 hover:text-sky-600 hover:bg-slate-100 transition-all duration-300 ease-out" href="#">
                            <span className="material-symbols-outlined">contact_support</span>
                            <span className="font-public-sans text-sm">{t.contact}</span>
                        </a>
                    </div>
                </aside>

                <main className="flex-1 overflow-y-auto bg-surface transition-colors">
                    {renderContent()}
                </main>
            </div>
        </div>
    );
}

export default App;
