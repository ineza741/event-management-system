import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarPlus, Search } from 'lucide-react';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import DataTable from '../components/ui/DataTable';
import Modal from '../components/ui/Modal';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { canBookEvent, canManageEvent } from '../utils/permissions';
import { currency, shortDate } from '../utils/formatters';

const blank = {
  title: '',
  categoryId: '',
  venueId: '',
  startDate: '',
  endDate: '',
  time: '',
  description: '',
  capacity: 100,
  status: 'Upcoming',
  organizerId: '',
  seatTypes: [{ name: 'Standard', price: 0 }]
};

export default function EventsPage() {
  const { currentUser } = useAuth();
  const { events, categories, venues, users, relations, createEvent, updateEvent, deleteEvent, createBooking, notify } = useAppData();
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(undefined);
  const [confirm, setConfirm] = useState(null);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState(blank);

  const visibleEvents = useMemo(() => {
    const scope = currentUser.role === 'manager' ? events.filter((event) => event.organizerId === currentUser.id) : events;
    return scope.filter((event) => `${event.title} ${relations.categoryById[event.categoryId]?.name} ${relations.venueById[event.venueId]?.name}`.toLowerCase().includes(query.toLowerCase()));
  }, [events, currentUser, query, relations]);

  const managers = users.filter((user) => user.role === 'manager');
  const openForm = (event) => {
    setEditing(event || null);
    setFormError('');
    setForm(event ? { ...event } : { ...blank, categoryId: categories[0]?.id, venueId: venues[0]?.id, organizerId: currentUser.role === 'manager' ? currentUser.id : managers[0]?.id });
  };
  const save = async (event) => {
    event.preventDefault();
    const today = new Date().toISOString().slice(0, 10);
    if (form.endDate < form.startDate) {
      setFormError('End date cannot be earlier than the start date.');
      return;
    }
    if (currentUser.role === 'manager' && form.endDate <= today) {
      setFormError('Managers must choose an end date that is in the future.');
      return;
    }

    const payload = {
      ...form,
      capacity: Number(form.capacity),
      seatTypes: form.seatTypes
        .filter((seat) => seat.name.trim())
        .map((seat) => ({ name: seat.name.trim(), price: Number(seat.price || 0) }))
    };
    try {
      if (editing) {
        await updateEvent(editing.id, payload);
      } else {
        await createEvent(payload);
      }
      setEditing(undefined);
    } catch (error) {
      setFormError(error.message);
      notify(error.message || 'Event could not be saved.', 'error');
    }
  };
  const quickBook = (event) => {
    const seat = event.seatTypes?.[0] || { name: 'Standard', price: 0 };
    createBooking({ eventId: event.id, userId: currentUser.id, seatType: seat.name, quantity: 1, fullName: currentUser.name, email: currentUser.email, price: seat.price });
  };

  return (
    <div className="page-stack">
      <div className="page-title row-title"><div><p className="eyebrow">Events Module</p><h1>{currentUser.role === 'client' ? 'Browse events' : 'Event management'}</h1></div>{currentUser.role !== 'client' && <Button onClick={() => openForm(null)}><CalendarPlus size={16} /> Create event</Button>}</div>
      <div className="toolbar"><div className="search-box"><Search size={16} /><input placeholder="Filter by title, category, venue..." value={query} onChange={(e) => setQuery(e.target.value)} /></div></div>
      <section className="panel">
        <DataTable rows={visibleEvents} columns={[
          { key: 'title', label: 'Title', render: (row) => <Link to={`/app/events/${row.id}`}>{row.title}</Link> },
          { key: 'categoryId', label: 'Category', render: (row) => relations.categoryById[row.categoryId]?.name },
          { key: 'venueId', label: 'Venue', render: (row) => relations.venueById[row.venueId]?.name },
          { key: 'date', label: 'Schedule', render: (row) => `${shortDate(row.startDate)} - ${shortDate(row.endDate)} ${row.time}` },
          { key: 'organizerId', label: 'Organizer', render: (row) => relations.userById[row.organizerId]?.name },
          { key: 'seatTypes', label: 'Seats', render: (row) => row.seatTypes?.map((seat) => `${seat.name}: ${seat.price === 0 ? 'Free' : currency(seat.price)}`).join(', ') },
          { key: 'status', label: 'Status', render: (row) => <Badge>{row.status}</Badge> },
          { key: 'actions', label: 'Actions', render: (row) => <div className="table-actions">{canBookEvent(currentUser) && row.status === 'Ongoing' && <button onClick={() => quickBook(row)}>Book</button>}{canManageEvent(currentUser, row) && <button onClick={() => openForm(row)}>Edit</button>}{canManageEvent(currentUser, row) && <button className="danger-link" onClick={() => setConfirm(row)}>Delete</button>}</div> }
        ]} />
      </section>
      {editing !== undefined && <EventModal title={editing ? 'Edit event' : 'Create event'} form={form} setForm={setForm} error={formError} onClose={() => setEditing(undefined)} onSave={save} categories={categories} venues={venues} managers={managers} role={currentUser.role} />}
      {confirm && <ConfirmDialog message={`Delete ${confirm.title}? Related bookings will be removed from the mock state.`} onCancel={() => setConfirm(null)} onConfirm={() => { deleteEvent(confirm.id); setConfirm(null); }} confirmLabel="Delete event" />}
    </div>
  );
}

