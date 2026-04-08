import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Users, ClipboardList, FileText, ShoppingCart, CreditCard, TrendingUp, ArrowRight } from 'lucide-react';

interface Metrics {
  totalLeads: number;
  activeInquiries: number;
  quotationsSent: number;
  ordersInProgress: number;
  pendingPayments: number;
}

interface Activity {
  id: string;
  entity_type: string;
  description: string;
  created_at: string;
}

export default function Dashboard({ onNavigate }: { onNavigate: (page: string) => void }) {
  const [metrics, setMetrics] = useState<Metrics>({
    totalLeads: 0,
    activeInquiries: 0,
    quotationsSent: 0,
    ordersInProgress: 0,
    pendingPayments: 0,
  });
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  async function loadDashboardData() {
    try {
      const [leadsCount, inquiriesCount, quotationsCount, ordersCount, paymentsCount, recentActivities] =
        await Promise.all([
          supabase.from('leads').select('*', { count: 'exact', head: true }),
          supabase.from('inquiries').select('*', { count: 'exact', head: true }).eq('status', 'open'),
          supabase.from('quotations').select('*', { count: 'exact', head: true }).eq('status', 'sent'),
          supabase.from('orders').select('*', { count: 'exact', head: true }).eq('status', 'active'),
          supabase.from('payments').select('*', { count: 'exact', head: true }).eq('payment_status', 'pending'),
          supabase.from('activities').select('*').order('created_at', { ascending: false }).limit(10),
        ]);

      setMetrics({
        totalLeads: leadsCount.count || 0,
        activeInquiries: inquiriesCount.count || 0,
        quotationsSent: quotationsCount.count || 0,
        ordersInProgress: ordersCount.count || 0,
        pendingPayments: paymentsCount.count || 0,
      });

      setActivities(recentActivities.data || []);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  }

  const metricCards = [
    {
      title: 'Total Leads',
      value: metrics.totalLeads,
      icon: Users,
      color: 'bg-blue-500',
      page: 'leads',
    },
    {
      title: 'Active Inquiries',
      value: metrics.activeInquiries,
      icon: ClipboardList,
      color: 'bg-green-500',
      page: 'inquiries',
    },
    {
      title: 'Quotations Sent',
      value: metrics.quotationsSent,
      icon: FileText,
      color: 'bg-amber-500',
      page: 'quotations',
    },
    {
      title: 'Orders in Progress',
      value: metrics.ordersInProgress,
      icon: ShoppingCart,
      color: 'bg-violet-500',
      page: 'orders',
    },
    {
      title: 'Pending Payments',
      value: metrics.pendingPayments,
      icon: CreditCard,
      color: 'bg-rose-500',
      page: 'payments',
    },
  ];

  const pipelineStages = [
    { label: 'Leads', count: metrics.totalLeads, color: 'bg-blue-500' },
    { label: 'Inquiries', count: metrics.activeInquiries, color: 'bg-green-500' },
    { label: 'Quotations', count: metrics.quotationsSent, color: 'bg-amber-500' },
    { label: 'Orders', count: metrics.ordersInProgress, color: 'bg-violet-500' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-slate-900 border-r-transparent"></div>
          <p className="mt-4 text-slate-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {metricCards.map((metric) => {
          const Icon = metric.icon;
          return (
            <button
              key={metric.title}
              onClick={() => onNavigate(metric.page)}
              className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-all text-left"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`${metric.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <TrendingUp className="w-5 h-5 text-slate-400" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-1">{metric.value}</h3>
              <p className="text-sm text-slate-600">{metric.title}</p>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Sales Pipeline</h3>
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              {pipelineStages.map((stage, index) => (
                <div key={stage.label} className="flex items-center flex-1">
                  <div className="flex-1">
                    <div className="text-xs font-medium text-slate-600 mb-1">{stage.label}</div>
                    <div className={`${stage.color} h-2 rounded-full`} style={{ width: `${(stage.count / Math.max(...pipelineStages.map(s => s.count), 1)) * 100}%`, minWidth: '20%' }}></div>
                    <div className="text-sm font-bold text-slate-900 mt-1">{stage.count}</div>
                  </div>
                  {index < pipelineStages.length - 1 && (
                    <ArrowRight className="w-5 h-5 text-slate-300 mx-2" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Recent Activities</h3>
          <div className="space-y-3">
            {activities.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-8">No recent activities</p>
            ) : (
              activities.slice(0, 5).map((activity) => (
                <div key={activity.id} className="flex items-start gap-3 pb-3 border-b border-slate-100 last:border-0">
                  <div className="w-2 h-2 bg-slate-400 rounded-full mt-2"></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-900">{activity.description}</p>
                    <p className="text-xs text-slate-500 mt-1">
                      {new Date(activity.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white shadow-lg">
          <h4 className="text-sm font-medium opacity-90 mb-2">Quick Actions</h4>
          <h3 className="text-xl font-bold mb-4">Create New Lead</h3>
          <button
            onClick={() => onNavigate('leads')}
            className="bg-white text-blue-600 px-4 py-2 rounded-lg font-medium hover:bg-blue-50 transition-colors"
          >
            Get Started
          </button>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white shadow-lg">
          <h4 className="text-sm font-medium opacity-90 mb-2">Master Data</h4>
          <h3 className="text-xl font-bold mb-4">Manage Buyers</h3>
          <button
            onClick={() => onNavigate('buyers')}
            className="bg-white text-green-600 px-4 py-2 rounded-lg font-medium hover:bg-green-50 transition-colors"
          >
            View All
          </button>
        </div>

        <div className="bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl p-6 text-white shadow-lg">
          <h4 className="text-sm font-medium opacity-90 mb-2">Operations</h4>
          <h3 className="text-xl font-bold mb-4">Track Orders</h3>
          <button
            onClick={() => onNavigate('orders')}
            className="bg-white text-amber-600 px-4 py-2 rounded-lg font-medium hover:bg-amber-50 transition-colors"
          >
            View Orders
          </button>
        </div>
      </div>
    </div>
  );
}
