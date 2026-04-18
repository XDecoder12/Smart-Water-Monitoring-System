import React, { useState } from 'react';

export default function Analytics({ t, language }) {
    const [activeSensor, setActiveSensor] = useState('flow');

    const sensorData = {
        flow: {
            name: t.sensorFlow,
            reading: '42.8',
            unit: 'L/min',
            peak: '14:00 (520L)',
            path: "M0,180 Q100,160 200,140 T400,100 T600,60 T800,40",
            fill: "M0,180 Q100,160 200,140 T400,100 T600,60 T800,40 L800,200 L0,200 Z",
            point: {x: 400, y: 100},
            level: 88
        },
        temp: {
            name: t.sensorTemp,
            reading: '24.2',
            unit: '°C',
            peak: '16:00 (26.5°C)',
            path: "M0,120 Q100,110 200,130 T400,125 T600,115 T800,105",
            fill: "M0,120 Q100,110 200,130 T400,125 T600,115 T800,105 L800,200 L0,200 Z",
            point: {x: 200, y: 130},
            level: 45
        },
        turbidity: {
            name: t.sensorTurb,
            reading: '1.2',
            unit: 'NTU',
            peak: '08:00 (3.4 NTU)',
            path: "M0,160 Q100,150 200,170 T400,140 T600,150 T800,165",
            fill: "M0,160 Q100,150 200,170 T400,140 T600,150 T800,165 L800,200 L0,200 Z",
            point: {x: 400, y: 140},
            level: 95
        }
    };

    const active = sensorData[activeSensor];

    return (
        <div className="p-8 space-y-8">
            <section className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h2 className="font-headline text-3xl font-extrabold tracking-tight text-on-surface mb-2">{t.analytics}</h2>
                    <p className="text-secondary max-w-md text-sm">{t.sensorInfo}</p>
                </div>
                <div className="flex bg-surface-container-low p-1 rounded-full ghost-border shrink-0 overflow-x-auto">
                    <button 
                        onClick={() => setActiveSensor('flow')}
                        className={`px-5 py-2 text-xs font-semibold rounded-full transition-all whitespace-nowrap ${activeSensor === 'flow' ? 'bg-surface-container-lowest text-primary shadow-sm' : 'text-secondary hover:bg-slate-100/50'}`}>
                        {t.sensorFlow}
                    </button>
                    <button 
                        onClick={() => setActiveSensor('temp')}
                        className={`px-5 py-2 text-xs font-semibold rounded-full transition-all whitespace-nowrap ${activeSensor === 'temp' ? 'bg-surface-container-lowest text-primary shadow-sm' : 'text-secondary hover:bg-slate-100/50'}`}>
                        {t.sensorTemp}
                    </button>
                    <button 
                        onClick={() => setActiveSensor('turbidity')}
                        className={`px-5 py-2 text-xs font-semibold rounded-full transition-all whitespace-nowrap ${activeSensor === 'turbidity' ? 'bg-surface-container-lowest text-primary shadow-sm' : 'text-secondary hover:bg-slate-100/50'}`}>
                        {t.sensorTurb}
                    </button>
                </div>
            </section>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                <div className="md:col-span-4 bg-surface-container-lowest p-6 rounded-xl ghost-border flex flex-col justify-between">
                    <div>
                        <div className="flex justify-between items-start mb-4">
                            <span className="label-sm bg-primary-container text-on-primary-container px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider">{t.liveStatus}</span>
                            <span className="flex h-2 w-2 rounded-full bg-sky-500 animate-pulse"></span>
                        </div>
                        <h3 className="font-headline font-bold text-secondary text-sm mb-1 uppercase tracking-widest opacity-60">Reading</h3>
                        <div className="flex items-baseline gap-2">
                            <span className="font-headline text-5xl font-extrabold text-on-surface tracking-tighter">{active.reading}</span>
                            <span className="text-secondary font-semibold text-lg">{active.unit}</span>
                        </div>
                    </div>
                    <div className="mt-8 pt-6 border-t border-slate-100">
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-secondary">{t.tankLevel}</span>
                            <span className="font-bold text-on-surface">{active.level}%</span>
                        </div>
                        <div className="w-full bg-surface-container-low h-1.5 rounded-full mt-2 overflow-hidden">
                            <div className="bg-primary h-full transition-all duration-1000" style={{width: active.level + '%'}}></div>
                        </div>
                    </div>
                </div>
                <div className="md:col-span-8 bg-surface-container-lowest p-6 rounded-xl ghost-border">
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h3 className="font-headline font-bold text-on-surface">{t.hourlyUsage}</h3>
                            <p className="text-xs text-secondary opacity-70">{t.recorded24h}</p>
                        </div>
                        <div className="flex gap-2">
                            <button className="p-1.5 rounded-lg bg-surface-container-low text-secondary transition-colors hover:bg-surface-container-high">
                                <span className="material-symbols-outlined text-sm">filter_list</span>
                            </button>
                        </div>
                    </div>
                    <div className="relative h-48 w-full mt-4">
                        <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 800 200">
                            <defs>
                                <linearGradient id="chartGradient" x1="0" x2="0" y1="0" y2="1">
                                    <stop offset="0%" stopColor="#006591" stopOpacity="0.15"></stop>
                                    <stop offset="100%" stopColor="#006591" stopOpacity="0"></stop>
                                </linearGradient>
                            </defs>
                            <path d={active.fill} fill="url(#chartGradient)" className="transition-all duration-700"></path>
                            <path d={active.path} fill="none" stroke="#006591" strokeLinecap="round" strokeWidth="3" className="transition-all duration-700"></path>
                            <circle cx={active.point.x} cy={active.point.y} fill="#006591" r="4" className="transition-all duration-700"></circle>
                        </svg>
                        <div className="absolute top-4 left-[50%] -translate-x-1/2 bg-on-surface text-on-primary text-[10px] px-2 py-1 rounded shadow-lg">{t.peak}: {active.peak}</div>
                    </div>
                </div>
                <div className="md:col-span-12 bg-surface-container-lowest rounded-xl ghost-border overflow-hidden">
                    <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                        <h3 className="font-headline font-bold text-on-surface">{t.detailedLogs}</h3>
                        <span className="text-xs text-secondary font-medium">{t.showingLatest}</span>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-surface-container-low/50">
                                    <th className="px-6 py-4 text-[11px] font-black uppercase tracking-widest text-secondary opacity-60">{t.timestamp}</th>
                                    <th className="px-6 py-4 text-[11px] font-black uppercase tracking-widest text-secondary opacity-60">{t.volume}</th>
                                    <th className="px-6 py-4 text-[11px] font-black uppercase tracking-widest text-secondary opacity-60">{t.duration}</th>
                                    <th className="px-6 py-4 text-[11px] font-black uppercase tracking-widest text-secondary opacity-60">{t.systemHealth}</th>
                                    <th className="px-6 py-4 text-[11px] font-black uppercase tracking-widest text-secondary opacity-60 text-right">{t.actions}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {[
                                    { time: `${t.today}, 14:45:02`, vol: activeSensor === 'temp' ? '24.2 °C' : activeSensor === 'turbidity' ? '1.1 NTU' : '12.4 L', dur: '00:45 min', status: t.stable },
                                    { time: `${t.today}, 14:30:15`, vol: activeSensor === 'temp' ? '23.9 °C' : activeSensor === 'turbidity' ? '1.4 NTU' : '8.1 L', dur: '00:22 min', status: t.stable }
                                ].map((row, i) => (
                                    <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4 text-sm font-medium">{row.time}</td>
                                        <td className="px-6 py-4 text-sm text-on-surface font-semibold">{row.vol}</td>
                                        <td className="px-6 py-4 text-sm text-secondary">{row.dur}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <span className="w-2 h-2 rounded-full bg-primary"></span>
                                                <span className="text-xs font-semibold text-primary">{row.status}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right"><button className="material-symbols-outlined text-secondary">more_horiz</button></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
