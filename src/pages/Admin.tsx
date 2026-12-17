import React, { useEffect, useState } from 'react';
import { KeyRound, Trash2, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import { supabase } from '../lib/supabase';

interface House {
  house_id: string;
  owner_name: string;
  address: string;
  mobile: string;
}

const inputClass =
  'w-full px-4 py-2 bg-gray-700/50 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-white placeholder-gray-400';

// NOTE: This login is only a simple screen lock for a demo. The username and
// password are visible to anyone who inspects the website code. Before using
// this for real, switch to Supabase Auth (see README).
function Admin() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const [houses, setHouses] = useState<House[]>([]);
  const [form, setForm] = useState({ house_id: '', owner_name: '', address: '', mobile: '' });

  const loadHouses = async () => {
    const { data, error } = await supabase
      .from('houses')
      .select('*')
      .order('house_id');
    if (error) toast.error('Could not load houses');
    else setHouses(data || []);
  };

  useEffect(() => {
    if (loggedIn) loadHouses();
  }, [loggedIn]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      toast.error('Please fill in all fields');
      return;
    }
    if (username === 'admin' && password === 'admin123') {
      toast.success('Login successful');
      setLoggedIn(true);
    } else {
      toast.error('Invalid credentials');
    }
  };

  const addHouse = async (e: React.FormEvent) => {
    e.preventDefault();
    const row = {
      house_id: form.house_id.trim().toUpperCase(),
      owner_name: form.owner_name.trim(),
      address: form.address.trim(),
      mobile: form.mobile.trim(),
    };
    if (!row.house_id || !row.owner_name || !row.address || !row.mobile) {
      toast.error('Please fill in all fields');
      return;
    }
    const { error } = await supabase.from('houses').insert([row]);
    if (error) {
      toast.error(error.code === '23505' ? 'That House ID already exists' : 'Failed to add house');
    } else {
      toast.success('House added');
      setForm({ house_id: '', owner_name: '', address: '', mobile: '' });
      loadHouses();
    }
  };

  const removeHouse = async (r: House) => {
    if (!window.confirm(`Remove house ${r.house_id} (${r.owner_name})? All its visitor records will also be deleted.`)) return;
    const { error } = await supabase.from('houses').delete().eq('house_id', r.house_id);
    if (error) toast.error('Failed to remove house');
    else {
      toast.success('House removed');
      loadHouses();
    }
  };

  if (!loggedIn) {
    return (
      <div className="max-w-md mx-auto">
        <div className="bg-gray-800/30 backdrop-blur-md rounded-xl shadow-xl p-8 mb-8 border border-gray-700">
          <h1 className="text-3xl font-bold text-white mb-8 text-center">
            Add / Remove Houses
          </h1>
          <div className="bg-gray-800/30 backdrop-blur-md rounded-lg p-6 border border-gray-700">
            <h2 className="text-xl font-semibold mb-4 flex items-center text-white">
              <KeyRound className="w-6 h-6 mr-2 text-blue-400" />
              Admin Login
            </h2>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Username</label>
                <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} className={inputClass} placeholder="Enter username" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Password</label>
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} placeholder="Enter password" />
              </div>
              <button type="submit" className="w-full py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                Login
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bg-gray-800/30 backdrop-blur-md rounded-xl shadow-xl p-8 border border-gray-700">
        <h1 className="text-3xl font-bold text-white mb-6">Add House</h1>
        <form onSubmit={addHouse} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input className={inputClass} placeholder="House ID (e.g. H301)" value={form.house_id} onChange={(e) => setForm({ ...form, house_id: e.target.value })} />
          <input className={inputClass} placeholder="Owner / resident name" value={form.owner_name} onChange={(e) => setForm({ ...form, owner_name: e.target.value })} />
          <input className={inputClass} placeholder="Address (e.g. Block C, House 301)" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <input className={inputClass} placeholder="Mobile number" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
          <button type="submit" className="md:col-span-2 flex items-center justify-center py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <UserPlus className="w-5 h-5 mr-2" />
            Add House
          </button>
        </form>
      </div>

      <div className="bg-gray-800/30 backdrop-blur-md rounded-xl shadow-xl p-8 border border-gray-700">
        <h2 className="text-2xl font-bold text-white mb-4">All Houses ({houses.length})</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-700">
            <thead>
              <tr className="text-left text-xs text-gray-400 uppercase">
                <th className="px-4 py-2">House ID</th>
                <th className="px-4 py-2">Owner</th>
                <th className="px-4 py-2">Address</th>
                <th className="px-4 py-2">Mobile</th>
                <th className="px-4 py-2"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700 text-sm text-gray-300">
              {houses.map((r) => (
                <tr key={r.house_id}>
                  <td className="px-4 py-3 text-white">{r.house_id}</td>
                  <td className="px-4 py-3">{r.owner_name}</td>
                  <td className="px-4 py-3">{r.address}</td>
                  <td className="px-4 py-3">{r.mobile}</td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => removeHouse(r)} className="text-red-400 hover:text-red-300" aria-label={`Remove ${r.house_id}`}>
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {houses.length === 0 && <p className="text-center py-4 text-gray-400">No houses yet</p>}
        </div>
      </div>
    </div>
  );
}

export default Admin;
