import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Search, CreditCard as Edit2, Trash2, X } from 'lucide-react';
import type { Database } from '../lib/database.types';

type Contact = Database['public']['Tables']['strategic_contacts']['Row'];

export default function StrategicContacts() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [filtered, setFiltered] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Contact | null>(null);
  const [form, setForm] = useState({
    name: '', contact_type: 'agent' as 'agent' | 'broker' | 'consultant' | 'other',
    email: '', phone: '', commission_percentage: 0, trust_level: 'medium' as 'high' | 'medium' | 'low',
    contribution_score: 0, status: 'active' as 'active' | 'inactive', remarks: ''
  });

  useEffect(() => { loadContacts(); }, []);
  useEffect(() => { setFiltered(contacts.filter(c => c.name.toLowerCase().includes(search.toLowerCase()))); }, [search, contacts]);

  async function loadContacts() {
    const { data } = await supabase.from('strategic_contacts').select('*').order('created_at', { ascending: false });
    setContacts(data || []);
    setFiltered(data || []);
    setLoading(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editing) {
      await supabase.from('strategic_contacts').update(form).eq('id', editing.id);
    } else {
      await supabase.from('strategic_contacts').insert([form]);
    }
    setShowModal(false);
    setForm({ name: '', contact_type: 'agent', email: '', phone: '', commission_percentage: 0, trust_level: 'medium', contribution_score: 0, status: 'active', remarks: '' });
    setEditing(null);
    loadContacts();
  }

  if (loading) return <div className="flex items-center justify-center h-full"><div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-slate-900 border-r-transparent"></div></div>;

  return (
    <div className="space-y-6">
      <div className="flex gap-4 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input type="text" placeholder="Search contacts..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-slate-900" />
        </div>
        <button onClick={() => { setForm({ name: '', contact_type: 'agent', email: '', phone: '', commission_percentage: 0, trust_level: 'medium', contribution_score: 0, status: 'active', remarks: '' }); setEditing(null); setShowModal(true); }} className="bg-slate-900 text-white px-4 py-2 rounded-lg font-medium hover:bg-slate-800 flex items-center gap-2">
          <Plus className="w-5 h-5" />Add Contact
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Commission</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Trust Level</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Score</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filtered.map(c => (
              <tr key={c.id} className="hover:bg-slate-50">
                <td className="px-6 py-4"><div className="font-medium">{c.name}</div><div className="text-sm text-slate-500">{c.email}</div></td>
                <td className="px-6 py-4"><span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">{c.contact_type}</span></td>
                <td className="px-6 py-4 text-sm">{c.commission_percentage}%</td>
                <td className="px-6 py-4"><span className={`px-2 py-1 text-xs font-medium rounded-full ${c.trust_level === 'high' ? 'bg-green-100 text-green-800' : c.trust_level === 'medium' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'}`}>{c.trust_level}</span></td>
                <td className="px-6 py-4 text-sm">{c.contribution_score}</td>
                <td className="px-6 py-4"><span className={`px-2 py-1 text-xs font-medium rounded-full ${c.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-800'}`}>{c.status}</span></td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => { setEditing(c); setForm(c); setShowModal(true); }} className="p-1 text-slate-600 hover:text-slate-900"><Edit2 className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-xl w-full">
            <div className="flex items-center justify-between p-6 border-b">
              <h3 className="text-xl font-bold">{editing ? 'Edit Contact' : 'Add Contact'}</h3>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-100 rounded-lg"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-2">Name *</label>
                  <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 border rounded-lg" required /></div>
                <div><label className="block text-sm font-medium mb-2">Type</label>
                  <select value={form.contact_type} onChange={(e) => setForm({ ...form, contact_type: e.target.value as any })} className="w-full px-3 py-2 border rounded-lg">
                    <option value="agent">Agent</option><option value="broker">Broker</option><option value="consultant">Consultant</option><option value="other">Other</option>
                  </select></div>
                <div><label className="block text-sm font-medium mb-2">Email</label>
                  <input type="email" value={form.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 border rounded-lg" /></div>
                <div><label className="block text-sm font-medium mb-2">Phone</label>
                  <input type="text" value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 border rounded-lg" /></div>
                <div><label className="block text-sm font-medium mb-2">Commission %</label>
                  <input type="number" step="0.01" value={form.commission_percentage || 0} onChange={(e) => setForm({ ...form, commission_percentage: parseFloat(e.target.value) })} className="w-full px-3 py-2 border rounded-lg" /></div>
                <div><label className="block text-sm font-medium mb-2">Trust Level</label>
                  <select value={form.trust_level || 'medium'} onChange={(e) => setForm({ ...form, trust_level: e.target.value as any })} className="w-full px-3 py-2 border rounded-lg">
                    <option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
                  </select></div>
              </div>
              <div className="flex gap-3 justify-end pt-4 border-t">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-lg">Cancel</button>
                <button type="submit" className="bg-slate-900 text-white px-4 py-2 rounded-lg">{editing ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
