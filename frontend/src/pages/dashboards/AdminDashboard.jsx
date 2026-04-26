import { BarChart3, CalendarDays, DollarSign, Ticket, Users } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import Badge from '../../components/ui/Badge';
import DataTable from '../../components/ui/DataTable';
import StatCard from '../../components/ui/StatCard';
import { useAppData } from '../../context/AppDataContext';
import { currency } from '../../utils/formatters';

export default function AdminDashboard() {
  const { users, events, bookings, relations } = useAppData();
  const revenue = bookings.filter((b) => b.status === 'Confirmed').reduce((sum, booking) => sum + booking.price, 0);
  const chartData = events.map((event) => ({ name: event.title.slice(0, 14), bookings: bookings.filter((booking) => booking.eventId === event.id).length }));

  return (
    <div className="page-stack">
      <div className="page-title"><p className="eyebrow">Admin Dashboard</p><h1>System control center</h1></div>
      <div className="stats-grid">
        <StatCard title="Total Users" value={users.length} detail="All registered demo users" icon={Users} tone="blue" />
        <StatCard title="Total Events" value={events.length} detail="Across all organizers" icon={CalendarDays} tone="green" />
        <StatCard title="Bookings" value={bookings.length} detail="Confirmed, pending, cancelled" icon={Ticket} tone="red" />
        <StatCard title="Revenue" value={currency(revenue)} detail="Confirmed booking income" icon={DollarSign} tone="gold" />
      </div>
      <section className="panel">
        <div className="panel-heading"><div><h2>Bookings by event</h2><p>Live frontend analytics from mock booking data.</p></div><BarChart3 /></div>
        <div className="chart-box">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="bookings" fill="#2364aa" radius={[6, 6, 0, 0]} /></BarChart>
          </ResponsiveContainer>
        </div>
      </section>
      <section className="split-grid">
        <div className="panel"><h2>Recent users</h2><DataTable columns={[{ key: 'name', label: 'Name' }, { key: 'role', label: 'Role', render: (row) => <Badge tone="info">{row.role}</Badge> }, { key: 'status', label: 'Status', render: (row) => <Badge>{row.status}</Badge> }]} rows={users.slice(0, 5)} /></div>
        <div className="panel"><h2>Recent bookings</h2><DataTable columns={[{ key: 'event', label: 'Event', render: (row) => relations.eventById[row.eventId]?.title }, { key: 'fullName', label: 'Client' }, { key: 'status', label: 'Status', render: (row) => <Badge>{row.status}</Badge> }]} rows={bookings.slice(0, 5)} /></div>
      </section>
    </div>
  );
}
