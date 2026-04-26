import { useState } from 'react';
import { Plus } from 'lucide-react';
import Button from '../components/ui/Button';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import DataTable from '../components/ui/DataTable';
import Modal from '../components/ui/Modal';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';

const blank = { name: '', description: '', color: '#2364aa' };

export default function CategoriesPage() {
  const { currentUser } = useAuth();
  const { categories, events, createCategory, updateCategory, deleteCategory } = useAppData();
  const [editing, setEditing] = useState(undefined);
  const [confirm, setConfirm] = useState(null);
  const [form, setForm] = useState(blank);
  const canManage = currentUser.role !== 'client';
  const openForm = (category) => { setEditing(category || null); setForm(category ? { ...category } : blank); };
  const save = (event) => { event.preventDefault(); editing ? updateCategory(editing.id, form) : createCategory(form); setEditing(undefined); };

  return (
    <div className="page-stack">
      <div className="page-title row-title"><div><p className="eyebrow">Categories Module</p><h1>Event categories</h1></div>{canManage && <Button onClick={() => openForm(null)}><Plus size={16} /> Add category</Button>}</div>
      <section className="panel">
        <DataTable rows={categories} columns={[{ key: 'name', label: 'Name', render: (row) => <span className="category-chip" style={{ '--chip': row.color }}>{row.name}</span> }, { key: 'description', label: 'Description' }, { key: 'events', label: 'Events using it', render: (row) => events.filter((event) => event.categoryId === row.id).length }, { key: 'actions', label: 'Actions', render: (row) => canManage ? <div className="table-actions"><button onClick={() => openForm(row)}>Edit</button><button className="danger-link" onClick={() => setConfirm(row)}>Delete</button></div> : <span className="muted">View only</span> }]} />
      </section>
      {editing !== undefined && <Modal title={editing ? 'Edit category' : 'Add category'} onClose={() => setEditing(undefined)}><form className="form-grid" onSubmit={save}><label className="field"><span>Name</span><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label><label className="field"><span>Color</span><input type="color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} /></label><label className="field field-full"><span>Description</span><textarea rows="3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label><div className="modal-actions"><Button variant="ghost" type="button" onClick={() => setEditing(undefined)}>Cancel</Button><Button type="submit">Save category</Button></div></form></Modal>}
      {confirm && <ConfirmDialog message={`Delete ${confirm.name}?`} onCancel={() => setConfirm(null)} onConfirm={() => { deleteCategory(confirm.id); setConfirm(null); }} confirmLabel="Delete category" />}
    </div>
  );
}
