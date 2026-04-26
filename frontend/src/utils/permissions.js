export const roleHome = {
  admin: '/app/admin',
  manager: '/app/manager',
  client: '/app/client'
};

export const canManageEvent = (user, event) => user?.role === 'admin' || (user?.role === 'manager' && event?.organizerId === user.id);
export const canBookEvent = (user) => user?.role === 'client';
export const canManageUsers = (user) => user?.role === 'admin';
export const canViewReports = (user) => ['admin', 'manager'].includes(user?.role);

export const navItems = [
  { label: 'Dashboard', path: '/app/admin', roles: ['admin'], icon: 'LayoutDashboard' },
  { label: 'Dashboard', path: '/app/manager', roles: ['manager'], icon: 'LayoutDashboard' },
  { label: 'Dashboard', path: '/app/client', roles: ['client'], icon: 'LayoutDashboard' },
  { label: 'Users', path: '/app/users', roles: ['admin'], icon: 'Users' },
  { label: 'Events', path: '/app/events', roles: ['admin', 'manager'], icon: 'CalendarDays' },
  { label: 'Bookings', path: '/app/bookings', roles: ['admin', 'manager', 'client'], icon: 'Ticket' },
  { label: 'Feedback', path: '/app/feedback', roles: ['admin', 'manager', 'client'], icon: 'MessageSquare' },
  { label: 'Venues', path: '/app/venues', roles: ['admin', 'manager'], icon: 'MapPin' },
  { label: 'Categories', path: '/app/categories', roles: ['admin', 'manager'], icon: 'Tags' },
  { label: 'Reports', path: '/app/reports', roles: ['admin', 'manager'], icon: 'BarChart3' }
];
