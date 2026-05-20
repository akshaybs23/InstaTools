'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { db } from '@/firebase/config';
import { collection, query, where, getDocs, addDoc, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import toast, { Toaster } from 'react-hot-toast';
import { Plus, Trash2 } from 'lucide-react';

interface Automation {
  id: string;
  keyword: string;
  replyMessage: string;
  isActive: boolean;
  followerGated: boolean;
  nonFollowerMessage?: string;
}

export default function AutomationsPage() {
  const { user } = useAuth();
  const [automations, setAutomations] = useState<Automation[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // Form State
  const [keyword, setKeyword] = useState('');
  const [replyMessage, setReplyMessage] = useState('');
  const [followerGated, setFollowerGated] = useState(false);
  const [nonFollowerMessage, setNonFollowerMessage] = useState('Hi 👋 Please follow our account first, then comment again to receive the information.');

  const fetchAutomations = async () => {
    if (!user) return;
    try {
      const q = query(collection(db, 'automations'), where('userId', '==', user.uid));
      const snap = await getDocs(q);
      const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Automation[];
      setAutomations(data);
    } catch {

      toast.error('Failed to load automations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAutomations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      await addDoc(collection(db, 'automations'), {
        userId: user.uid,
        keyword: keyword.toLowerCase(),
        replyMessage,
        followerGated,
        nonFollowerMessage: followerGated ? nonFollowerMessage : null,
        isActive: true,
        createdAt: new Date().toISOString()
      });
      toast.success('Automation created!');
      setShowModal(false);
      resetForm();
      fetchAutomations();
    } catch {
      toast.error('Failed to create automation');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure?')) return;
    try {
      await deleteDoc(doc(db, 'automations', id));
      toast.success('Deleted successfully');
      fetchAutomations();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const toggleStatus = async (id: string, currentStatus: boolean) => {
    try {
      await updateDoc(doc(db, 'automations', id), { isActive: !currentStatus });
      fetchAutomations();
    } catch {
      toast.error('Failed to update status');
    }
  };

  const resetForm = () => {
    setKeyword('');
    setReplyMessage('');
    setFollowerGated(false);
    setNonFollowerMessage('Hi 👋 Please follow our account first, then comment again to receive the information.');
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <Toaster position="top-right" />
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Automations</h1>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
        >
          <Plus className="mr-2 h-4 w-4" />
          New Automation
        </button>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <ul className="divide-y divide-gray-200">
          {automations.map((auto) => (
            <li key={auto.id} className="p-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-medium text-gray-900">
                  Trigger: <span className="font-bold text-indigo-600">&quot;{auto.keyword}&quot;</span>
                </h3>
                <p className="text-sm text-gray-500 mt-1 truncate max-w-md">
                  Action: Send DM &quot;{auto.replyMessage}&quot;
                </p>
                {auto.followerGated && (
                  <span className="inline-flex mt-2 items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    Follower Gated
                  </span>
                )}
              </div>
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => toggleStatus(auto.id, auto.isActive)}
                  className={`px-3 py-1 rounded-full text-sm ${
                    auto.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {auto.isActive ? 'Active' : 'Paused'}
                </button>
                <button onClick={() => handleDelete(auto.id)} className="text-red-500 hover:text-red-700">
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
            </li>
          ))}
          {automations.length === 0 && (
            <li className="p-8 text-center text-gray-500">
              No automations found. Create one to get started!
            </li>
          )}
        </ul>
      </div>

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 max-w-lg w-full">
            <h2 className="text-xl font-semibold mb-4">Create Automation</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Trigger Keyword</label>
                <input
                  type="text"
                  required
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-2 border"
                  placeholder="e.g. price"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">DM Message (Success)</label>
                <textarea
                  required
                  value={replyMessage}
                  onChange={(e) => setReplyMessage(e.target.value)}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-2 border"
                  rows={3}
                  placeholder="Hi! Here is the link..."
                />
              </div>

              <div className="flex items-center mt-4">
                <input
                  type="checkbox"
                  id="followerGated"
                  checked={followerGated}
                  onChange={(e) => setFollowerGated(e.target.checked)}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label htmlFor="followerGated" className="ml-2 block text-sm text-gray-900">
                  Require user to follow account before sending link
                </label>
              </div>

              {followerGated && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mt-4">DM Message (Non-Follower)</label>
                  <textarea
                    required
                    value={nonFollowerMessage}
                    onChange={(e) => setNonFollowerMessage(e.target.value)}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-2 border"
                    rows={2}
                  />
                  <p className="text-xs text-gray-500 mt-1">Sent if the user comments but does not follow you.</p>
                </div>
              )}

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
