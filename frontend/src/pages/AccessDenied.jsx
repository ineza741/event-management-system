import { Link } from 'react-router-dom';

export default function AccessDenied() {
  return (
    <main className="access-page">
      <section>
        <p className="eyebrow">Access restricted</p>
        <h1>You do not have permission to view this page.</h1>
        <p>Your current role can still use the modules available in the sidebar.</p>
        <Link className="btn btn-primary" to="/app/events">Back to events</Link>
      </section>
    </main>
  );
}
