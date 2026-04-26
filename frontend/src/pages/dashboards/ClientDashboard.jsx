import { CalendarDays, HeartHandshake, MapPin, Tags, Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';
import StatCard from '../../components/ui/StatCard';
import DataTable from '../../components/ui/DataTable';
import Badge from '../../components/ui/Badge';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { priceLabel, shortDate } from '../../utils/formatters';

export default function ClientDashboard() {
  const { currentUser } = useAuth();
  const { events, bookings, venues, categories, relations } = useAppData();
  const myBookings = bookings.filter((booking) => booking.userId === currentUser.id);
  const availableEvents = events.filter((event) => event.status === 'Ongoing');
  const upcomingEvents = events.filter((event) => event.status === 'Upcoming');

  return (
    <div className="page-stack">
      <div className="page-title"><p className="eyebrow">Client Dashboard</p><h1>Discover and manage your campus events</h1></div>
      <div className="stats-grid three">
        <StatCard title="Available Events" value={availableEvents.length} detail="Tickets open now" icon={CalendarDays} tone="blue" />
        <StatCard title="My Bookings" value={myBookings.length} detail="Personal booking history" icon={Ticket} tone="green" />
        <StatCard title="Venues" value={venues.length} detail="Across campus" icon={MapPin} tone="red" />
      </div>

      <section className="panel">
        <div className="panel-heading"><div><h2>Available events</h2><p>Only ongoing events can be booked by clients.</p></div><CalendarDays /></div>
        <div className="event-card-grid embedded-grid">
          {availableEvents.map((event) => (
            <article className="event-card" key={event.id}>
              <span>{relations.categoryById[event.categoryId]?.name}</span>
              <h3>{event.title}</h3>
              <p>{relations.venueById[event.venueId]?.name} - {shortDate(event.startDate)} to {shortDate(event.endDate)}</p>
              <div className="card-row"><strong>{priceLabel(event)}</strong><Link to={`/app/events/${event.id}`}>View details</Link></div>
            </article>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="panel-heading"><div><h2>Upcoming events</h2><p>Preview scheduled events before tickets open.</p></div><Ticket /></div>
        <div className="event-card-grid embedded-grid">
          {upcomingEvents.slice(0, 3).map((event) => (
            <article className="event-card" key={event.id}>
              <span>{relations.categoryById[event.categoryId]?.name}</span>
              <h3>{event.title}</h3>
              <p>{relations.venueById[event.venueId]?.name} - starts {shortDate(event.startDate)}</p>
              <div className="card-row"><strong>{priceLabel(event)}</strong><Link to={`/app/events/${event.id}`}>Details</Link></div>
            </article>
          ))}
        </div>
      </section>

      <section className="split-grid">
        <div className="panel">
          <div className="panel-heading"><div><h2>Venues</h2><p>Campus locations used in event planning.</p></div><MapPin /></div>
          <div className="mini-list">
            {venues.slice(0, 5).map((venue) => <div key={venue.id}><strong>{venue.name}</strong><span>{venue.city} - {venue.capacity} capacity</span></div>)}
          </div>
        </div>
        <div className="panel">
          <div className="panel-heading"><div><h2>Categories</h2><p>Types of events available on campus.</p></div><Tags /></div>
          <div className="category-list">
            {categories.map((category) => <span className="category-chip" style={{ '--chip': category.color }} key={category.id}>{category.name}</span>)}
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-heading"><div><h2>My bookings</h2><p>Clients can cancel bookings from the bookings page.</p></div><HeartHandshake /></div>
        <DataTable columns={[{ key: 'eventId', label: 'Event', render: (row) => relations.eventById[row.eventId]?.title }, { key: 'bookedAt', label: 'Booked', render: (row) => shortDate(row.bookedAt) }, { key: 'status', label: 'Status', render: (row) => <Badge>{row.status}</Badge> }]} rows={myBookings} />
      </section>
    </div>
  );
}
