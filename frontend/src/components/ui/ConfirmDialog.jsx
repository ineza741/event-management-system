import Button from './Button';
import Modal from './Modal';

export default function ConfirmDialog({ title = 'Confirm action', message, onConfirm, onCancel, confirmLabel = 'Confirm' }) {
  return (
    <Modal title={title} onClose={onCancel}>
      <p className="muted">{message}</p>
      <div className="modal-actions">
        <Button variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button variant="danger" onClick={onConfirm}>{confirmLabel}</Button>
      </div>
    </Modal>
  );
}
