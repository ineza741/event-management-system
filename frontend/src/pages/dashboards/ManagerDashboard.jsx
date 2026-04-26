import { CalendarPlus, ClipboardList, DollarSign, Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';
import StatCard from '../../components/ui/StatCard';
import DataTable from '../../components/ui/DataTable';
import Badge from '../../components/ui/Badge';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { currency, shortDate } from '../../utils/formatters';

export default function ManagerDashboard() {
  const { currentUser } = useAuth();
  const { events, bookings, relations } = useAppData();
  const myEvents = events.filter((event) => event.organizerId === currentUser.id);
  const myEventIds = myEvents.map((event) => event.id);
  const myBookings = bookings.filter((booking) => myEventIds.includes(booking.eventId));
  const revenue = myBookings.filter((booking) => booking.status === 'Confirmed').reduce((sum, booking) => sum + booking.price, 0);

  return (
    <div className="page-stack">
      <div className="page-title"><p className="eyebrow">Event Manager Dashboard</p><h1>Your event operations</h1></div>
      <div className="stats-grid three">
        <StatCard title="My Events" value={myEvents.length} detail="Events assigned to you" icon={CalendarPlus} tone="green" />
        <StatCard title="Bookings" value={myBookings.length} detail="For your events only" icon={Ticket} tone="blue" />
        <StatCard title="Revenue" value={currency(revenue)} detail="Confirmed ticket sales" icon={DollarSign} tone="gold" />
      </div>
      <div className="quick-actions">
        <Link className="btn btn-primary" to="/app/events">Create event</Link>
        <Link className="btn btn-secondary" to="/app/bookings">View bookings</Link>
        <Link className="btn btn-secondary" to="/app/reports">Generate reports</Link>
      </div>
      <section className="panel">
        <div className="panel-heading"><div><h2>My events</h2><p>Managers can edit and delete only the events they organize.</p></div><ClipboardList /></div>
        <DataTable columns={[
          { key: 'title', label: 'Event' },
          { key: 'categoryId', label: 'Category', render: (row) => relations.categoryById[row.categoryId]?.name },
          { key: 'venueId', label: 'Venue', render: (row) => relations.venueById[row.venueId]?.name },
          { key: 'date', label: 'Schedule', render: (row) => `${shortDate(row.startDate)} - ${shortDate(row.endDate)}` },
          { key: 'status', label: 'Status', render: (row) => <Badge>{row.status}</Badge> }
        ]} rows={myEvents} />
      </section>
    </div>
  );
}
