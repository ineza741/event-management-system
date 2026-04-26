import { useMemo, useState } from 'react';
import { Download, FileSpreadsheet } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import DataTable from '../components/ui/DataTable';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { createExcelBlob, createPdfBlob, saveExcelFile, savePdfFile, triggerDownload } from '../lib/reportExports';
import { currency, shortDate } from '../utils/formatters';

export default function ReportsPage() {
  const { currentUser } = useAuth();
  const { events, bookings, users, categories, relations, notify } = useAppData();
  const [filters, setFilters] = useState({ status: 'All', category: 'All', from: '', to: '' });
  const scopedEvents = currentUser.role === 'manager' ? events.filter((event) => event.organizerId === currentUser.id) : events;
  const scopedIds = scopedEvents.map((event) => event.id);

  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {
      const event = relations.eventById[booking.eventId];
      const inScope = scopedIds.includes(booking.eventId);
      const statusOk = filters.status === 'All' || booking.status === filters.status;
      const categoryOk = filters.category === 'All' || event?.categoryId === filters.category;
      const fromOk = !filters.from || booking.bookedAt >= filters.from;
      const toOk = !filters.to || booking.bookedAt <= filters.to;
      return inScope && statusOk && categoryOk && fromOk && toOk;
    });
  }, [bookings, scopedIds, filters, relations]);

  const eventsByCategory = categories.map((category) => ({ name: category.name, value: scopedEvents.filter((event) => event.categoryId === category.id).length, color: category.color }));
  const revenueByEvent = scopedEvents.map((event) => ({ name: event.title.slice(0, 16), revenue: filteredBookings.filter((booking) => booking.eventId === event.id && booking.status === 'Confirmed').reduce((sum, booking) => sum + booking.price, 0) }));
  const bookingStatus = ['Confirmed', 'Pending', 'Cancelled'].map((status) => ({ status, count: filteredBookings.filter((booking) => booking.status === status).length }));
  const eventStatus = ['Upcoming', 'Ongoing', 'Ended'].map((status) => ({ status, count: scopedEvents.filter((event) => event.status === status).length }));
  const userGrowth = users.reduce((acc, user) => {
    const month = user.joined.slice(0, 7);
    acc[month] = (acc[month] || 0) + 1;
    return acc;
  }, {});
  const userGrowthData = Object.entries(userGrowth).map(([month, count]) => ({ month, count }));
  const reportRows = filteredBookings.map((row) => ({
    Event: relations.eventById[row.eventId]?.title || '',
    Category: relations.categoryById[relations.eventById[row.eventId]?.categoryId]?.name || '',
    Client: row.fullName,
    Revenue: row.status === 'Confirmed' ? Number(row.price || 0) : 0,
    Date: shortDate(row.bookedAt),
    Status: row.status
  }));

  const exportExcel = () => {
    try {
      saveExcelFile({ reportRows, revenueByEvent, eventsByCategory }, 'event-management-report.xlsx');
    } catch {
      const blob = createExcelBlob({ reportRows, revenueByEvent, eventsByCategory });
      triggerDownload(blob, 'event-management-report.xlsx');
    }
    notify('Excel report downloaded.');
  };

  const exportPdf = () => {
    try {
      savePdfFile({ reportRows }, 'event-management-report.pdf');
    } catch {
      const blob = createPdfBlob({ reportRows });
      triggerDownload(blob, 'event-management-report.pdf');
    }
    notify('PDF report downloaded.');
  };

  return (
    <div className="page-stack">
      <div className="page-title row-title"><div><p className="eyebrow">Reports Module</p><h1>Analytics and exports</h1></div><div className="topbar-actions"><Button variant="secondary" onClick={exportExcel}><FileSpreadsheet size={16} /> Export Excel</Button><Button variant="secondary" onClick={exportPdf}><Download size={16} /> Export PDF</Button></div></div>
      <section className="panel report-filters">
        <label className="field"><span>Status</span><select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}><option>All</option><option>Confirmed</option><option>Pending</option><option>Cancelled</option></select></label>
        <label className="field"><span>Category</span><select value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}><option value="All">All</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
        <label className="field"><span>From</span><input type="date" value={filters.from} onChange={(e) => setFilters({ ...filters, from: e.target.value })} /></label>
        <label className="field"><span>To</span><input type="date" value={filters.to} onChange={(e) => setFilters({ ...filters, to: e.target.value })} /></label>
      </section>
      <section className="report-grid">
        <div className="panel"><h2>Revenue by event</h2><div className="chart-box"><ResponsiveContainer width="100%" height={260}><BarChart data={revenueByEvent}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis /><Tooltip formatter={(v) => currency(v)} /><Bar dataKey="revenue" fill="#1f7a5c" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div></div>
        <div className="panel"><h2>Events by category</h2><div className="chart-box"><ResponsiveContainer width="100%" height={260}><PieChart><Pie data={eventsByCategory} dataKey="value" nameKey="name" outerRadius={92} label>{eventsByCategory.map((entry) => <Cell key={entry.name} fill={entry.color} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div></div>
        <div className="panel"><h2>Bookings by status</h2><div className="chart-box"><ResponsiveContainer width="100%" height={250}><BarChart data={bookingStatus}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="status" /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="count" fill="#b23a48" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div></div>
        <div className="panel"><h2>Events by status</h2><div className="chart-box"><ResponsiveContainer width="100%" height={250}><BarChart data={eventStatus}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="status" /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="count" fill="#2364aa" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div></div>
        <div className="panel"><h2>User growth</h2><div className="chart-box"><ResponsiveContainer width="100%" height={250}><LineChart data={userGrowthData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="month" /><YAxis allowDecimals={false} /><Tooltip /><Line type="monotone" dataKey="count" stroke="#2364aa" strokeWidth={3} /></LineChart></ResponsiveContainer></div></div>
      </section>
      <section className="panel">
        <h2>Booking summary table</h2>
        <DataTable rows={filteredBookings} columns={[
          { key: 'eventId', label: 'Event', render: (row) => relations.eventById[row.eventId]?.title },
          { key: 'category', label: 'Category', render: (row) => relations.categoryById[relations.eventById[row.eventId]?.categoryId]?.name },
          { key: 'client', label: 'Client', render: (row) => row.fullName },
          { key: 'price', label: 'Revenue', render: (row) => currency(row.status === 'Confirmed' ? row.price : 0) },
          { key: 'bookedAt', label: 'Date', render: (row) => shortDate(row.bookedAt) },
          { key: 'status', label: 'Status', render: (row) => <Badge>{row.status}</Badge> }
        ]} />
      </section>
    </div>
  );
}
