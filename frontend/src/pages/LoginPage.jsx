import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { roleHome } from '../utils/permissions';

export default function LoginPage() {
  const [form, setForm] = useState({ email: 'admin@campus.edu', password: 'password123', remember: true });
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      const user = await login(form);
      navigate(roleHome[user.role]);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="auth-screen">
      <section className="auth-media auth-media-login">
        <div className="auth-media-overlay" />
        <div className="auth-media-copy">
          <span className="auth-media-badge">Campus Events</span>
          <h2>Bring venues, attendees, bookings, and event operations into one planner.</h2>
          <p>Sign in to manage schedules, ticketing, client activity, and performance insights.</p>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-panel-inner">
          <div className="auth-heading">
            <h1>Sign In</h1>
            <p>Welcome back to your event planning workspace.</p>
          </div>

          <form onSubmit={submit} className="auth-form" noValidate>
            {error && <div className="form-error">{error}</div>}

            <label className="auth-field">
              <span>Email Address</span>
              <input
                required
                type="email"
                placeholder="name@company.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </label>

            <div className="auth-field-label-row">
              <span>Password</span>
              <button type="button" className="auth-text-link">Forgot?</button>
            </div>
            <label className="auth-field auth-password-field">
              <input
                required
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
              <button type="button" className="password-toggle" onClick={() => setShowPassword((open) => !open)} aria-label="Toggle password visibility">
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </label>

            <label className="remember-row">
              <input
                type="checkbox"
                checked={form.remember}
                onChange={(e) => setForm({ ...form, remember: e.target.checked })}
              />
              <span>Remember me</span>
            </label>

            <button type="submit" className="auth-submit">Sign In</button>
          </form>

          <p className="auth-switch">
            Don&apos;t have an account? <Link to="/register">Sign Up</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
