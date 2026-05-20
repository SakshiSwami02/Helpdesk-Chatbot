import { useEffect, useState } from 'react';
import {
  Users,
  MessageSquare,
  TrendingUp,
  Clock,
  ThumbsUp,
  AlertCircle,
} from 'lucide-react';
import { adminService } from '@/services';
import { DashboardStats, DailyStats } from '@/types';

export function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [dailyStats, setDailyStats] = useState<DailyStats[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [statsRes, dailyRes] = await Promise.all([
        adminService.getDashboardStats(),
        adminService.getDailyStats(30),
      ]);

      if (statsRes.success) {
        setStats(statsRes.data?.stats || null);
      }
      if (dailyRes.success) {
        setDailyStats(dailyRes.data?.stats || []);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const statCards = [
    { label: 'Total Users', value: stats?.totalUsers || 0, icon: Users, color: 'text-blue-600' },
    { label: 'Conversations', value: stats?.totalConversations || 0, icon: MessageSquare, color: 'text-green-600' },
    { label: 'Active Users', value: stats?.activeUsers || 0, icon: TrendingUp, color: 'text-purple-600' },
    { label: 'Avg Response', value: `${stats?.avgResponseTime || 0}ms`, icon: Clock, color: 'text-orange-600' },
    { label: 'Satisfaction', value: `${Math.round(stats?.satisfactionRate || 0)}%`, icon: ThumbsUp, color: 'text-pink-600' },
    { label: 'Unresolved', value: stats?.unresolvedQueries || 0, icon: AlertCircle, color: 'text-red-600' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">Overview of your helpdesk performance</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((stat) => (
          <div key={stat.label} className="bg-card border rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className="text-3xl font-bold mt-1">{stat.value}</p>
              </div>
              <div className={`p-3 rounded-lg bg-muted ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="bg-card border rounded-xl p-6">
        <h2 className="text-lg font-semibold mb-4">Recent Activity</h2>
        <p className="text-muted-foreground">
          Dashboard analytics and detailed reports coming soon...
        </p>
      </div>
    </div>
  );
}
