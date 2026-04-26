import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck, ShieldCheck, Sparkles } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { priceLabel, shortDate } from '../utils/formatters';

export default function LandingPage() {
  const { events, relations } = useAppData();
  const featured = events.filter((event) => ['Ongoing', 'Upcoming'].includes(event.status)).slice(0, 3);

  return (
    <div className="landing">
      <header className="landing-nav">
        <Link className="brand dark" to="/"><span>EMS</span><strong>Campus Events</strong></Link>
        <nav>
          <a href="#about">About</a>
          <a href="#events">Featured</a>
          <Link to="/login">Login</Link>
          <Link className="nav-cta" to="/register">Register</Link>
        </nav>
      </header>

      <section className="hero-section">
        <div className="hero-copy">
          <p className="eyebrow">Event Planning Platform</p>
          <h1>Plan standout events, manage ticketing, and run every venue from one smart workspace.</h1>
          <p>Coordinate bookings, organizer workflows, client experiences, venue schedules, and real-time reporting with a professional event operations platform.</p>
          <div className="hero-actions">
            <Link className="btn btn-primary" to="/login">Start Planning <ArrowRight size={18} /></Link>
            <Link className="btn btn-secondary" to="/register">Create Account</Link>
          </div>
        </div>
        <div className="hero-panel">
          <div className="hero-image" />
          <div className="floating-card">
            <CalendarCheck size={20} />
            <span>24 bookings reviewed today</span>
          </div>
        </div>
      </section>

      <section className="section" id="about">
        <div className="section-heading">
          <p className="eyebrow">Built For Organizers</p>
          <h2>A full event planning and ticketing experience</h2>
        </div>
        <div className="feature-grid">
          <article><ShieldCheck /><h3>Operational control</h3><p>Manage admins, event teams, clients, permissions, and account activity from one secure dashboard.</p></article>
          <article><CalendarCheck /><h3>Connected planning</h3><p>Link events with venues, categories, schedules, seat pricing, bookings, and attendee feedback.</p></article>
          <article><Sparkles /><h3>Organizer-focused tools</h3><p>Track performance, export reports, manage bookings, and deliver polished event experiences at scale.</p></article>
        </div>
      </section>

      <section className="section" id="events">
        <div className="section-heading">
          <p className="eyebrow">Live Planner Preview</p>
          <h2>Featured events your team can launch and sell from one dashboard</h2>
        </div>
        <div className="event-card-grid">
          {featured.map((event) => (
            <article className="event-card" key={event.id}>
              <span>{relations.categoryById[event.categoryId]?.name}</span>
              <h3>{event.title}</h3>
              <p>{relations.venueById[event.venueId]?.name} - {shortDate(event.startDate)} at {event.time}</p>
              <strong>{priceLabel(event)}</strong>
            </article>
          ))}
        </div>
      </section>

      <footer className="footer">
        <strong>Campus Events Planner</strong>
        <span>Plan, promote, and manage unforgettable event experiences.</span>
      </footer>
    </div>
  );
}
