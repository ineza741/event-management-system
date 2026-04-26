export const roles = [
  { id: 'admin', name: 'Admin', description: 'Full control of users, events, bookings, reports, and settings.' },
  { id: 'manager', name: 'Event Manager', description: 'Manages assigned events, bookings, feedback, and reports.' },
  { id: 'client', name: 'Client', description: 'Browses events, books tickets, cancels bookings, and gives feedback.' }
];

export const users = [
  { id: 'u1', firstName: 'Amina', lastName: 'Jacobs', username: 'amina.admin', phone: '+27110000001', name: 'Amina Jacobs', email: 'admin@campus.edu', role: 'admin', status: 'Active', joined: '2025-01-12', department: 'Administration' },
  { id: 'u2', firstName: 'Thabo', lastName: 'Mokoena', username: 'thabo.events', phone: '+27110000002', name: 'Thabo Mokoena', email: 'manager@campus.edu', role: 'manager', status: 'Active', joined: '2025-02-04', department: 'Student Affairs' },
  { id: 'u3', firstName: 'Priya', lastName: 'Naidoo', username: 'priya.arts', phone: '+27110000003', name: 'Priya Naidoo', email: 'arts.manager@campus.edu', role: 'manager', status: 'Active', joined: '2025-03-18', department: 'Arts Council' },
  { id: 'u4', firstName: 'Lerato', lastName: 'Dlamini', username: 'lerato.client', phone: '+27110000004', name: 'Lerato Dlamini', email: 'client@campus.edu', role: 'client', status: 'Active', joined: '2025-04-01', department: 'Computer Science' },
  { id: 'u5', firstName: 'Maya', lastName: 'Peterson', username: 'maya.biz', phone: '+27110000005', name: 'Maya Peterson', email: 'maya@student.edu', role: 'client', status: 'Pending', joined: '2025-05-09', department: 'Business School' },
  { id: 'u6', firstName: 'Sipho', lastName: 'Khumalo', username: 'sipho.eng', phone: '+27110000006', name: 'Sipho Khumalo', email: 'sipho@student.edu', role: 'client', status: 'Active', joined: '2025-06-21', department: 'Engineering' }
];

export const categories = [
  { id: 'c1', name: 'Academic', description: 'Lectures, research showcases, seminars, and workshops.', color: '#2364aa' },
  { id: 'c2', name: 'Cultural', description: 'Concerts, exhibitions, festivals, and heritage events.', color: '#b23a48' },
  { id: 'c3', name: 'Sports', description: 'Campus leagues, tournaments, wellness days, and competitions.', color: '#1f7a5c' },
  { id: 'c4', name: 'Career', description: 'Recruitment drives, networking, expos, and employer talks.', color: '#7c3aed' },
  { id: 'c5', name: 'Community', description: 'Outreach, volunteering, leadership, and residence events.', color: '#b7791f' }
];

export const venues = [
  { id: 'v1', name: 'Mandela Auditorium', address: '12 Central Campus Road', city: 'Johannesburg', capacity: 850, type: 'Auditorium' },
  { id: 'v2', name: 'Innovation Hub', address: '4 Tech Avenue', city: 'Johannesburg', capacity: 220, type: 'Conference Centre' },
  { id: 'v3', name: 'Soweto Sports Arena', address: '88 Arena Drive', city: 'Soweto', capacity: 1400, type: 'Sports Venue' },
  { id: 'v4', name: 'Library Atrium', address: '1 Knowledge Walk', city: 'Johannesburg', capacity: 300, type: 'Exhibition Space' },
  { id: 'v5', name: 'Riverside Lawn', address: 'West Campus Garden', city: 'Auckland Park', capacity: 600, type: 'Outdoor' }
];

