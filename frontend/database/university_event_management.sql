CREATE DATABASE IF NOT EXISTS university_event_management;
USE university_event_management;

CREATE TABLE roles (
  role_id VARCHAR(20) PRIMARY KEY,
  role_name VARCHAR(50) NOT NULL UNIQUE,
  description VARCHAR(255) NOT NULL
);

CREATE TABLE users (
  user_id VARCHAR(20) PRIMARY KEY,
  role_id VARCHAR(20) NOT NULL,
  first_name VARCHAR(60) NOT NULL,
  last_name VARCHAR(60) NOT NULL,
  username VARCHAR(60) NOT NULL UNIQUE,
  email VARCHAR(120) NOT NULL UNIQUE,
  phone VARCHAR(30),
  password_hash VARCHAR(255) NOT NULL,
  status VARCHAR(20) NOT NULL,
  department VARCHAR(100),
  joined_date DATE NOT NULL,
  FOREIGN KEY (role_id) REFERENCES roles(role_id)
);

CREATE TABLE categories (
  category_id VARCHAR(20) PRIMARY KEY,
  category_name VARCHAR(80) NOT NULL UNIQUE,
  description VARCHAR(255),
  color_code VARCHAR(20)
);

CREATE TABLE venues (
  venue_id VARCHAR(20) PRIMARY KEY,
  venue_name VARCHAR(120) NOT NULL,
  address_line VARCHAR(180) NOT NULL,
  city VARCHAR(80) NOT NULL,
  capacity INT NOT NULL,
  venue_type VARCHAR(80) NOT NULL
);

CREATE TABLE events (
  event_id VARCHAR(20) PRIMARY KEY,
  category_id VARCHAR(20) NOT NULL,
  venue_id VARCHAR(20) NOT NULL,
  organizer_id VARCHAR(20) NOT NULL,
  title VARCHAR(160) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  start_time TIME NOT NULL,
  description TEXT NOT NULL,
  capacity INT NOT NULL,
  event_status VARCHAR(20) NOT NULL,
  FOREIGN KEY (category_id) REFERENCES categories(category_id),
  FOREIGN KEY (venue_id) REFERENCES venues(venue_id),
  FOREIGN KEY (organizer_id) REFERENCES users(user_id)
);

CREATE TABLE event_seat_types (
  seat_type_id INT AUTO_INCREMENT PRIMARY KEY,
  event_id VARCHAR(20) NOT NULL,
  seat_name VARCHAR(80) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (event_id) REFERENCES events(event_id)
);

CREATE TABLE bookings (
  booking_id VARCHAR(20) PRIMARY KEY,
  event_id VARCHAR(20) NOT NULL,
  user_id VARCHAR(20) NOT NULL,
  seat_type VARCHAR(80) NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(120) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  booking_status VARCHAR(20) NOT NULL,
  booked_at DATE NOT NULL,
  FOREIGN KEY (event_id) REFERENCES events(event_id),
  FOREIGN KEY (user_id) REFERENCES users(user_id)
);

CREATE TABLE feedback (
  feedback_id VARCHAR(20) PRIMARY KEY,
  event_id VARCHAR(20) NOT NULL,
  user_id VARCHAR(20) NOT NULL,
  rating INT NOT NULL,
  message TEXT NOT NULL,
  submitted_at DATE NOT NULL,
  FOREIGN KEY (event_id) REFERENCES events(event_id),
  FOREIGN KEY (user_id) REFERENCES users(user_id)
);

INSERT INTO roles (role_id, role_name, description) VALUES
('admin', 'Admin', 'Full control of users, events, bookings, reports, and settings.'),
('manager', 'Event Manager', 'Manages assigned events, bookings, feedback, and reports.'),
('client', 'Client', 'Browses events, books tickets, cancels bookings, and gives feedback.');

INSERT INTO users (user_id, role_id, first_name, last_name, username, email, phone, password_hash, status, department, joined_date) VALUES
('u1', 'admin', 'Amina', 'Jacobs', 'amina.admin', 'admin@campus.edu', '+27110000001', 'password123', 'Active', 'Administration', '2025-01-12'),
('u2', 'manager', 'Thabo', 'Mokoena', 'thabo.events', 'manager@campus.edu', '+27110000002', 'password123', 'Active', 'Student Affairs', '2025-02-04'),
('u3', 'manager', 'Priya', 'Naidoo', 'priya.arts', 'arts.manager@campus.edu', '+27110000003', 'password123', 'Active', 'Arts Council', '2025-03-18'),
('u4', 'client', 'Lerato', 'Dlamini', 'lerato.client', 'client@campus.edu', '+27110000004', 'password123', 'Active', 'Computer Science', '2025-04-01'),
('u5', 'client', 'Maya', 'Peterson', 'maya.biz', 'maya@student.edu', '+27110000005', 'password123', 'Pending', 'Business School', '2025-05-09'),
('u6', 'client', 'Sipho', 'Khumalo', 'sipho.eng', 'sipho@student.edu', '+27110000006', 'password123', 'Active', 'Engineering', '2025-06-21');