function EventModal({ title, form, setForm, error, onSave, onClose, categories, venues, managers, role }) {
  return (
    <Modal title={title} onClose={onClose} wide>
      <form className="form-grid two" onSubmit={onSave}>
        {error && <div className="form-error field-full">{error}</div>}
        <label className="field"><span>Title</span><input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
        <label className="field"><span>Category</span><select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>{categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
        <label className="field"><span>Venue</span><select value={form.venueId} onChange={(e) => setForm({ ...form, venueId: e.target.value })}>{venues.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
        <label className="field"><span>Start date</span><input required type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /></label>
        <label className="field"><span>End date</span><input required type="date" min={role === 'manager' ? new Date(Date.now() + 86400000).toISOString().slice(0, 10) : form.startDate || undefined} value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} /></label>
        <label className="field"><span>Time</span><input required type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} /></label>
        <label className="field"><span>Capacity</span><input type="number" min="1" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} /></label>
        <label className="field"><span>Status</span><select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option>Upcoming</option><option>Ongoing</option><option>Ended</option></select></label>
        {role === 'admin' && <label className="field"><span>Organizer</span><select value={form.organizerId} onChange={(e) => setForm({ ...form, organizerId: e.target.value })}>{managers.map((manager) => <option key={manager.id} value={manager.id}>{manager.name}</option>)}</select></label>}
        <div className="field field-full">
          <span>Seat types and prices</span>
          <div className="seat-type-builder">
            {(form.seatTypes || []).map((seat, index) => (
              <div className="seat-type-row" key={`${seat.name}-${index}`}>
                <input required placeholder="Seat type" value={seat.name} onChange={(e) => {
                  const next = [...form.seatTypes];
                  next[index] = { ...next[index], name: e.target.value };
                  setForm({ ...form, seatTypes: next });
                }} />
                <input required type="number" min="0" placeholder="Price" value={seat.price} onChange={(e) => {
                  const next = [...form.seatTypes];
                  next[index] = { ...next[index], price: e.target.value };
                  setForm({ ...form, seatTypes: next });
                }} />
                <button type="button" className="danger-link" onClick={() => setForm({ ...form, seatTypes: form.seatTypes.filter((_, i) => i !== index) })}>Remove</button>
              </div>
            ))}
            <button type="button" className="btn btn-secondary" onClick={() => setForm({ ...form, seatTypes: [...(form.seatTypes || []), { name: '', price: 0 }] })}>Add seat type</button>
          </div>
        </div>
        <label className="field field-full"><span>Description</span><textarea required rows="4" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
        <div className="modal-actions"><Button variant="ghost" type="button" onClick={onClose}>Cancel</Button><Button type="submit">Save event</Button></div>
      </form>
    </Modal>
  );
}
