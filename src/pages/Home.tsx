import { useEffect, useState } from 'react';
import { Save, Phone, CheckCircle2, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { supabase } from '../lib/supabase';

interface House {
  house_id: string;
  owner_name: string;
  address: string;
  mobile: string;
}

const VISITOR_TYPES = ['Guest', 'Relative', 'Courier', 'Delivery', 'Service / Repair', 'Other'];

const inputClass =
  'w-full px-4 py-2 bg-gray-700/50 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-white placeholder-gray-400';
const labelClass = 'block text-sm text-gray-400 mb-1';

// Current date & time in the format the date-time box needs (YYYY-MM-DDTHH:mm)
const nowForInput = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

function Home() {
  const [houses, setHouses] = useState<House[]>([]);
  const [loadError, setLoadError] = useState('');
  const [houseId, setHouseId] = useState('');
  const [showList, setShowList] = useState(false);
  const [visitorType, setVisitorType] = useState('Guest');
  const [visitorName, setVisitorName] = useState('');
  const [visitorMobile, setVisitorMobile] = useState('');
  const [peopleCount, setPeopleCount] = useState(1);
  const [purpose, setPurpose] = useState('');
  const [visitTime, setVisitTime] = useState(nowForInput());
  const [approval, setApproval] = useState<'' | 'Approved' | 'Denied'>('');
  const [approvedBy, setApprovedBy] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    supabase
      .from('houses')
      .select('*')
      .order('house_id')
      .then(({ data, error }) => {
        if (error) {
          console.error('Supabase error:', error);
          setLoadError(error.message);
        } else {
          setHouses(data || []);
        }
      });
  }, []);

  const query = houseId.trim().toLowerCase();

  // The house matching exactly what the guard typed / selected
  const house = houses.find((h) => h.house_id.toLowerCase() === query);

  // Suggestions shown under the box while typing
  const suggestions = houses
    .filter(
      (h) =>
        !query ||
        h.house_id.toLowerCase().includes(query) ||
        h.owner_name.toLowerCase().includes(query) ||
        h.address.toLowerCase().includes(query)
    )
    .slice(0, 50);

  const resetForm = () => {
    setHouseId('');
    setVisitorType('Guest');
    setVisitorName('');
    setVisitorMobile('');
    setPeopleCount(1);
    setPurpose('');
    setVisitTime(nowForInput());
    setApproval('');
    setApprovedBy('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const mobile = visitorMobile.replace(/\s+/g, '');

    if (!house) return toast.error('Please select or type a valid House ID');
    if (!visitorName.trim()) return toast.error('Visitor name is required');
    if (!/^[0-9]{10}$/.test(mobile)) return toast.error('Visitor mobile number must be 10 digits');
    if (!Number.isInteger(peopleCount) || peopleCount < 1)
      return toast.error('Number of people must be at least 1');
    if (!purpose.trim()) return toast.error('Please enter the purpose of visit');
    if (!visitTime) return toast.error('Please set the date and time of visit');
    if (!approval) return toast.error('Please record the owner\'s decision: Approved or Denied');

    setSaving(true);
    const { error } = await supabase.from('visits').insert([
      {
        house_id: house.house_id,
        visitor_type: visitorType,
        visitor_name: visitorName.trim(),
        visitor_mobile: mobile,
        people_count: peopleCount,
        purpose: purpose.trim(),
        approval,
        approved_by: approvedBy.trim() || null,
        visit_time: new Date(visitTime).toISOString(),
      },
    ]);
    setSaving(false);

    if (error) {
      console.error('Supabase error:', error);
      toast.error(`Failed to save: ${error.message}`, { duration: 10000 });
    } else {
      toast.success(
        approval === 'Approved'
          ? `Entry allowed and saved for ${house.house_id}`
          : `Denied entry recorded for ${house.house_id}`
      );
      resetForm();
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-gray-800/30 backdrop-blur-md rounded-xl shadow-xl p-8 mb-8 border border-gray-700">
        <h1 className="text-3xl font-bold text-white mb-6 text-center">Visitor Entry</h1>

        {loadError && (
          <div className="mb-6 rounded-lg p-4 border border-red-700 bg-red-900/20 text-red-300 text-sm">
            <p className="font-medium">Could not load the house list from the database.</p>
            <p className="mt-1">Reason: {loadError}</p>
            <p className="mt-1">
              Fix: in Supabase run the file <b>supabase/setup.sql</b> (SQL Editor), then refresh this page.
            </p>
          </div>
        )}
        {!loadError && houses.length === 0 && (
          <div className="mb-6 rounded-lg p-4 border border-yellow-700 bg-yellow-900/20 text-yellow-200 text-sm">
            No houses found yet. Add houses on the <b>Houses</b> page (or run <b>supabase/setup.sql</b> for sample houses).
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-6" autoComplete="off">
          {/* Which house? */}
          <div className="relative">
            <label className={labelClass}>House ID (click to choose, or type)</label>
            <input
              value={houseId}
              onChange={(e) => {
                setHouseId(e.target.value);
                setShowList(true);
              }}
              onFocus={() => setShowList(true)}
              onBlur={() => setTimeout(() => setShowList(false), 150)}
              placeholder="e.g. H101"
              className={inputClass}
            />

            {showList && suggestions.length > 0 && !house && (
              <ul className="absolute z-10 mt-1 w-full max-h-60 overflow-y-auto rounded-lg border border-gray-600 bg-gray-800 shadow-xl">
                {suggestions.map((h) => (
                  <li key={h.house_id}>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        setHouseId(h.house_id);
                        setShowList(false);
                      }}
                      className="w-full text-left px-4 py-2 hover:bg-gray-700 text-white"
                    >
                      <span className="font-medium">{h.house_id}</span>
                      <span className="text-gray-400 text-sm"> &middot; {h.owner_name} &middot; {h.address}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {houseId.trim() !== '' && (
              <div
                className={`mt-3 rounded-lg p-4 border ${
                  house
                    ? 'bg-green-900/20 border-green-700 text-green-200'
                    : 'bg-red-900/20 border-red-700 text-red-300'
                }`}
              >
                {house ? (
                  <>
                    <p className="font-medium">{house.owner_name}</p>
                    <p className="text-sm">{house.address} &middot; {house.mobile}</p>
                  </>
                ) : (
                  <p className="text-sm">No house found with this ID</p>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Visitor name *</label>
              <input
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
                placeholder="Full name of the visitor"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Visitor mobile number * (10 digits)</label>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={visitorMobile}
                onChange={(e) => setVisitorMobile(e.target.value.replace(/[^0-9]/g, ''))}
                placeholder="e.g. 9876543210"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Visitor type</label>
              <select
                value={visitorType}
                onChange={(e) => setVisitorType(e.target.value)}
                className={inputClass}
              >
                {VISITOR_TYPES.map((t) => (
                  <option key={t} value={t} className="bg-gray-800">
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Number of people</label>
              <input
                type="number"
                min={1}
                value={peopleCount}
                onChange={(e) => setPeopleCount(parseInt(e.target.value, 10) || 0)}
                className={inputClass}
              />
            </div>
            <div className="md:col-span-2">
              <label className={labelClass}>Date &amp; time of visit</label>
              <input
                type="datetime-local"
                value={visitTime}
                onChange={(e) => setVisitTime(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Purpose of visit *</label>
            <input
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="e.g. Parcel delivery, Family visit, AC repair"
              className={inputClass}
            />
          </div>

          {/* Owner approval step */}
          <div className="rounded-lg border border-gray-600 p-4 bg-gray-800/40">
            <div className="flex items-center justify-between mb-3">
              <p className="text-white font-medium">Owner approval *</p>
              {house && (
                <a
                  href={`tel:${house.mobile}`}
                  className="flex items-center text-sm text-blue-400 hover:text-blue-300"
                >
                  <Phone className="w-4 h-4 mr-1" />
                  Call {house.owner_name} ({house.mobile})
                </a>
              )}
            </div>
            <p className="text-sm text-gray-400 mb-3">
              Call the house, tell them who is at the gate, and record their answer.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setApproval('Approved')}
                className={`flex items-center justify-center py-3 rounded-lg border transition-colors ${
                  approval === 'Approved'
                    ? 'bg-green-600 border-green-500 text-white'
                    : 'border-gray-600 text-gray-300 hover:bg-gray-700/50'
                }`}
              >
                <CheckCircle2 className="w-5 h-5 mr-2" />
                Approved by owner
              </button>
              <button
                type="button"
                onClick={() => setApproval('Denied')}
                className={`flex items-center justify-center py-3 rounded-lg border transition-colors ${
                  approval === 'Denied'
                    ? 'bg-red-600 border-red-500 text-white'
                    : 'border-gray-600 text-gray-300 hover:bg-gray-700/50'
                }`}
              >
                <XCircle className="w-5 h-5 mr-2" />
                Denied / not allowed
              </button>
            </div>
            <div className="mt-3">
              <label className={labelClass}>Approved / answered by (optional)</label>
              <input
                value={approvedBy}
                onChange={(e) => setApprovedBy(e.target.value)}
                placeholder="e.g. Mr. Kumar (owner), Mrs. Kumar"
                className={inputClass}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className={`w-full flex items-center justify-center px-6 py-3 text-white rounded-lg transition-colors disabled:opacity-50 ${
              approval === 'Denied' ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            <Save className="w-5 h-5 mr-2" />
            {saving
              ? 'Saving...'
              : approval === 'Denied'
              ? 'Save as Denied Entry'
              : 'Save Visitor Entry'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Home;
