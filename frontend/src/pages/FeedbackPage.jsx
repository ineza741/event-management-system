import { useMemo, useState } from 'react';
import { MessageSquarePlus, Star } from 'lucide-react';
import Button from '../components/ui/Button';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import DataTable from '../components/ui/DataTable';
import Modal from '../components/ui/Modal';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { shortDate } from '../utils/formatters';

export default function FeedbackPage() {
  const { currentUser } = useAuth();
  const { events, feedback, relations, createFeedback, deleteFeedback } = useAppData();
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [form, setForm] = useState({ eventId: events[0]?.id, rating: 5, message: '' });
  const rows = useMemo(() => {
    if (currentUser.role === 'client') return feedback.filter((item) => item.userId === currentUser.id);
    if (currentUser.role === 'manager') {
      const myEvents = events.filter((event) => event.organizerId === currentUser.id).map((event) => event.id);
      return feedback.filter((item) => myEvents.includes(item.eventId));
    }
    return feedback;
  }, [feedback, events, currentUser]);

  const submit = (event) => {
    event.preventDefault();
    createFeedback({ ...form, userId: currentUser.id, rating: Number(form.rating) });
    setOpen(false);
    setForm({ eventId: events[0]?.id, rating: 5, message: '' });
  };

  return (
    <div className="page-stack">
      <div className="page-title row-title"><div><p className="eyebrow">Feedback Module</p><h1>{currentUser.role === 'client' ? 'Submit feedback' : 'Event feedback'}</h1></div>{currentUser.role === 'client' && <Button onClick={() => setOpen(true)}><MessageSquarePlus size={16} /> New feedback</Button>}</div>
      <section className="panel">
        <DataTable rows={rows} columns={[
          { key: 'eventId', label: 'Event', render: (row) => relations.eventById[row.eventId]?.title },
          { key: 'userId', label: 'Submitted by', render: (row) => relations.userById[row.userId]?.name },
          { key: 'rating', label: 'Rating', render: (row) => <span className="rating">{Array.from({ length: row.rating }, (_, i) => <Star key={i} size={14} fill="currentColor" />)}</span> },
          { key: 'message', label: 'Message' },
          { key: 'submittedAt', label: 'Date', render: (row) => shortDate(row.submittedAt) },
          { key: 'actions', label: 'Actions', render: (row) => currentUser.role === 'admin' ? <button className="danger-link" onClick={() => setConfirm(row)}>Delete</button> : <span className="muted">View only</span> }
        ]} />
      </section>
      {open && <Modal title="Submit feedback" onClose={() => setOpen(false)}><form className="form-grid" onSubmit={submit}><label className="field"><span>Related event</span><select value={form.eventId} onChange={(e) => setForm({ ...form, eventId: e.target.value })}>{events.map((event) => <option key={event.id} value={event.id}>{event.title}</option>)}</select></label><label className="field"><span>Rating</span><select value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })}><option value="5">5 - Excellent</option><option value="4">4 - Good</option><option value="3">3 - Fair</option><option value="2">2 - Poor</option><option value="1">1 - Very poor</option></select></label><label className="field field-full"><span>Comment</span><textarea required rows="4" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></label><div className="modal-actions"><Button variant="ghost" type="button" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit">Submit feedback</Button></div></form></Modal>}
      {confirm && <ConfirmDialog message="Delete this feedback record?" onCancel={() => setConfirm(null)} onConfirm={() => { deleteFeedback(confirm.id); setConfirm(null); }} confirmLabel="Delete feedback" />}
    </div>
  );
}
