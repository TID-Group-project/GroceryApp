// components/list/ListNameModal.jsx
// One pop-up for typing a list name, used both to create and to rename a list.
// It only handles the name; the parent decides what saving means (onSave).
import { useState } from "react";
import Alert from "@mui/material/Alert";
import Stack from "@mui/material/Stack";
import Button from "../common/Button";
import TextInput from "../common/TextInput";
import Modal from "../common/Modal";

const MAX_LIST_NAME_LENGTH = 30;

function ListNameModal({
  open,
  onClose,
  title,
  initialName = "",
  submitLabel,
  busyLabel,
  errorMessage,
  onSave, // async (name) => { ... }
}) {
  const [name, setName] = useState(initialName);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const nameError =
    name.trim() === ""
      ? "Enter a name for your list"
      : name.trim().length > MAX_LIST_NAME_LENGTH
        ? `Use at most ${MAX_LIST_NAME_LENGTH} characters`
        : "";

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);
    setError("");
    if (nameError) return;

    try {
      setSaving(true);
      await onSave(name.trim());
      onClose();
    } catch {
      setError(errorMessage);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={title}>
      <Stack component="form" spacing={2} onSubmit={handleSubmit} noValidate>
        {error && <Alert severity="error">{error}</Alert>}
        <TextInput
          label="List name"
          placeholder="Enter list name…"
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          slotProps={{ htmlInput: { maxLength: MAX_LIST_NAME_LENGTH } }}
          error={submitted ? nameError : ""}
        />
        <Button type="submit" disabled={saving} fullWidth>
          {saving ? busyLabel : submitLabel}
        </Button>
      </Stack>
    </Modal>
  );
}

export default ListNameModal;
