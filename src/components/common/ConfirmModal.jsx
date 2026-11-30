import Alert from "@mui/material/Alert";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Button from "./Button";
import Modal from "./Modal";

function ConfirmModal({
  open,
  onClose,
  title,
  text,
  confirmLabel,
  busyLabel,
  color = "error",
  saving = false,
  error = "",
  onConfirm,
}) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <Stack spacing={2}>
        {error && <Alert severity="error">{error}</Alert>}
        <Typography variant="body1">{text}</Typography>
        <Stack direction="row" spacing={2}>
          <Button
            variant="outlined"
            fullWidth
            disabled={saving}
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button color={color} fullWidth disabled={saving} onClick={onConfirm}>
            {saving ? busyLabel : confirmLabel}
          </Button>
        </Stack>
      </Stack>
    </Modal>
  );
}

export default ConfirmModal;
