import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { makeId } from '../utils/formatters';
import { apiFetch } from '../lib/api';
import { useAuth } from './AuthContext';

const AppDataContext = createContext(null);

export function AppDataProvider({ children }) {
  const { currentUser, logout } = useAuth();
  const [roles, setRoles] = useState([]);
  const [users, setUsers] = useState([]);
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [venues, setVenues] = useState([]);
  const [categories, setCategories] = useState([]);
  const [toasts, setToasts] = useState([]);

  const notify = (message, type = 'success') => {
    const id = makeId('toast-');
    setToasts((items) => [...items, { id, message, type }]);
    window.setTimeout(() => setToasts((items) => items.filter((toast) => toast.id !== id)), 3200);
  };

  const removeToast = (id) => setToasts((items) => items.filter((toast) => toast.id !== id));

  const loadBootstrap = useCallback(async () => {
    try {
      const payload = currentUser ? await apiFetch('/bootstrap') : await apiFetch('/bootstrap/public');
      setRoles(payload.roles || []);
      setUsers(payload.users || []);
      setCategories(payload.categories || []);
      setVenues(payload.venues || []);
      setEvents(payload.events || []);
      setBookings(payload.bookings || []);
      setFeedback(payload.feedback || []);
    } catch (error) {
      if (currentUser) {
        notify(error.message || 'Session expired. Please login again.', 'error');
        logout();
      }
    }
  }, [currentUser, logout]);

  useEffect(() => {
    loadBootstrap();
  }, [loadBootstrap]);

  const relations = useMemo(() => {
    const userById = Object.fromEntries(users.map((user) => [user.id, user]));
    const eventById = Object.fromEntries(events.map((event) => [event.id, event]));
    const venueById = Object.fromEntries(venues.map((venue) => [venue.id, venue]));
    const categoryById = Object.fromEntries(categories.map((category) => [category.id, category]));
    return { userById, eventById, venueById, categoryById };
  }, [users, events, venues, categories]);

  const splitName = (name) => {
    const parts = String(name || '').trim().split(/\s+/);
    return {
      firstName: parts[0] || '',
      lastName: parts.slice(1).join(' ') || 'User'
    };
  };

  const createUser = async (record) => {
    const { firstName, lastName } = splitName(record.name);
    const user = await apiFetch('/users', {
      method: 'POST',
      body: JSON.stringify({
        firstName,
        lastName,
        username: record.username || record.email.split('@')[0],
        email: record.email,
        phone: record.phone || '',
        role: record.role,
        status: record.status,
        department: record.department || '',
        password: 'password123'
      })
    });
    setUsers((items) => [user, ...items]);
    notify('User created successfully.');
  };
  const updateUser = async (id, patch) => {
    const { firstName, lastName } = splitName(patch.name);
    const user = await apiFetch(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        firstName,
        lastName,
        username: patch.username || patch.email.split('@')[0],
        email: patch.email,
        phone: patch.phone || '',
        role: patch.role,
        status: patch.status,
        department: patch.department || '',
        password: ''
      })
    });
    setUsers((items) => items.map((item) => (item.id === id ? user : item)));
    notify('User updated successfully.');
  };
  const deleteUser = async (id) => {
    await apiFetch(`/users/${id}`, { method: 'DELETE' });
    setUsers((items) => items.filter((item) => item.id !== id));
    notify('User deleted successfully.');
  };

  const createEvent = async (record) => {
    const created = await apiFetch('/events', {
      method: 'POST',
      body: JSON.stringify({ ...record })
    });
    setEvents((items) => [created, ...items]);
    notify('Event created successfully.');
  };
  const updateEvent = async (id, patch) => {
    const updated = await apiFetch(`/events/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ ...patch })
    });
    setEvents((items) => items.map((item) => (item.id === id ? updated : item)));
    notify('Event updated successfully.');
  };
  const deleteEvent = async (id) => {
    await apiFetch(`/events/${id}`, { method: 'DELETE' });
    setEvents((items) => items.filter((item) => item.id !== id));
    setBookings((items) => items.filter((item) => item.eventId !== id));
    notify('Event and related bookings removed.');
  };

  const createBooking = async (record) => {
    const created = await apiFetch('/bookings', {
      method: 'POST',
      body: JSON.stringify(record)
    });
    setBookings((items) => [created, ...items]);
    notify(`Booking confirmed successfully. Code sent to ${created.email}.`);
    return created;
  };
  const updateBooking = async (id, patch) => {
    const updated = await apiFetch(`/bookings/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        eventId: patch.eventId,
        seatType: patch.seatType,
        quantity: Number(patch.quantity || 1),
        price: Number(patch.price || 0),
        fullName: patch.fullName,
        email: patch.email,
        status: patch.status
      })
    });
    setBookings((items) => items.map((item) => (item.id === id ? updated : item)));
    notify('Booking updated successfully.');
    return updated;
  };
  const cancelBooking = async (id) => {
    const updated = await apiFetch(`/bookings/${id}/cancel`, { method: 'PATCH' });
    setBookings((items) => items.map((item) => (item.id === id ? updated : item)));
    notify('Booking cancelled.');
  };
  const deleteBooking = async (id) => {
    await apiFetch(`/bookings/${id}`, { method: 'DELETE' });
    setBookings((items) => items.filter((item) => item.id !== id));
    notify('Booking deleted.');
  };

  const createFeedback = async (record) => {
    const created = await apiFetch('/feedback', {
      method: 'POST',
      body: JSON.stringify(record)
    });
    setFeedback((items) => [created, ...items]);
    notify('Feedback submitted. Thank you.');
  };
  const deleteFeedback = async (id) => {
    await apiFetch(`/feedback/${id}`, { method: 'DELETE' });
    setFeedback((items) => items.filter((item) => item.id !== id));
    notify('Feedback removed.');
  };

  const createVenue = async (record) => {
    const created = await apiFetch('/venues', {
      method: 'POST',
      body: JSON.stringify(record)
    });
    setVenues((items) => [created, ...items]);
    notify('Venue created successfully.');
  };
  const updateVenue = async (id, patch) => {
    const updated = await apiFetch(`/venues/${id}`, {
      method: 'PUT',
      body: JSON.stringify(patch)
    });
    setVenues((items) => items.map((item) => (item.id === id ? updated : item)));
    notify('Venue updated successfully.');
  };
  const deleteVenue = async (id) => {
    await apiFetch(`/venues/${id}`, { method: 'DELETE' });
    setVenues((items) => items.filter((item) => item.id !== id));
    notify('Venue deleted.');
  };

  const createCategory = async (record) => {
    const created = await apiFetch('/categories', {
      method: 'POST',
      body: JSON.stringify(record)
    });
    setCategories((items) => [created, ...items]);
    notify('Category created successfully.');
  };
  const updateCategory = async (id, patch) => {
    const updated = await apiFetch(`/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(patch)
    });
    setCategories((items) => items.map((item) => (item.id === id ? updated : item)));
    notify('Category updated successfully.');
  };
  const deleteCategory = async (id) => {
    await apiFetch(`/categories/${id}`, { method: 'DELETE' });
    setCategories((items) => items.filter((item) => item.id !== id));
    notify('Category deleted.');
  };

  const value = {
    roles,
    users,
    events,
    bookings,
    feedback,
    venues,
    categories,
    relations,
    toasts,
    notify,
    removeToast,
    createUser,
    updateUser,
    deleteUser,
    createEvent,
    updateEvent,
    deleteEvent,
    createBooking,
    updateBooking,
    cancelBooking,
    deleteBooking,
    createFeedback,
    deleteFeedback,
    createVenue,
    updateVenue,
    deleteVenue,
    createCategory,
    updateCategory,
    deleteCategory
  };

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export const useAppData = () => useContext(AppDataContext);
