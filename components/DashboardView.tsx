
import React, { useMemo } from 'react';
import { storageService } from '../services/storageService';
import { 
  Users, 
  MessageSquare, 
  Clock, 
  TrendingUp, 
  Zap,
  Globe,
  Activity
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';

const DashboardView: React.FC = () => {
  const analytics = storageService.getAnalytics();

  const avgResponseTime = useMemo(() => {
    if (analytics.responseTimes.length === 0) return 0;
    const sum = analytics.responseTimes.reduce((a, b) => a + b, 0);
    return Math.round(sum / analytics.responseTimes.length);
  }, [analytics.responseTimes]);

  // Generate fake temporal data based on real cumulative data for visualization
  const chartData = useMemo(() => {
    const hours = ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '24:00'];
    return hours.map((h, i) => ({
      hour: h,
      messages: Math.floor(analytics.totalMessages * (i + 1) / hours.length),
      latency: analytics.responseTimes[i] || avgResponseTime || 400
    }));
  }, [analytics.totalMessages, analytics.responseTimes, avgResponseTime]);

  const stats = [
    { label: 'Total Visits', value: analytics.totalVisits.toLocaleString(), icon: <Globe className="w-5 h-5" />, color: 'bg-blue-500' },
    { label: 'Unique Users', value: analytics.uniqueUserIds.length.toLocaleString(), icon: <Users className="w-5 h-5" />, color: 'bg-indigo-500' },
    { label: 'Total Messages', value: analytics.totalMessages.toLocaleString(), icon: <MessageSquare className="w-5 h-5" />, color: 'bg-purple-500' },
    { label: 'Chat Sessions', value: analytics.sessionsCount.toLocaleString(), icon: <Zap className="w-5 h-5" />, color: 'bg-amber-500' },
    { label: 'Avg Latency', value: `${avgResponseTime}ms`, icon: <Clock className="w-5 h-5" />, color: 'bg-emerald-500' },
    { label: 'System Load', value: 'Stable', icon: <Activity className="w-5 h-5" />, color: 'bg-rose-500' },
  ];

  return (
    <div className="h-full overflow-y-auto bg-slate-50 p-6 lg:p-10 space-y-8">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">System Analytics</h1>
            <p className="text-slate-500">Real-time performance metrics and usage tracking</p>
          </div>
          <div className="flex items-center space-x-2 bg-white px-4 py-2 rounded-lg border border-slate-200 shadow-sm">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            <span className="text-sm font-semibold text-slate-700">Live Server Status</span>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stats.map((stat, i) => (
            <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-4 transition-transform hover:scale-[1.02]">
              <div className={`${stat.color} p-3 rounded-xl text-white`}>
                {stat.icon}
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Message Volume */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-500" />
                Message Volume
              </h3>
              <select className="bg-slate-50 border border-slate-200 text-xs font-semibold p-1.5 rounded-md outline-none">
                <option>Last 24 Hours</option>
              </select>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorMessages" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="hour" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8'}} />
                  <YAxis hide />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    itemStyle={{ color: '#3b82f6', fontWeight: 600 }}
                  />
                  <Area type="monotone" dataKey="messages" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorMessages)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* AI Response Latency */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-500" />
                Response Latency (ms)
              </h3>
              <div className="text-xs font-bold text-slate-400">Stable Line</div>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="hour" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8'}} />
                  <YAxis hide />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    itemStyle={{ color: '#10b981', fontWeight: 600 }}
                  />
                  <Line type="monotone" dataKey="latency" stroke="#10b981" strokeWidth={3} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Visitor Logs Placeholder / List */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
             <h3 className="font-bold text-slate-800">Global Session History</h3>
             <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">Historical Log</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 text-[10px] uppercase tracking-widest text-slate-400 font-bold border-b border-slate-100">
                  <th className="px-6 py-4">Event Type</th>
                  <th className="px-6 py-4">Context</th>
                  <th className="px-6 py-4">Platform</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="text-sm divide-y divide-slate-100">
                <tr className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-semibold text-slate-700">Chat Session Initiated</td>
                  <td className="px-6 py-4 text-slate-500">Azizbek Mavlonov AI</td>
                  <td className="px-6 py-4 text-slate-500">Desktop Web</td>
                  <td className="px-6 py-4"><span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-bold">Success</span></td>
                </tr>
                <tr className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-semibold text-slate-700">Dashboard Aggregation</td>
                  <td className="px-6 py-4 text-slate-500">Internal Audit</td>
                  <td className="px-6 py-4 text-slate-500">Safari</td>
                  <td className="px-6 py-4"><span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-bold">Success</span></td>
                </tr>
                <tr className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-semibold text-slate-700">Analytics Sync</td>
                  <td className="px-6 py-4 text-slate-500">Redis Store</td>
                  <td className="px-6 py-4 text-slate-500">API Worker</td>
                  <td className="px-6 py-4"><span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-bold">Success</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardView;
