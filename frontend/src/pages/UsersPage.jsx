import { useMemo, useState } from 'react';
import { Download, Plus, Search, Upload } from 'lucide-react';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import DataTable from '../components/ui/DataTable';
import Modal from '../components/ui/Modal';
import { useAppData } from '../context/AppDataContext';
import { shortDate } from '../utils/formatters';

const blank = { name: '', email: '', role: 'client', status: 'Active', department: '' };

export default function UsersPage() {
  const { users, createUser, updateUser, deleteUser, notify } = useAppData();
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(undefined);
  const [confirm, setConfirm] = useState(null);
  const [form, setForm] = useState(blank);

  const rows = useMemo(() => users.filter((user) => `${user.name} ${user.email} ${user.role}`.toLowerCase().includes(query.toLowerCase())), [users, query]);

  const openForm = (user) => {
    setEditing(user || null);
    setForm(user ? { ...user } : blank);
  };

  const save = (event) => {
    event.preventDefault();
    editing ? updateUser(editing.id, form) : createUser(form);
    setEditing(undefined);
  };

  return (
    <div className="page-stack">
      <div className="page-title row-title"><div><p className="eyebrow">Admin Module</p><h1>User management</h1></div><Button onClick={() => openForm(null)}><Plus size={16} /> Add user</Button></div>
      <div className="toolbar"><div className="search-box"><Search size={16} /><input placeholder="Search users..." value={query} onChange={(e) => setQuery(e.target.value)} /></div><Button variant="secondary" onClick={() => notify('Excel import preview completed. No backend upload was required.')}><Upload size={16} /> Import from Excel</Button><Button variant="ghost" onClick={() => notify('User export generated as frontend simulation.')}><Download size={16} /> Export</Button></div>
      <section className="panel">
        <DataTable rows={rows} columns={[
          { key: 'name', label: 'Name' },
          { key: 'email', label: 'Email' },
          { key: 'role', label: 'Role', render: (row) => <Badge tone="info">{row.role === 'manager' ? 'Event Manager' : row.role}</Badge> },
          { key: 'status', label: 'Status', render: (row) => <Badge>{row.status}</Badge> },
          { key: 'joined', label: 'Joined', render: (row) => shortDate(row.joined) },
          { key: 'actions', label: 'Actions', render: (row) => <div className="table-actions"><button onClick={() => openForm(row)}>Edit</button><button className="danger-link" onClick={() => setConfirm(row)}>Delete</button></div> }
        ]} />
      </section>
      {editing !== undefined && <UserModal title={editing ? 'Edit user' : 'Add user'} form={form} setForm={setForm} onClose={() => setEditing(undefined)} onSave={save} />}
      {confirm && <ConfirmDialog message={`Delete ${confirm.name}?`} onCancel={() => setConfirm(null)} onConfirm={() => { deleteUser(confirm.id); setConfirm(null); }} confirmLabel="Delete user" />}
    </div>
  );
}

function UserModal({ title, form, setForm, onSave, onClose }) {
  return (
    <Modal title={title} onClose={onClose}>
      <form className="form-grid" onSubmit={onSave}>
        <label className="field"><span>Full name</span><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label className="field"><span>Email</span><input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label className="field"><span>Role</span><select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}><option value="admin">Admin</option><option value="manager">Event Manager</option><option value="client">Client</option></select></label>
        <label className="field"><span>Status</span><select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option>Active</option><option>Pending</option><option>Inactive</option></select></label>
        <label className="field field-full"><span>Department</span><input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} /></label>
        <div className="modal-actions"><Button variant="ghost" type="button" onClick={onClose}>Cancel</Button><Button type="submit">Save user</Button></div>
      </form>
    </Modal>
  );
}