export const events = [
  { id: 'e1', title: 'AI Research Symposium', categoryId: 'c1', venueId: 'v1', startDate: '2026-05-08', endDate: '2026-05-08', time: '09:00', description: 'A full-day showcase of student and faculty AI research with panel discussions.', capacity: 500, status: 'Ongoing', organizerId: 'u2', seatTypes: [{ name: 'Standard', price: 120 }, { name: 'VIP', price: 220 }] },
  { id: 'e2', title: 'Campus Jazz Evening', categoryId: 'c2', venueId: 'v5', startDate: '2026-05-17', endDate: '2026-05-17', time: '18:30', description: 'Live performances from the university jazz ensemble and invited alumni artists.', capacity: 450, status: 'Ongoing', organizerId: 'u3', seatTypes: [{ name: 'Student', price: 55 }, { name: 'Standard', price: 80 }, { name: 'VIP', price: 140 }] },
  { id: 'e3', title: 'Interfaculty Football Final', categoryId: 'c3', venueId: 'v3', startDate: '2026-06-02', endDate: '2026-06-02', time: '15:00', description: 'Final match of the interfaculty football tournament with awards ceremony.', capacity: 1200, status: 'Upcoming', organizerId: 'u2', seatTypes: [{ name: 'Student', price: 35 }, { name: 'Standard', price: 45 }] },
  { id: 'e4', title: 'Graduate Career Expo', categoryId: 'c4', venueId: 'v2', startDate: '2026-06-11', endDate: '2026-06-12', time: '10:00', description: 'Meet recruiters, attend CV clinics, and join mock interview sessions.', capacity: 220, status: 'Upcoming', organizerId: 'u2', seatTypes: [{ name: 'General Access', price: 0 }] },
  { id: 'e5', title: 'Student Leadership Breakfast', categoryId: 'c5', venueId: 'v4', startDate: '2026-04-28', endDate: '2026-04-28', time: '08:00', description: 'Networking breakfast for society leaders and residence representatives.', capacity: 180, status: 'Ended', organizerId: 'u3', seatTypes: [{ name: 'Standard', price: 65 }] },
  { id: 'e6', title: 'Digital Art Pop-Up', categoryId: 'c2', venueId: 'v4', startDate: '2026-07-05', endDate: '2026-07-06', time: '14:00', description: 'Interactive exhibition featuring digital installations and student media projects.', capacity: 260, status: 'Upcoming', organizerId: 'u3', seatTypes: [{ name: 'Student', price: 25 }, { name: 'Standard', price: 35 }] }
];

export const bookings = [
  { id: 'b1', bookingCode: 'BK-104251', eventId: 'e1', userId: 'u4', seatType: 'Standard', quantity: 1, fullName: 'Lerato Dlamini', email: 'client@campus.edu', price: 120, status: 'Confirmed', bookedAt: '2026-04-10' },
  { id: 'b2', bookingCode: 'BK-104252', eventId: 'e2', userId: 'u4', seatType: 'VIP', quantity: 1, fullName: 'Lerato Dlamini', email: 'client@campus.edu', price: 140, status: 'Confirmed', bookedAt: '2026-04-12' },
  { id: 'b3', bookingCode: 'BK-104253', eventId: 'e3', userId: 'u5', seatType: 'Standard', quantity: 2, fullName: 'Maya Peterson', email: 'maya@student.edu', price: 90, status: 'Pending', bookedAt: '2026-04-15' },
  { id: 'b4', bookingCode: 'BK-104254', eventId: 'e1', userId: 'u6', seatType: 'Standard', quantity: 1, fullName: 'Sipho Khumalo', email: 'sipho@student.edu', price: 120, status: 'Confirmed', bookedAt: '2026-04-16' },
  { id: 'b5', bookingCode: 'BK-104255', eventId: 'e5', userId: 'u5', seatType: 'Standard', quantity: 1, fullName: 'Maya Peterson', email: 'maya@student.edu', price: 65, status: 'Cancelled', bookedAt: '2026-04-17' },
  { id: 'b6', bookingCode: 'BK-104256', eventId: 'e6', userId: 'u6', seatType: 'Student', quantity: 3, fullName: 'Sipho Khumalo', email: 'sipho@student.edu', price: 75, status: 'Confirmed', bookedAt: '2026-04-18' }
];

export const feedback = [
  { id: 'f1', eventId: 'e5', userId: 'u4', rating: 5, message: 'Great coordination and the registration desk moved quickly.', submittedAt: '2026-04-18' },
  { id: 'f2', eventId: 'e2', userId: 'u5', rating: 4, message: 'Loved the performers. More seating signs would help.', submittedAt: '2026-04-19' },
  { id: 'f3', eventId: 'e1', userId: 'u6', rating: 5, message: 'The speaker lineup looks excellent. Looking forward to it.', submittedAt: '2026-04-20' }
];
