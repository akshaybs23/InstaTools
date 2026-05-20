'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { db } from '@/firebase/config';
import { doc, getDoc, setDoc, deleteDoc } from 'firebase/firestore';
import toast, { Toaster } from 'react-hot-toast';
import { Link2Off, Share2 } from 'lucide-react';

export default function IntegrationsPage() {
  const { user } = useAuth();
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkConnection() {
      if (!user) return;
      const ref = doc(db, 'instagram_accounts', user.uid);
      const snap = await getDoc(ref);
      setIsConnected(snap.exists());
      setLoading(false);
    }
    checkConnection();
  }, [user]);

  const handleConnect = async () => {
    // Simulated OAuth flow for MVP
    try {
      if (!user) return;
      await setDoc(doc(db, 'instagram_accounts', user.uid), {
        userId: user.uid,
        accountId: 'mock_ig_account_id',
        username: 'mock_instagram_user',
        accessToken: 'mock_long_lived_access_token',
        connectedAt: new Date().toISOString(),
      });
      setIsConnected(true);
      toast.success('Successfully connected Instagram account!');
    } catch (error) {
      console.error(error);
      toast.error('Failed to connect.');
    }
  };

  const handleDisconnect = async () => {
    try {
      if (!user) return;
      await deleteDoc(doc(db, 'instagram_accounts', user.uid));
      setIsConnected(false);
      toast.success('Disconnected Instagram account.');
    } catch (error) {
      console.error(error);
      toast.error('Failed to disconnect.');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <Toaster position="top-right" />
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Integrations</h1>

      <div className="bg-white shadow rounded-lg p-6 max-w-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="bg-pink-100 p-3 rounded-full">
              <Share2 className="h-6 w-6 text-pink-600" />
            </div>
            <div>
              <h2 className="text-lg font-medium text-gray-900">Instagram Business</h2>
              <p className="text-sm text-gray-500">
                Connect to enable comment triggers and automated DMs.
              </p>
            </div>
          </div>
          <div>
            {isConnected ? (
              <button
                onClick={handleDisconnect}
                className="flex items-center px-4 py-2 border border-red-300 text-sm font-medium rounded-md text-red-700 bg-white hover:bg-red-50"
              >
                <Link2Off className="mr-2 h-4 w-4" />
                Disconnect
              </button>
            ) : (
              <button
                onClick={handleConnect}
                className="flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
              >
                Connect
              </button>
            )}
          </div>
        </div>

        {isConnected && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <p className="text-sm text-gray-600">
              <span className="font-medium text-green-600">Connected</span> as @mock_instagram_user
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
