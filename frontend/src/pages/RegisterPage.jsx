import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';
import { roleHome } from '../utils/permissions';

export default function RegisterPage() {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    role: 'client',
    username: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { register } = useAuth();
  const { notify } = useAppData();
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (!form.firstName.trim() || !form.lastName.trim()) {
      setError('Enter your first and last name.');
      return;
    }
    if (!form.email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    if (!form.username.trim()) {
      setError('Choose a username.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      const user = await register(form);
      notify(`Account created successfully. Notification sent to: ${form.email}`);
      navigate(roleHome[user.role]);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="auth-screen">
      <section className="auth-media auth-media-register">
        <div className="auth-media-overlay" />
        <div className="auth-media-copy">
          <span className="auth-media-badge">Join the platform</span>
          <h2>Create your account to discover and manage campus experiences.</h2>
          <p>Register once and continue with your role-based dashboard.</p>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-panel-inner">
          <div className="auth-heading">
            <h1>Sign Up</h1>
            <p>Create your account to get started.</p>
          </div>

          <form onSubmit={submit} className="auth-form" noValidate>
            {error && <div className="form-error">{error}</div>}

            <div className="auth-grid-two">
              <label className="auth-field">
                <span>First Name</span>
                <input value={form.firstName} placeholder="First name" onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
              </label>
              <label className="auth-field">
                <span>Last Name</span>
                <input value={form.lastName} placeholder="Last name" onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
              </label>
            </div>

            <label className="auth-field">
              <span>Email Address</span>
              <input type="email" value={form.email} placeholder="name@company.com" onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </label>

            <label className="auth-field">
              <span>Phone Number</span>
              <input value={form.phone} placeholder="(optional)" onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </label>

            <label className="auth-field">
              <span>Role</span>
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="client">Client</option>
                <option value="manager">Event Manager</option>
                <option value="admin">Admin</option>
              </select>
            </label>

            <label className="auth-field">
              <span>Username</span>
              <input value={form.username} placeholder="Choose a username" onChange={(e) => setForm({ ...form, username: e.target.value })} />
            </label>

            <label className="auth-field auth-password-field">
              <span>Password</span>
              <input type={showPassword ? 'text' : 'password'} value={form.password} placeholder="Create password" onChange={(e) => setForm({ ...form, password: e.target.value })} />
              <button type="button" className="password-toggle" onClick={() => setShowPassword((open) => !open)} aria-label="Toggle password visibility">
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </label>

            <label className="auth-field auth-password-field">
              <span>Confirm Password</span>
              <input type={showConfirmPassword ? 'text' : 'password'} value={form.confirmPassword} placeholder="Confirm password" onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} />
              <button type="button" className="password-toggle" onClick={() => setShowConfirmPassword((open) => !open)} aria-label="Toggle confirm password visibility">
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </label>

            <button type="submit" className="auth-submit">Sign Up</button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign In</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
