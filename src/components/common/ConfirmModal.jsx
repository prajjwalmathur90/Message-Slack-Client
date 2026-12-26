import { Button } from "./Button";
import { ErrorBanner } from "./ErrorBanner";
import { Modal } from "./Modal";

export function ConfirmModal({
  isOpen,
  title,
  subtitle,
  description,
  confirmLabel = "Confirm",
  variant = "danger",
  isSubmitting = false,
  error = "",
  onCancel,
  onConfirm,
}) {
  if (!isOpen) return null;

  return (
    <Modal
      isOpen
      onClose={() => {
        if (!isSubmitting) onCancel();
      }}
      title={title}
      subtitle={subtitle}
      footer={
        <>
          <Button
            variant="secondary"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            variant={variant}
            loading={isSubmitting}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <ErrorBanner message={error} />
      {description && (
        <p
          style={{
            fontSize: "13.5px",
            lineHeight: 1.55,
            color: "var(--color-text-secondary)",
          }}
        >
          {description}
        </p>
      )}
    </Modal>
  );
}
