import Button from "./Button.jsx";
import Modal from "./Modal.jsx";

export default function ConfirmDialog({
  isOpen,
  title = "Confirm action",
  message,
  confirmLabel = "Confirm",
  loading = false,
  onConfirm,
  onCancel,
}) {
  const handleCancel = () => {
    if (!loading) {
      onCancel?.();
    }
  };

  return (
    <Modal isOpen={isOpen} title={title} onClose={handleCancel} size="md">
      <p className="confirm-message">{message}</p>
      <div className="modal-actions">
        <Button
          variant="secondary"
          onClick={handleCancel}
          disabled={loading}
        >
          Cancel
        </Button>
        <Button
          variant="danger"
          onClick={onConfirm}
          loading={loading}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
