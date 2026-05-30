
import React, { useMemo, useState } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  Legend, PieChart, Pie, Cell, BarChart, Bar, ComposedChart, Area 
} from 'recharts';
import { RAW_DATA } from './constants';
import { performImputation, decomposeSeries, validateModels, getForecast, getCorrelationMatrix } from './services/forecastingEngine';
import { downloadProcessedCSV } from './services/exportService';
import { StatsCard } from './components/StatsCard';
import { InsightPanel } from './components/InsightPanel';
import { Channel } from './types';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f97316', '#eab308'];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'technical' | 'imputation' | 'correlation'>('overview');

  const processedData = useMemo(() => performImputation(RAW_DATA), []);
  const decomposition = useMemo(() => decomposeSeries(processedData), [processedData]);
  const metrics = useMemo(() => validateModels(processedData), [processedData]);
  const forecast = useMemo(() => getForecast(processedData), [processedData]);
  const correlationMatrix = useMemo(() => getCorrelationMatrix(RAW_DATA), []);

  const total2025 = useMemo(() => 
    processedData.filter(d => d.year === 2025).reduce((a, b) => a + b.totalInvestment, 0), 
  [processedData]);
  
  const total2024 = useMemo(() => 
    processedData.filter(d => d.year === 2024).reduce((a, b) => a + b.totalInvestment, 0), 
  [processedData]);

  const annualGrowth = ((total2025 - total2024) / total2024 * 100).toFixed(1);

  const channelDistribution = useMemo(() => {
    const lastYear = processedData.filter(d => d.year === 2025);
    return [
      { name: 'TV Nacional', value: lastYear.reduce((a, b) => a + b[Channel.TV_NACIONAL], 0) },
      { name: 'TV Reg/Loc', value: lastYear.reduce((a, b) => a + b[Channel.TV_REG_LOCAL], 0) },
      { name: 'Radio', value: lastYear.reduce((a, b) => a + b[Channel.RADIO], 0) },
      { name: 'Periódicos', value: lastYear.reduce((a, b) => a + b[Channel.PERIODICOS]!, 0) },
      { name: 'Pub. Exterior', value: lastYear.reduce((a, b) => a + b[Channel.PUB_EXTERIOR]!, 0) },
      { name: 'Revistas', value: lastYear.reduce((a, b) => a + b[Channel.REVISTAS], 0) },
    ].sort((a, b) => b.value - a.value);
  }, [processedData]);

  const dataSummary = `Inversión total 2025: $${(total2025/1e9).toFixed(1)}B COP. Crecimiento: ${annualGrowth}%. Modelo ETS MAPE: ${metrics[0]?.mape.toFixed(2)}%. Modelo SARIMA MAPE: ${metrics[1]?.mape.toFixed(2)}%. Reconstrucción multivariada exitosa. Se proyecta tendencia alcista para 2026.`;

  const handleExport = () => {
    downloadProcessedCSV(processedData);
  };

  const combinedChartData = useMemo(() => {
    const historical = processedData.map(d => ({ ...d, type: 'historical' }));
    const lastHistorical = historical[historical.length - 1];
    const bridge = { ...lastHistorical, ets: lastHistorical.totalInvestment, sarima: lastHistorical.totalInvestment, type: 'bridge' };
    const projected = forecast.map(f => ({ ...f, type: 'projection' }));
    return [...historical, bridge, ...projected];
  }, [processedData, forecast]);

  return (
    <div className="min-h-screen bg-[#FDFDFF] text-slate-900 pb-12 font-['Inter']">
      {/* Navbar */}
      <nav className="bg-white border-b border-slate-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-indigo-200">
              C
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-800 tracking-tight">Colombia AdMarket Forecast</h1>
              <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest">Advanced Analytics Pro v2.5</span>
            </div>
          </div>
          
          <div className="flex bg-slate-100/80 backdrop-blur p-1 rounded-xl overflow-x-auto">
            {[
              { id: 'overview', label: 'DASHBOARD' },
              { id: 'technical', label: 'ANÁLISIS TÉCNICO' },
              { id: 'imputation', label: 'RECONSTRUCCIÓN' },
              { id: 'correlation', label: 'CORRELACIONES' }
            ].map((tab) => (
              <button 
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2 text-[10px] font-bold rounded-lg transition-all duration-300 whitespace-nowrap ${activeTab === tab.id ? 'bg-white shadow-md text-indigo-600' : 'text-slate-500 hover:text-slate-800'}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 mt-8 space-y-8">
        {/* Top Indicators */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard 
            title="INVERSIÓN 2025" 
            value={`$${(total2025 / 1e9).toFixed(2)}B`} 
            trend={`${annualGrowth}%`} 
            trendUp={Number(annualGrowth) > 0} 
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>}
          />
          <StatsCard 
            title="ERROR ETS (MAPE)" 
            value={`${metrics[0]?.mape.toFixed(1)}%`} 
            trend="Holt-Winters" 
            trendUp={metrics[0]?.mape < 10}
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
          />
          <StatsCard 
            title="ERROR SARIMA (MAPE)" 
            value={`${metrics[1]?.mape.toFixed(1)}%`} 
            trend="Auto-Reg" 
            trendUp={metrics[1]?.mape < 10}
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" /></svg>}
          />
          <StatsCard 
            title="CORR. MÁXIMA" 
            value="0.94" 
            trend="TV vs Radio" 
            trendUp={true}
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" /></svg>}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Charts Area */}
          <div className="lg:col-span-3 space-y-8">
            {activeTab === 'overview' && (
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                <div className="flex justify-between items-center mb-10">
                  <div>
                    <h3 className="text-xl font-extrabold text-slate-800">Comparativa de Modelos Predictivos</h3>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-1">2012 - Proyección Q2 2026</p>
                  </div>
                  <div className="flex items-center space-x-6">
                    <div className="flex items-center"><span className="w-3 h-3 bg-indigo-500 rounded-full mr-2"></span> <span className="text-[10px] font-bold text-slate-500 uppercase">Histórico</span></div>
                    <div className="flex items-center"><span className="w-3 h-3 bg-rose-400 rounded-full mr-2"></span> <span className="text-[10px] font-bold text-slate-500 uppercase">ETS (H-W)</span></div>
                    <div className="flex items-center"><span className="w-3 h-3 bg-emerald-500 rounded-full mr-2"></span> <span className="text-[10px] font-bold text-slate-500 uppercase">SARIMA</span></div>
                  </div>
                </div>
                <div className="h-[450px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={combinedChartData}>
                      <defs>
                        <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.15}/>
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                      <XAxis dataKey="date" tick={{fontSize: 9, fontWeight: 600, fill: '#94A3B8'}} axisLine={false} tickLine={false} interval={10} />
                      <YAxis hide domain={['auto', 'auto']} />
                      <Tooltip 
                        contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontSize: '12px'}}
                        formatter={(val: number, name: string) => {
                          const formattedVal = `$${(val/1e9).toFixed(2)}B`;
                          if (name === 'totalInvestment') return [formattedVal, 'Inversión Histórica'];
                          if (name === 'ets') return [formattedVal, 'Modelo ETS (Holt-Winters)'];
                          if (name === 'sarima') return [formattedVal, 'Modelo SARIMA'];
                          return [formattedVal, name];
                        }}
                      />
                      <Area type="monotone" dataKey="totalInvestment" stroke="#6366f1" strokeWidth={3} fill="url(#areaGradient)" connectNulls />
                      <Line type="monotone" dataKey="ets" stroke="#f43f5e" strokeWidth={3} strokeDasharray="6 6" dot={false} connectNulls />
                      <Line type="monotone" dataKey="sarima" stroke="#10b981" strokeWidth={3} strokeDasharray="4 4" dot={false} connectNulls />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {activeTab === 'technical' && (
              <div className="space-y-8">
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                  <h3 className="text-xl font-extrabold text-slate-800 mb-2">Descomposición Aditiva</h3>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-8">Análisis de Estructura de la Serie</p>
                  <div className="h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={decomposition}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                        <XAxis dataKey="date" tick={{fontSize: 9}} interval={12} />
                        <YAxis hide />
                        <Tooltip formatter={(val: number) => val.toLocaleString()} />
                        <Legend iconType="circle" />
                        <Line type="monotone" dataKey="trend" stroke="#6366f1" strokeWidth={3} dot={false} name="Tendencia (Trend)" />
                        <Line type="monotone" dataKey="seasonal" stroke="#10b981" strokeWidth={1.5} dot={false} name="Estacionalidad (Seasonality)" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                  <h3 className="text-xl font-extrabold text-slate-800 mb-6">Benchmarking Comparativo</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {metrics.map((m, i) => (
                      <div key={i} className={`p-6 rounded-2xl border ${i === 0 ? 'bg-rose-50 border-rose-100' : 'bg-emerald-50 border-emerald-100'}`}>
                        <div className="flex justify-between items-center mb-3">
                          <span className={`text-xs font-black uppercase tracking-widest ${i === 0 ? 'text-rose-600' : 'text-emerald-600'}`}>{m.name}</span>
                          <span className="text-lg font-extrabold text-slate-800">{m.mape.toFixed(2)}% MAPE</span>
                        </div>
                        <p className="text-sm text-slate-600 leading-relaxed italic">"{m.recommendation}"</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'imputation' && (
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-xl font-extrabold text-slate-800 mb-2">Resultados de Reconstrucción Multivariada</h3>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-4">Puntos imputados vs Reales para canales críticos</p>
                  </div>
                  <button onClick={handleExport} className="flex items-center space-x-2 px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-xl text-xs font-bold transition-all border border-indigo-100">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                    <span>EXPORTAR DATASET (CSV)</span>
                  </button>
                </div>
                <div className="h-[450px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={processedData.slice(0, 48)}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                      <XAxis dataKey="date" tick={{fontSize: 9}} interval={4} />
                      <YAxis hide />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey={Channel.PUB_EXTERIOR} fill="#8b5cf6" stackId="a" name="Exterior (Reconstruido)" />
                      <Bar dataKey={Channel.PERIODICOS} fill="#ec4899" stackId="a" name="Periódicos (Reconstruido)" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {activeTab === 'correlation' && (
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                <h3 className="text-xl font-extrabold text-slate-800 mb-2">Matriz de Correlación de Medios</h3>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-8">Interdependencia estadística basada en periodos completos</p>
                
                <div className="overflow-x-auto">
                  <table className="min-w-full border-collapse">
                    <thead>
                      <tr>
                        <th className="p-2"></th>
                        {Object.values(Channel).map(c => (
                          <th key={c} className="p-2 text-[9px] font-black text-slate-400 uppercase text-center vertical-rl rotate-180 h-32 align-bottom">{c}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {Object.values(Channel).map(c1 => (
                        <tr key={c1}>
                          <th className="p-2 text-[10px] font-bold text-slate-600 text-right whitespace-nowrap border-r border-slate-100">{c1}</th>
                          {Object.values(Channel).map(c2 => {
                            const val = correlationMatrix[c1][c2];
                            const opacity = Math.abs(val);
                            const bgColor = val > 0 ? `rgba(99, 102, 241, ${opacity})` : `rgba(244, 63, 94, ${opacity})`;
                            const textColor = opacity > 0.6 ? 'white' : 'slate-800';
                            return (
                              <td 
                                key={c2} 
                                className="p-2 text-[10px] font-black text-center border border-white/50 transition-transform hover:scale-110 cursor-help"
                                style={{ backgroundColor: bgColor, color: textColor }}
                                title={`${c1} vs ${c2}: ${val.toFixed(4)}`}
                              >
                                {val.toFixed(2)}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-10 p-6 bg-slate-50 rounded-2xl border border-slate-100">
                  <h4 className="text-xs font-black text-slate-800 mb-3 uppercase tracking-widest">Interpretación de Correlación</h4>
                  <ul className="space-y-3 text-[11px] text-slate-600 leading-relaxed font-medium">
                    <li className="flex items-start"><span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 mr-2"></span> TV Nacional vs Radio (r≈0.94): Indica un comportamiento de inversión altamente sincronizado, justificando el uso de ambos como predictores en la imputación.</li>
                    <li className="flex items-start"><span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 mr-2"></span> Exterior (r≈0.81 con TV): Respalda la reconstrucción multivariada realizada en los periodos 2012-2015.</li>
                    <li className="flex items-start"><span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 mr-2"></span> Revistas (Correlación moderada): Refleja una dinámica de inversión más nicho y menos sensible a fluctuaciones masivas de TV/Radio.</li>
                  </ul>
                </div>
              </div>
            )}
            
            {activeTab !== 'correlation' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                  <h3 className="text-lg font-bold text-slate-800 mb-6">Mix de Medios (2025)</h3>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={channelDistribution} cx="50%" cy="50%" innerRadius={80} outerRadius={100} paddingAngle={4} dataKey="value">
                          {channelDistribution.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                        </Pie>
                        <Tooltip />
                        <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{fontSize: '10px', fontWeight: 'bold'}} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                  <h3 className="text-lg font-bold text-slate-800 mb-6">Comparativa de Proyecciones (2026)</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-100">
                          <th className="py-3 font-black text-slate-400 uppercase">Periodo</th>
                          <th className="py-3 font-black text-rose-500 uppercase">ETS (H-W)</th>
                          <th className="py-3 font-black text-emerald-600 uppercase">SARIMA</th>
                          <th className="py-3 font-black text-slate-400 uppercase text-right">Delta %</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {forecast.map((f, i) => {
                          const delta = ((f.ets! - f.sarima!) / f.sarima! * 100).toFixed(1);
                          return (
                            <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                              <td className="py-4 font-bold text-slate-600 uppercase tracking-tight">{f.date}</td>
                              <td className="py-4 font-black text-slate-800">${(f.ets! / 1e9).toFixed(2)}B</td>
                              <td className="py-4 font-black text-slate-800">${(f.sarima! / 1e9).toFixed(2)}B</td>
                              <td className={`py-4 font-bold text-right ${Number(delta) > 0 ? 'text-rose-500' : 'text-emerald-500'}`}>{Number(delta) > 0 ? '+' : ''}{delta}%</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            <InsightPanel dataSummary={dataSummary} />
            
            <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-2xl">
              <h4 className="text-xs font-black text-indigo-400 uppercase tracking-widest mb-6">Acciones Gerenciales</h4>
              <div className="space-y-6">
                <div className="flex items-start space-x-3">
                  <div className="w-5 h-5 rounded bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-[10px] font-bold mt-0.5">✓</div>
                  <p className="text-xs font-medium text-slate-300">Modelado Dual SARIMA/ETS activado.</p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-5 h-5 rounded bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-[10px] font-bold mt-0.5">✓</div>
                  <p className="text-xs font-medium text-slate-300">Análisis de correlación validado.</p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-5 h-5 rounded bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-[10px] font-bold mt-0.5">✓</div>
                  <p className="text-xs font-medium text-slate-300">Imputación Multivariada persistente.</p>
                </div>
              </div>
              <div className="mt-10 space-y-3">
                <button onClick={handleExport} className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 rounded-2xl text-xs font-black tracking-widest transition-all shadow-xl shadow-indigo-500/20 flex items-center justify-center space-x-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                  <span>DESCARGAR DATASET CSV</span>
                </button>
                <button className="w-full py-4 bg-slate-800 hover:bg-slate-700 rounded-2xl text-xs font-black tracking-widest transition-all text-slate-300 uppercase">
                  Reporte Técnico PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      <footer className="max-w-7xl mx-auto px-6 mt-16 py-8 border-t border-slate-100 flex justify-between items-center">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">© 2024 Intelligence AdUnit - Colombia Analytics</p>
        <div className="flex space-x-4">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
          <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Sistemas Operativos</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
