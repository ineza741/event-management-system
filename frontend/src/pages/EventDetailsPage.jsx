import { Link, useParams } from 'react-router-dom';
import { useState } from 'react';
import { CalendarDays, MapPin, Ticket, UserRound } from 'lucide-react';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { canBookEvent } from '../utils/permissions';
import { currency, priceLabel, shortDate } from '../utils/formatters';

export default function EventDetailsPage() {
  const { eventId } = useParams();
  const { currentUser } = useAuth();
  const { events, bookings, relations, createBooking, notify } = useAppData();
  const event = events.find((item) => item.id === eventId);
  const [selectedSeat, setSelectedSeat] = useState(event?.seatTypes?.[0]?.name || 'Standard');
  const [quantity, setQuantity] = useState(1);
  if (!event) return <div className="panel"><h1>Event not found</h1><Link to="/app/events">Back to events</Link></div>;
  if (currentUser.role === 'manager' && event.organizerId !== currentUser.id) {
    return (
      <div className="panel">
        <p className="eyebrow">Access restricted</p>
        <h1>This event belongs to another manager.</h1>
        <p className="muted">Event managers can only view and manage events they created.</p>
        <Link className="btn btn-primary" to="/app/events">Back to my events</Link>
      </div>
    );
  }
  const booked = bookings
    .filter((booking) => booking.eventId === event.id && booking.status !== 'Cancelled')
    .reduce((sum, booking) => sum + Number(booking.quantity || 1), 0);
  const availableTickets = Math.max(0, Number(event.capacity || 0) - booked);
  const activeSeat = event.seatTypes?.find((seat) => seat.name === selectedSeat) || event.seatTypes?.[0] || { name: 'Standard', price: 0 };

  const handleBooking = async () => {
    const requestedQuantity = Number(quantity || 1);
    if (!requestedQuantity || requestedQuantity < 1) {
      notify('Select at least 1 ticket.', 'error');
      return;
    }
    if (requestedQuantity > availableTickets) {
      notify(`Only ${availableTickets} ticket${availableTickets === 1 ? '' : 's'} available for this event.`, 'error');
      return;
    }

    try {
      await createBooking({
        eventId: event.id,
        userId: currentUser.id,
        seatType: activeSeat.name,
        quantity: requestedQuantity,
        fullName: currentUser.name,
        email: currentUser.email,
        price: activeSeat.price * requestedQuantity
      });
      setQuantity(1);
    } catch (error) {
      notify(error.message || 'Booking could not be completed.', 'error');
    }
  };

  return (
    <div className="page-stack">
      <section className="detail-hero">
        <div>
          <p className="eyebrow">{relations.categoryById[event.categoryId]?.name}</p>
          <h1>{event.title}</h1>
          <p>{event.description}</p>
          <Badge>{event.status}</Badge>
        </div>
        <div className="detail-ticket">
          <strong>{priceLabel(event)}</strong>
          <span>{booked} of {event.capacity} seats booked</span>
          <span>{availableTickets} tickets still available</span>
          {event.seatTypes?.length > 0 && <label className="field"><span>Seat type</span><select value={selectedSeat} onChange={(e) => setSelectedSeat(e.target.value)}>{event.seatTypes.map((seat) => <option key={seat.name} value={seat.name}>{seat.name} - {seat.price === 0 ? 'Free' : currency(seat.price)}</option>)}</select></label>}
          {canBookEvent(currentUser) && event.status === 'Ongoing' && <label className="field"><span>Number of tickets</span><input type="number" min="1" max={Math.max(1, availableTickets)} value={quantity} onChange={(e) => setQuantity(e.target.value)} /></label>}
          {canBookEvent(currentUser) && event.status === 'Ongoing' && <span>Total: {currency(activeSeat.price * Number(quantity || 1))}</span>}
          {canBookEvent(currentUser) && event.status === 'Ongoing' && <Button onClick={handleBooking} disabled={availableTickets === 0}><Ticket size={16} /> {availableTickets === 0 ? 'Sold out' : 'Book this event'}</Button>}
          {canBookEvent(currentUser) && event.status !== 'Ongoing' && <span className="muted">Tickets open when this event is Ongoing.</span>}
        </div>
      </section>
      <section className="info-grid">
        <article><CalendarDays /><span>Start and end</span><strong>{shortDate(event.startDate)} - {shortDate(event.endDate)}</strong><small>{event.time}</small></article>
        <article><MapPin /><span>Venue</span><strong>{relations.venueById[event.venueId]?.name}</strong><small>{relations.venueById[event.venueId]?.address}</small></article>
        <article><UserRound /><span>Organizer</span><strong>{relations.userById[event.organizerId]?.name}</strong><small>{relations.userById[event.organizerId]?.email}</small></article>
      </section>
    </div>
  );
}
