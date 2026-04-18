import React from 'react';

export default function Dashboard({ t, language }) {
    return (
        <div className="p-8">
            <header className="mb-10">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary mb-2">{t.intelligence}</p>
                <h1 className="text-4xl font-manrope font-extrabold text-on-surface tracking-tight">{t.dashboard}</h1>
            </header>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                <div className="bg-surface-container-lowest rounded-xl p-6 ghost-border flex flex-col gap-4">
                    <div className="flex justify-between items-start">
                        <div className="p-2 bg-primary-container/30 rounded-lg text-primary"><span className="material-symbols-outlined">water_drop</span></div>
                        <span className="text-[10px] font-bold text-on-surface-variant/40 tracking-widest uppercase">{t.liters}</span>
                    </div>
                    <div>
                        <h3 className="text-sm font-semibold text-secondary mb-1">{t.waterUsedToday}</h3>
                        <p className="text-[10px] text-on-surface-variant font-medium mb-3">{t.kpiSubToday}</p>
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-manrope font-bold tracking-tight">14,250</span>
                            <span className="text-sm font-bold text-primary">{t.liters}</span>
                        </div>
                    </div>
                </div>
                <div className="bg-surface-container-lowest rounded-xl p-6 ghost-border flex flex-col gap-4">
                    <div className="flex justify-between items-start">
                        <div className="p-2 bg-secondary-container/30 rounded-lg text-secondary"><span className="material-symbols-outlined">airwave</span></div>
                        <span className="text-[10px] font-bold text-on-surface-variant/40 tracking-widest uppercase">Flow</span>
                    </div>
                    <div>
                        <h3 className="text-sm font-semibold text-secondary mb-1">{t.flowRate}</h3>
                        <p className="text-[10px] text-on-surface-variant font-medium mb-3">{t.kpiSubFlow}</p>
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-manrope font-bold tracking-tight">42.8</span>
                            <span className="text-sm font-bold text-secondary">m³/h</span>
                        </div>
                    </div>
                </div>
                <div className="bg-surface-container-lowest rounded-xl p-6 ghost-border flex flex-col gap-4">
                    <div className="flex justify-between items-start">
                        <div className="p-2 bg-error-container/20 rounded-lg text-error"><span className="material-symbols-outlined" style={{fontVariationSettings: "'FILL' 1"}}>notifications_active</span></div>
                        <span className="text-[10px] font-bold text-on-surface-variant/40 tracking-widest uppercase">Status</span>
                    </div>
                    <div>
                        <h3 className="text-sm font-semibold text-secondary mb-1">{t.activeAlerts}</h3>
                        <p className="text-[10px] text-on-surface-variant font-medium mb-3">{t.kpiSubAlerts}</p>
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-manrope font-bold tracking-tight text-error">03</span>
                            <span className="text-xs px-2 py-0.5 bg-error-container/20 text-error rounded-full font-bold">{t.critical}</span>
                        </div>
                    </div>
                </div>
            </div>
            <div className="grid grid-cols-12 gap-6">
                <div className="col-span-12 lg:col-span-8 bg-surface-container-low rounded-xl p-8">
                    <div className="flex justify-between items-center mb-10">
                        <div>
                            <h2 className="text-xl font-manrope font-bold text-on-surface">{t.weeklyConsumption}</h2>
                            <p className="text-sm text-on-surface-variant">{t.monSunUsage}</p>
                        </div>
                        <div className="flex gap-2">
                            <button className="text-xs px-4 py-2 bg-surface-container-lowest rounded-full font-bold shadow-sm">{t.thisWeek}</button>
                            <button className="text-xs px-4 py-2 text-on-surface-variant font-bold">{t.lastWeek}</button>
                        </div>
                    </div>
                    <div className="h-64 flex items-end justify-between gap-4 px-2">
                        {[65, 85, 45, 95, 70, 30, 25].map((h, i) => (
                            <div key={i} className="flex-1 flex flex-col items-center gap-4">
                                <div className="w-full bg-primary/10 rounded-t-lg relative group transition-all" style={{height: h + '%'}}>
                                    <div className={`absolute inset-0 ${i === 3 ? 'bg-gradient-to-t from-primary to-primary-dim opacity-40 shadow-[0_-4px_12px_rgba(0,101,145,0.1)]' : 'bg-primary opacity-20 group-hover:opacity-40'} transition-opacity rounded-t-lg`}></div>
                                    {i === 3 && <div className="absolute -top-8 left-1/2 -translate-x-1/2 text-[10px] font-extrabold text-primary">18.2k</div>}
                                </div>
                                <span className={`text-[10px] font-bold uppercase ${i === 3 ? 'text-primary' : 'text-on-surface-variant/60'}`}>{t.days[i]}</span>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="col-span-12 lg:col-span-4 bg-surface-container-highest/30 rounded-xl p-6 ghost-border h-full">
                    <h3 className="font-manrope font-bold text-on-surface mb-6 text-lg">{t.buildingSplit}</h3>
                    <div className="space-y-8">
                        {[{name: t.mainLibrary, val: `4,200 ${t.liters}`, p: 65}, {name: t.scienceLabs, val: `7,800 ${t.liters}`, p: 85}, {name: t.hostels, val: `2,250 ${t.liters}`, p: 40}].map((b, i) => (
                            <div key={i} className="flex flex-col gap-3">
                                <div className="flex justify-between text-sm font-bold"><span>{b.name}</span><span>{b.val}</span></div>
                                <div className="w-full bg-white/50 rounded-full h-2 overflow-hidden"><div className="bg-primary h-full" style={{width: b.p + '%'}}></div></div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            <div className="mt-12">
                <div className="flex items-end justify-between mb-6">
                    <div>
                        <h2 className="text-2xl font-manrope font-extrabold text-on-surface">{t.campusNodes}</h2>
                        <p className="text-sm text-on-surface-variant">{t.monitoringStations}</p>
                    </div>
                    <button className="text-primary text-sm font-bold flex items-center gap-1 hover:underline">
                        {t.manageSensors}
                        <span className="material-symbols-outlined text-sm">arrow_forward</span>
                    </button>
                </div>
                <div className="relative h-96 rounded-2xl overflow-hidden bg-slate-200 ghost-border group">
                    <img className="w-full h-full object-cover grayscale opacity-40 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700" src="https://lh3.googleusercontent.com/aida-public/AB6AXuB2e_kFIyTReZYs_mtfZNBAC3OX7cCwMNWPsBduD3K6gY9Ygj9o2bKHt9dr4bgcST8aBCV6U91QpA36m7-g0fOFH24GGaP_wGDikrBwPcY3u_AH-0tw1X86h2QhwVkbl6tSzcFQzqxzb7AF9v4IcK7K03itBakBHyE3YgNLS6NWbUJUZHoSXQs3Gxn0ZpjEhQdjpuZWRFR6cBL4wVe43gUvgQdzwBxBqNngyl3skMoj6XWlzQNGWTSBEhjEdoQz8GjXYRpOA3l7i4Jv" alt="map"/>
                    <div className="absolute top-1/4 left-1/3 group/node">
                        <div className="w-4 h-4 bg-primary rounded-full animate-ping absolute opacity-50"></div>
                        <div className="w-4 h-4 bg-primary rounded-full relative border-2 border-white cursor-pointer shadow-lg"></div>
                        <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-surface-container-lowest p-2 rounded shadow-xl text-[10px] font-bold whitespace-nowrap opacity-0 group-hover/node:opacity-100 transition-opacity">{t.nodeA12} ({t.stable})</div>
                    </div>
                </div>
            </div>
        </div>
    );
}
