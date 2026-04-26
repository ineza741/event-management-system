import { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import DataTable from '../components/ui/DataTable';
import Modal from '../components/ui/Modal';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { currency, shortDate } from '../utils/formatters';

const ticketsBookedForEvent = (bookings, eventId) =>
  bookings
    .filter((booking) => booking.eventId === eventId && booking.status !== 'Cancelled')
    .reduce((sum, booking) => sum + Number(booking.quantity || 1), 0);

export default function BookingsPage() {
  const { currentUser } = useAuth();
  const { events, bookings, relations, createBooking, updateBooking, cancelBooking, deleteBooking, notify } = useAppData();
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(undefined);
  const [confirm, setConfirm] = useState(null);
  const [formError, setFormError] = useState('');
  const accessibleEvents = currentUser.role === 'manager' ? events.filter((event) => event.organizerId === currentUser.id) : currentUser.role === 'client' ? events.filter((event) => event.status === 'Ongoing') : events;
  const eventIds = accessibleEvents.map((event) => event.id);
  const scoped = currentUser.role === 'client' ? bookings.filter((booking) => booking.userId === currentUser.id) : currentUser.role === 'manager' ? bookings.filter((booking) => eventIds.includes(booking.eventId)) : bookings;
  const rows = useMemo(() => scoped.filter((booking) => `${relations.eventById[booking.eventId]?.title} ${booking.fullName} ${booking.status}`.toLowerCase().includes(query.toLowerCase())), [scoped, query, relations]);
  const [form, setForm] = useState({ eventId: accessibleEvents[0]?.id, seatType: accessibleEvents[0]?.seatTypes?.[0]?.name || 'Standard', quantity: 1, fullName: currentUser.name, email: currentUser.email, price: accessibleEvents[0]?.seatTypes?.[0]?.price || 0, status: 'Confirmed' });

  const openForm = (booking) => {
    setEditing(booking || null);
    setFormError('');
    const firstSeat = accessibleEvents[0]?.seatTypes?.[0] || { name: 'Standard', price: 0 };
    const selected = booking || { eventId: accessibleEvents[0]?.id, seatType: firstSeat.name, quantity: 1, fullName: currentUser.name, email: currentUser.email, price: firstSeat.price, status: 'Confirmed' };
    setForm({ ...selected });
  };
  const save = async (event) => {
    event.preventDefault();
    const selectedEvent = accessibleEvents.find((item) => item.id === form.eventId);
    const requestedQuantity = Number(form.quantity || 1);
    const currentQuantity = editing && editing.status !== 'Cancelled' ? Number(editing.quantity || 1) : 0;
    const remaining = Math.max(0, Number(selectedEvent?.capacity || 0) - ticketsBookedForEvent(bookings, form.eventId) + currentQuantity);

    if (!requestedQuantity || requestedQuantity < 1) {
      setFormError('Select at least 1 ticket.');
      return;
    }
    if (requestedQuantity > remaining) {
      setFormError(`Only ${remaining} ticket${remaining === 1 ? '' : 's'} available for this event.`);
      return;
    }

    const payload = {
      ...form,
      userId: form.userId || currentUser.id,
      quantity: requestedQuantity,
      price: Number(form.price || 0) * requestedQuantity
    };

    try {
      if (editing) {
        await updateBooking(editing.id, payload);
      } else {
        await createBooking(payload);
      }
      setEditing(undefined);
    } catch (error) {
      setFormError(error.message);
      notify(error.message || 'Booking could not be saved.', 'error');
    }
  };

  return (
    <div className="page-stack">
      <div className="page-title row-title"><div><p className="eyebrow">Bookings Module</p><h1>{currentUser.role === 'client' ? 'My bookings' : 'Booking overview'}</h1></div>{currentUser.role === 'client' && accessibleEvents.length > 0 && <Button onClick={() => openForm(null)}><Plus size={16} /> New booking</Button>}</div>
      <div className="toolbar"><div className="search-box"><Search size={16} /><input placeholder="Search booking history..." value={query} onChange={(e) => setQuery(e.target.value)} /></div></div>
      <section className="panel">
        <DataTable rows={rows} columns={[
          { key: 'eventId', label: 'Event', render: (row) => relations.eventById[row.eventId]?.title },
          { key: 'seatType', label: 'Seat type' },
          { key: 'quantity', label: 'Tickets', render: (row) => row.quantity || 1 },
          { key: 'fullName', label: 'Client' },
          { key: 'email', label: 'Email' },
          { key: 'bookingCode', label: 'Code', render: (row) => row.bookingCode || '-' },
          { key: 'price', label: 'Price', render: (row) => currency(row.price) },
          { key: 'bookedAt', label: 'Booked', render: (row) => shortDate(row.bookedAt) },
          { key: 'status', label: 'Status', render: (row) => <Badge>{row.status}</Badge> },
          { key: 'actions', label: 'Actions', render: (row) => <div className="table-actions">{currentUser.role === 'admin' && <button onClick={() => openForm(row)}>Edit</button>}{row.status !== 'Cancelled' && currentUser.role === 'client' && <button className="danger-link" onClick={() => setConfirm({ type: 'cancel', row })}>Cancel</button>}{currentUser.role === 'admin' && <button className="danger-link" onClick={() => setConfirm({ type: 'delete', row })}>Delete</button>}{currentUser.role === 'manager' && <span className="muted">View only</span>}</div> }
        ]} />
      </section>
      {editing !== undefined && <BookingModal form={form} setForm={setForm} events={accessibleEvents} bookings={bookings} editing={editing} error={formError} onSave={save} onClose={() => setEditing(undefined)} />}
      {confirm && <ConfirmDialog message={confirm.type === 'cancel' ? `Cancel booking for ${relations.eventById[confirm.row.eventId]?.title}?` : 'Delete this booking record?'} onCancel={() => setConfirm(null)} onConfirm={() => { confirm.type === 'cancel' ? cancelBooking(confirm.row.id) : deleteBooking(confirm.row.id); setConfirm(null); }} confirmLabel={confirm.type === 'cancel' ? 'Cancel booking' : 'Delete booking'} />}
    </div>
  );
}

function BookingModal({ form, setForm, events, bookings, editing, error, onSave, onClose }) {
  const event = events.find((item) => item.id === form.eventId);
  const seatTypes = event?.seatTypes || [{ name: form.seatType || 'Standard', price: form.price || 0 }];
  const currentQuantity = editing && editing.status !== 'Cancelled' && editing.eventId === form.eventId ? Number(editing.quantity || 1) : 0;
  const availableTickets = Math.max(0, Number(event?.capacity || 0) - ticketsBookedForEvent(bookings, form.eventId) + currentQuantity);
  return (
    <Modal title="Booking form" onClose={onClose}>
      <form className="form-grid" onSubmit={onSave}>
        {error && <div className="form-error">{error}</div>}
        <label className="field"><span>Event</span><select value={form.eventId} onChange={(e) => { const selected = events.find((item) => item.id === e.target.value); const firstSeat = selected?.seatTypes?.[0] || { name: 'Standard', price: 0 }; setForm({ ...form, eventId: e.target.value, seatType: firstSeat.name, quantity: 1, price: firstSeat.price }); }}>{events.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>
        <label className="field"><span>Seat type</span><select value={form.seatType} onChange={(e) => { const selectedSeat = seatTypes.find((seat) => seat.name === e.target.value); setForm({ ...form, seatType: e.target.value, price: selectedSeat?.price || 0 }); }}>{seatTypes.map((seat) => <option key={seat.name} value={seat.name}>{seat.name}</option>)}</select></label>
        <label className="field"><span>Tickets available</span><input readOnly value={availableTickets} /></label>
        <label className="field"><span>Number of tickets</span><input required type="number" min="1" max={Math.max(1, availableTickets)} value={form.quantity || 1} onChange={(e) => setForm({ ...form, quantity: e.target.value })} /></label>
        <label className="field"><span>Total price</span><input readOnly type="text" value={currency((Number(form.price || 0)) * Number(form.quantity || 1))} /></label>
        <label className="field"><span>Full name</span><input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></label>
        <label className="field"><span>Email</span><input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <div className="modal-actions"><Button variant="ghost" type="button" onClick={onClose}>Cancel</Button><Button type="submit">Save booking</Button></div>
      </form>
    </Modal>
  );
}
