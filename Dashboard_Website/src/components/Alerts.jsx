import React from 'react';

export default function Alerts({ t, language }) {
    const alerts = [
        { time: t.date1, loc: t.alert1Loc, severity: 'Critical', desc: t.alert1Desc, icon: 'water_drop' },
        { time: t.date2, loc: t.alert2Loc, severity: 'Warning', desc: t.alert2Desc, icon: 'science' },
        { time: t.date3, loc: t.alert3Loc, severity: 'Info', desc: t.alert3Desc, icon: 'settings_remote' }
    ];

    return (
        <div className="p-8 lg:p-12 max-w-7xl mx-auto w-full">
            <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-extrabold font-manrope tracking-tight text-on-surface mb-2">{t.alertList}</h1>
                    <p className="text-secondary font-body">{t.monitoringLogs}</p>
                </div>
            </header>
            <section className="bg-surface-container-lowest rounded-2xl ghost-border overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-surface-container-low/50">
                                <th className="px-6 py-5 font-manrope font-bold text-xs uppercase tracking-widest text-outline">{t.timestamp}</th>
                                <th className="px-6 py-5 font-manrope font-bold text-xs uppercase tracking-widest text-outline">{t.locationSensor}</th>
                                <th className="px-6 py-5 font-manrope font-bold text-xs uppercase tracking-widest text-outline text-center">{t.severity}</th>
                                <th className="px-6 py-5 font-manrope font-bold text-xs uppercase tracking-widest text-outline">{t.description}</th>
                                <th className="px-6 py-5 font-manrope font-bold text-xs uppercase tracking-widest text-outline text-right">{t.actions}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {alerts.map((alert, i) => (
                                <tr key={i} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-6 py-6 text-sm font-medium text-on-surface-variant">{alert.time}</td>
                                    <td className="px-6 py-6">
                                        <div className="flex items-center gap-2">
                                            <span className="material-symbols-outlined text-primary text-lg">{alert.icon}</span>
                                            <span className="font-semibold text-on-surface">{alert.loc}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-6 text-center">
                                        <span className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 ${alert.severity === 'Critical' ? 'bg-error/10 text-error' : alert.severity === 'Warning' ? 'bg-amber-500/10 text-amber-600' : 'bg-sky-500/10 text-sky-600'}`}>
                                            <span className={`w-1.5 h-1.5 rounded-full ${alert.severity === 'Critical' ? 'bg-error' : alert.severity === 'Warning' ? 'bg-amber-500' : 'bg-sky-500'}`}></span>
                                            {alert.severity === 'Critical' ? t.critical : alert.severity === 'Warning' ? t.warning : t.info}
                                        </span>
                                    </td>
                                    <td className="px-6 py-6 text-sm leading-relaxed text-on-surface-variant">{alert.desc}</td>
                                    <td className="px-6 py-6 text-right"><button className="material-symbols-outlined text-outline">more_vert</button></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
}
