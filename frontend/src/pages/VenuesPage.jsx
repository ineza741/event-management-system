import { useState } from 'react';
import { Plus } from 'lucide-react';
import Button from '../components/ui/Button';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Modal from '../components/ui/Modal';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';

const blank = { name: '', address: '', city: '', capacity: 100, type: 'Auditorium' };

export default function VenuesPage() {
  const { currentUser } = useAuth();
  const { venues, createVenue, updateVenue, deleteVenue } = useAppData();
  const [editing, setEditing] = useState(undefined);
  const [confirm, setConfirm] = useState(null);
  const [form, setForm] = useState(blank);
  const canManage = currentUser.role !== 'client';
  const openForm = (venue) => { setEditing(venue || null); setForm(venue ? { ...venue } : blank); };
  const save = (event) => { event.preventDefault(); editing ? updateVenue(editing.id, { ...form, capacity: Number(form.capacity) }) : createVenue({ ...form, capacity: Number(form.capacity) }); setEditing(undefined); };

  return (
    <div className="page-stack">
      <div className="page-title row-title"><div><p className="eyebrow">Venues Module</p><h1>Campus venues</h1></div>{canManage && <Button onClick={() => openForm(null)}><Plus size={16} /> Add venue</Button>}</div>
      <section className="venue-grid">
        {venues.map((venue) => <article className="venue-card" key={venue.id}><span>{venue.type}</span><h3>{venue.name}</h3><p>{venue.address}, {venue.city}</p><strong>{venue.capacity} capacity</strong>{canManage && <div className="table-actions"><button onClick={() => openForm(venue)}>Edit</button><button className="danger-link" onClick={() => setConfirm(venue)}>Delete</button></div>}</article>)}
      </section>
      {editing !== undefined && <Modal title={editing ? 'Edit venue' : 'Add venue'} onClose={() => setEditing(undefined)}><form className="form-grid" onSubmit={save}><label className="field"><span>Name</span><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label><label className="field"><span>Address</span><input required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></label><label className="field"><span>City</span><input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></label><label className="field"><span>Capacity</span><input type="number" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} /></label><label className="field"><span>Type</span><input value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} /></label><div className="modal-actions"><Button variant="ghost" type="button" onClick={() => setEditing(undefined)}>Cancel</Button><Button type="submit">Save venue</Button></div></form></Modal>}
      {confirm && <ConfirmDialog message={`Delete ${confirm.name}?`} onCancel={() => setConfirm(null)} onConfirm={() => { deleteVenue(confirm.id); setConfirm(null); }} confirmLabel="Delete venue" />}
    </div>
  );
}
