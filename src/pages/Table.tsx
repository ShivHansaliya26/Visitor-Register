import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { supabase } from '../lib/supabase';

interface Visit {
  visit_id: string;
  house_id: string;
  visitor_type: string;
  visitor_name: string;
  visitor_mobile: string;
  approval: 'Approved' | 'Denied';
  approved_by: string | null;
  people_count: number;
  purpose: string;
  visit_time: string;
  left_time: string | null;
  houses: {
    owner_name: string;
    address: string;
  } | null;
}

const th =
  'px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider';
const td = 'px-4 py-4 whitespace-nowrap text-sm text-gray-300';

function Table() {
  const [visits, setVisits] = useState<Visit[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [date, setDate] = useState('');

  useEffect(() => {
    fetchVisits();
  }, []);

  const fetchVisits = async () => {
    const { data, error } = await supabase
      .from('visits')
      .select('*, houses ( owner_name, address )')
      .order('visit_time', { ascending: false });

    if (error) {
      console.error('Error fetching visits:', error);
      toast.error(`Database error: ${error.message}`, { duration: 10000 });
    } else {
      setVisits((data as unknown as Visit[]) || []);
    }
    setLoading(false);
  };

  const markLeft = async (id: string) => {
    const { error } = await supabase
      .from('visits')
      .update({ left_time: new Date().toISOString() })
      .eq('visit_id', id);
    if (error) {
      toast.error('Failed to update');
    } else {
      toast.success('Marked as left');
      fetchVisits();
    }
  };

  const formatDateTime = (s: string) => new Date(s).toLocaleString();

  // Local date (YYYY-MM-DD) of a timestamp, for the date filter
  const localDate = (s: string) => {
    const d = new Date(s);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return visits.filter((v) => {
      if (date && localDate(v.visit_time) !== date) return false;
      if (!q) return true;
      return [
        v.house_id,
        v.houses?.owner_name,
        v.visitor_name,
        v.visitor_mobile,
        v.approval,
        v.visitor_type,
        v.purpose,
      ]
        .filter(Boolean)
        .some((x) => String(x).toLowerCase().includes(q));
    });
  }, [visits, search, date]);

  return (
    <div className="max-w-7xl mx-auto">
      <div className="bg-gray-800/30 backdrop-blur-md rounded-xl shadow-xl p-8 border border-gray-700">
        <h1 className="text-3xl font-bold text-white mb-6">Visitor Records</h1>

        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search house ID, owner, visitor, purpose..."
            className="flex-1 px-4 py-2 bg-gray-700/50 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-white placeholder-gray-400"
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-4 py-2 bg-gray-700/50 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-white"
          />
          {(search || date) && (
            <button
              onClick={() => {
                setSearch('');
                setDate('');
              }}
              className="px-4 py-2 text-gray-300 border border-gray-600 rounded-lg hover:bg-gray-700/50"
            >
              Clear
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-700">
            <thead className="bg-gray-800/50">
              <tr>
                <th className={th}>House ID</th>
                <th className={th}>Owner</th>
                <th className={th}>Visitor</th>
                <th className={th}>Mobile</th>
                <th className={th}>Type</th>
                <th className={th}>People</th>
                <th className={th}>Purpose</th>
                <th className={th}>Date &amp; Time</th>
                <th className={th}>Approval</th>
                <th className={th}>Left</th>
              </tr>
            </thead>
            <tbody className="bg-gray-800/30 divide-y divide-gray-700">
              {filtered.map((v) => (
                <tr key={v.visit_id}>
                  <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-white">
                    {v.house_id}
                  </td>
                  <td className={td}>{v.houses?.owner_name}</td>
                  <td className={td}>{v.visitor_name}</td>
                  <td className={td}>{v.visitor_mobile}</td>
                  <td className={td}>{v.visitor_type}</td>
                  <td className={td}>{v.people_count}</td>
                  <td className={td}>{v.purpose}</td>
                  <td className={td}>{formatDateTime(v.visit_time)}</td>
                  <td className={td}>
                    <span
                      className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        v.approval === 'Approved'
                          ? 'bg-green-900/50 text-green-400'
                          : 'bg-red-900/50 text-red-400'
                      }`}
                    >
                      {v.approval}
                    </span>
                    {v.approved_by && (
                      <span className="block text-xs text-gray-500">by {v.approved_by}</span>
                    )}
                  </td>
                  <td className={td}>
                    {v.approval === 'Denied' ? (
                      <span className="text-gray-500">Not allowed in</span>
                    ) : v.left_time ? (
                      formatDateTime(v.left_time)
                    ) : (
                      <button
                        onClick={() => markLeft(v.visit_id)}
                        className="px-3 py-1 text-xs rounded-full bg-yellow-900/50 text-yellow-300 hover:bg-yellow-800/60"
                      >
                        Inside - mark left
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {loading && <p className="text-center py-4 text-gray-400">Loading records...</p>}
          {!loading && filtered.length === 0 && (
            <p className="text-center py-4 text-gray-400">No records found</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Table;