INSERT INTO categories (category_id, category_name, description, color_code) VALUES
('c1', 'Academic', 'Lectures, research showcases, seminars, and workshops.', '#2364aa'),
('c2', 'Cultural', 'Concerts, exhibitions, festivals, and heritage events.', '#b23a48'),
('c3', 'Sports', 'Campus leagues, tournaments, wellness days, and competitions.', '#1f7a5c'),
('c4', 'Career', 'Recruitment drives, networking, expos, and employer talks.', '#7c3aed'),
('c5', 'Community', 'Outreach, volunteering, leadership, and residence events.', '#b7791f');

INSERT INTO venues (venue_id, venue_name, address_line, city, capacity, venue_type) VALUES
('v1', 'Mandela Auditorium', '12 Central Campus Road', 'Johannesburg', 850, 'Auditorium'),
('v2', 'Innovation Hub', '4 Tech Avenue', 'Johannesburg', 220, 'Conference Centre'),
('v3', 'Soweto Sports Arena', '88 Arena Drive', 'Soweto', 1400, 'Sports Venue'),
('v4', 'Library Atrium', '1 Knowledge Walk', 'Johannesburg', 300, 'Exhibition Space'),
('v5', 'Riverside Lawn', 'West Campus Garden', 'Auckland Park', 600, 'Outdoor');

INSERT INTO events (event_id, category_id, venue_id, organizer_id, title, start_date, end_date, start_time, description, capacity, event_status) VALUES
('e1', 'c1', 'v1', 'u2', 'AI Research Symposium', '2026-05-08', '2026-05-08', '09:00:00', 'A full-day showcase of student and faculty AI research with panel discussions.', 500, 'Ongoing'),
('e2', 'c2', 'v5', 'u3', 'Campus Jazz Evening', '2026-05-17', '2026-05-17', '18:30:00', 'Live performances from the university jazz ensemble and invited alumni artists.', 450, 'Ongoing'),
('e3', 'c3', 'v3', 'u2', 'Interfaculty Football Final', '2026-06-02', '2026-06-02', '15:00:00', 'Final match of the interfaculty football tournament with awards ceremony.', 1200, 'Upcoming'),
('e4', 'c4', 'v2', 'u2', 'Graduate Career Expo', '2026-06-11', '2026-06-12', '10:00:00', 'Meet recruiters, attend CV clinics, and join mock interview sessions.', 220, 'Upcoming'),
('e5', 'c5', 'v4', 'u3', 'Student Leadership Breakfast', '2026-04-28', '2026-04-28', '08:00:00', 'Networking breakfast for society leaders and residence representatives.', 180, 'Ended'),
('e6', 'c2', 'v4', 'u3', 'Digital Art Pop-Up', '2026-07-05', '2026-07-06', '14:00:00', 'Interactive exhibition featuring digital installations and student media projects.', 260, 'Upcoming');

INSERT INTO event_seat_types (event_id, seat_name, price) VALUES
('e1', 'Standard', 120.00),
('e1', 'VIP', 220.00),
('e2', 'Student', 55.00),
('e2', 'Standard', 80.00),
('e2', 'VIP', 140.00),
('e3', 'Student', 35.00),
('e3', 'Standard', 45.00),
('e4', 'General Access', 0.00),
('e5', 'Standard', 65.00),
('e6', 'Student', 25.00),
('e6', 'Standard', 35.00);

INSERT INTO bookings (booking_id, event_id, user_id, seat_type, full_name, email, price, booking_status, booked_at) VALUES
('b1', 'e1', 'u4', 'Standard', 'Lerato Dlamini', 'client@campus.edu', 120.00, 'Confirmed', '2026-04-10'),
('b2', 'e2', 'u4', 'VIP', 'Lerato Dlamini', 'client@campus.edu', 140.00, 'Confirmed', '2026-04-12'),
('b3', 'e3', 'u5', 'Standard', 'Maya Peterson', 'maya@student.edu', 45.00, 'Pending', '2026-04-15'),
('b4', 'e1', 'u6', 'Standard', 'Sipho Khumalo', 'sipho@student.edu', 120.00, 'Confirmed', '2026-04-16'),
('b5', 'e5', 'u5', 'Standard', 'Maya Peterson', 'maya@student.edu', 65.00, 'Cancelled', '2026-04-17'),
('b6', 'e6', 'u6', 'Student', 'Sipho Khumalo', 'sipho@student.edu', 25.00, 'Confirmed', '2026-04-18');

INSERT INTO feedback (feedback_id, event_id, user_id, rating, message, submitted_at) VALUES
('f1', 'e5', 'u4', 5, 'Great coordination and the registration desk moved quickly.', '2026-04-18'),
('f2', 'e2', 'u5', 4, 'Loved the performers. More seating signs would help.', '2026-04-19'),
('f3', 'e1', 'u6', 5, 'The speaker lineup looks excellent. Looking forward to it.', '2026-04-20');
