import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Search, CreditCard as Edit2, MessageCircle, X, Send } from 'lucide-react';
import type { Database } from '../lib/database.types';

type Lead = Database['public']['Tables']['leads']['Row'];

export default function Leads({ onNavigate }: { onNavigate: (page: string) => void }) {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [filtered, setFiltered] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showWhatsApp, setShowWhatsApp] = useState(false);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Lead | null>(null);
  const [form, setForm] = useState({
    name: '', email: '', phone: '', source: '', product_interest: '',
    priority: 'medium' as 'low' | 'medium' | 'high', status: 'new' as 'new' | 'contacted' | 'qualified' | 'lost',
    follow_up_date: '', remarks: ''
  });
  const [whatsappMessage, setWhatsappMessage] = useState('');

  useEffect(() => { loadLeads(); }, []);
  useEffect(() => { setFiltered(leads.filter(l => l.name.toLowerCase().includes(search.toLowerCase()))); }, [search, leads]);

  async function loadLeads() {
    const { data } = await supabase.from('leads').select('*').order('created_at', { ascending: false });
    setLeads(data || []);
    setFiltered(data || []);
    setLoading(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editing) {
      await supabase.from('leads').update(form).eq('id', editing.id);
    } else {
      await supabase.from('leads').insert([form]);
    }
    setShowModal(false);
    setForm({ name: '', email: '', phone: '', source: '', product_interest: '', priority: 'medium', status: 'new', follow_up_date: '', remarks: '' });
    setEditing(null);
    loadLeads();
  }

  async function handleWhatsAppLead() {
    const match = whatsappMessage.match(/(?:name|hi|hello)[:\s]+([a-z\s]+)/i);
    const phoneMatch = whatsappMessage.match(/\+?\d{10,}/);
    const productMatch = whatsappMessage.match(/(?:looking for|need|want|interested in)[:\s]+([a-z\s]+)/i);

    if (match) {
      const newLead = {
        name: match[1].trim(),
        phone: phoneMatch ? phoneMatch[0] : '',
        source: 'WhatsApp',
        product_interest: productMatch ? productMatch[1].trim() : 'Not specified',
        priority: 'medium' as const,
        status: 'new' as const,
        remarks: `Created from WhatsApp: "${whatsappMessage}"`
      };

      await supabase.from('leads').insert([newLead]);
      setWhatsappMessage('');
      setShowWhatsApp(false);
      loadLeads();
    }
  }

  if (loading) return <div className="flex items-center justify-center h-full"><div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-slate-900 border-r-transparent"></div></div>;

  return (
    <div className="space-y-6">
      <div className="flex gap-4 justify-between flex-wrap">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input type="text" placeholder="Search leads..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-slate-900" />
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowWhatsApp(true)} className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 flex items-center gap-2">
            <MessageCircle className="w-5 h-5" />WhatsApp Lead
          </button>
          <button onClick={() => { setForm({ name: '', email: '', phone: '', source: '', product_interest: '', priority: 'medium', status: 'new', follow_up_date: '', remarks: '' }); setEditing(null); setShowModal(true); }} className="bg-slate-900 text-white px-4 py-2 rounded-lg font-medium hover:bg-slate-800 flex items-center gap-2">
            <Plus className="w-5 h-5" />Add Lead
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {['new', 'contacted', 'qualified', 'lost'].map(status => {
          const count = leads.filter(l => l.status === status).length;
          return (
            <div key={status} className="bg-white p-4 rounded-lg border">
              <div className="text-2xl font-bold">{count}</div>
              <div className="text-sm text-slate-600 capitalize">{status}</div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Contact</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Source</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Interest</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Priority</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filtered.map(lead => (
              <tr key={lead.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 font-medium">{lead.name}</td>
                <td className="px-6 py-4"><div className="text-sm">{lead.email}</div><div className="text-sm text-slate-500">{lead.phone}</div></td>
                <td className="px-6 py-4 text-sm">{lead.source}</td>
                <td className="px-6 py-4 text-sm">{lead.product_interest}</td>
                <td className="px-6 py-4"><span className={`px-2 py-1 text-xs font-medium rounded-full ${lead.priority === 'high' ? 'bg-red-100 text-red-800' : lead.priority === 'medium' ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'}`}>{lead.priority}</span></td>
                <td className="px-6 py-4"><span className={`px-2 py-1 text-xs font-medium rounded-full ${lead.status === 'new' ? 'bg-blue-100 text-blue-800' : lead.status === 'contacted' ? 'bg-amber-100 text-amber-800' : lead.status === 'qualified' ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-800'}`}>{lead.status}</span></td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => { setEditing(lead); setForm(lead); setShowModal(true); }} className="p-1 text-slate-600 hover:text-slate-900"><Edit2 className="w-4 h-4" /></button>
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
              <h3 className="text-xl font-bold">{editing ? 'Edit Lead' : 'Add Lead'}</h3>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-100 rounded-lg"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-2">Name *</label>
                  <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 border rounded-lg" required /></div>
                <div><label className="block text-sm font-medium mb-2">Email</label>
                  <input type="email" value={form.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 border rounded-lg" /></div>
                <div><label className="block text-sm font-medium mb-2">Phone</label>
                  <input type="text" value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 border rounded-lg" /></div>
                <div><label className="block text-sm font-medium mb-2">Source</label>
                  <input type="text" value={form.source || ''} onChange={(e) => setForm({ ...form, source: e.target.value })} className="w-full px-3 py-2 border rounded-lg" /></div>
                <div><label className="block text-sm font-medium mb-2">Product Interest</label>
                  <input type="text" value={form.product_interest || ''} onChange={(e) => setForm({ ...form, product_interest: e.target.value })} className="w-full px-3 py-2 border rounded-lg" /></div>
                <div><label className="block text-sm font-medium mb-2">Priority</label>
                  <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as any })} className="w-full px-3 py-2 border rounded-lg">
                    <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
                  </select></div>
                <div><label className="block text-sm font-medium mb-2">Status</label>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as any })} className="w-full px-3 py-2 border rounded-lg">
                    <option value="new">New</option><option value="contacted">Contacted</option><option value="qualified">Qualified</option><option value="lost">Lost</option>
                  </select></div>
                <div><label className="block text-sm font-medium mb-2">Follow-up Date</label>
                  <input type="date" value={form.follow_up_date || ''} onChange={(e) => setForm({ ...form, follow_up_date: e.target.value })} className="w-full px-3 py-2 border rounded-lg" /></div>
              </div>
              <div className="flex gap-3 justify-end pt-4 border-t">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-lg">Cancel</button>
                <button type="submit" className="bg-slate-900 text-white px-4 py-2 rounded-lg">{editing ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showWhatsApp && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
            <div className="flex items-center justify-between p-6 border-b bg-green-600 text-white rounded-t-xl">
              <div className="flex items-center gap-3">
                <MessageCircle className="w-6 h-6" />
                <h3 className="text-xl font-bold">WhatsApp Lead Capture</h3>
              </div>
              <button onClick={() => setShowWhatsApp(false)} className="p-2 hover:bg-green-700 rounded-lg"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6">
              <div className="bg-slate-100 p-4 rounded-lg mb-4">
                <p className="text-sm text-slate-600 mb-2">Example message:</p>
                <p className="text-sm italic">"Hi, my name is John Smith. I'm looking for Organic Rice. My number is +1234567890"</p>
              </div>
              <textarea
                value={whatsappMessage}
                onChange={(e) => setWhatsappMessage(e.target.value)}
                placeholder="Paste WhatsApp message here..."
                rows={4}
                className="w-full px-3 py-2 border rounded-lg mb-4"
              />
              <button
                onClick={handleWhatsAppLead}
                className="w-full bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 flex items-center justify-center gap-2"
              >
                <Send className="w-5 h-5" />
                Create Lead from Message
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
