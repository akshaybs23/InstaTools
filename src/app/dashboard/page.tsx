'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { db } from '@/firebase/config';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { MessageSquare, Zap, AlertCircle, Users } from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    activeAutomations: 0,
    messagesSent: 0,
    failedMessages: 0,
    newFollowers: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      if (!user) return;
      try {
        // Fetch automations count
        const autoQ = query(collection(db, 'automations'), where('userId', '==', user.uid), where('isActive', '==', true));
        const autoSnap = await getDocs(autoQ);

        // Fetch message logs for other stats
        const logsQ = query(collection(db, 'message_logs'), where('userId', '==', user.uid));
        const logsSnap = await getDocs(logsQ);

        let sent = 0;
        let failed = 0;
        let followers = 0;

        logsSnap.forEach((doc) => {
          const data = doc.data();
          if (data.status === 'success') sent++;
          if (data.status === 'failed') failed++;
          if (data.type === 'follow_gated' && data.convertedToFollower) followers++;
        });

        setStats({
          activeAutomations: autoSnap.size,
          messagesSent: sent,
          failedMessages: failed,
          newFollowers: followers, // Note: Simplified implementation
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, [user]);

  if (loading) return <div>Loading dashboard...</div>;

  const statCards = [
    { name: 'Active Automations', value: stats.activeAutomations, icon: Zap, color: 'text-yellow-500' },
    { name: 'Messages Sent', value: stats.messagesSent, icon: MessageSquare, color: 'text-green-500' },
    { name: 'Failed Messages', value: stats.failedMessages, icon: AlertCircle, color: 'text-red-500' },
    { name: 'Followers Gained (Gate)', value: stats.newFollowers, icon: Users, color: 'text-blue-500' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Overview</h1>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <div key={stat.name} className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <stat.icon className={`h-6 w-6 ${stat.color}`} aria-hidden="true" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">{stat.name}</dt>
                    <dd className="text-lg font-medium text-gray-900">{stat.value}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
