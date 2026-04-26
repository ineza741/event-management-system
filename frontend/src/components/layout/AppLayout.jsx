import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import * as Icons from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { navItems } from '../../utils/permissions';

export default function AppLayout() {
  const { currentUser, logout } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate();
  const visibleItems = navItems.filter((item) => item.roles.includes(currentUser?.role));
  const displayRole = currentUser?.role === 'manager' ? 'Event Manager' : currentUser?.role;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link to="/" className="brand">
          <span>EMS</span>
          <strong>Campus Events</strong>
        </Link>
        <nav>
          {visibleItems.map((item) => {
            const Icon = Icons[item.icon];
            return (
              <NavLink key={item.path} to={item.path} className={({ isActive }) => (isActive ? 'active' : '')}>
                {Icon && <Icon size={18} />}
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div className="topbar-spacer" />
          <div className="topbar-actions">
            <button className="topbar-icon-button" aria-label="Notifications">
              <Icons.Bell size={24} />
              <span className="notification-dot" />
            </button>
            <div className="profile-menu-wrap">
              <button className="profile-trigger" onClick={() => setProfileOpen((open) => !open)} aria-expanded={profileOpen} aria-label="Open profile menu">
                <Icons.UserRound size={26} />
                <span>{currentUser?.name}</span>
              </button>
              {profileOpen && (
                <div className="profile-menu">
                  <div className="profile-card-head">
                    <div className="profile-avatar"><Icons.UserRound size={24} /></div>
                    <div>
                      <strong>{currentUser?.name}</strong>
                      <span>{currentUser?.email}</span>
                    </div>
                  </div>
                  <dl className="profile-details">
                    <div><dt>Role</dt><dd>{displayRole}</dd></div>
                    <div><dt>Status</dt><dd>{currentUser?.status || 'Active'}</dd></div>
                    <div><dt>Department</dt><dd>{currentUser?.department || 'Campus Office'}</dd></div>
                  </dl>
                  <button className="logout-menu-button" onClick={handleLogout}>
                    <Icons.LogOut size={17} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>
        <div className="page-container">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
