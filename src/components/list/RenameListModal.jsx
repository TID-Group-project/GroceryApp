// components/list/RenameListModal.jsx
import { useEffect, useState } from "react";
import Alert from "@mui/material/Alert";
import Stack from "@mui/material/Stack";
import Button from "../common/Button";
import TextInput from "../common/TextInput";
import Modal from "../common/Modal";
import { renameList } from "../../services/listService";

const MAX_LIST_NAME_LENGTH = 30;

function RenameListModal({ open, onClose, listId, currentName, onRenamed }) {
  const [name, setName] = useState(currentName);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // reset the form every time the modal opens
  useEffect(() => {
    if (open) {
      setName(currentName);
      setSubmitted(false);
      setError("");
    }
  }, [open, currentName]);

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

    const newName = name.trim();
    try {
      setSaving(true);
      await renameList(listId, newName);
      onRenamed(newName);
      onClose();
    } catch {
      setError("Could not rename the list. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Rename list">
      <Stack component="form" spacing={2} onSubmit={handleSubmit} noValidate>
        {error && <Alert severity="error">{error}</Alert>}
        <TextInput
          label="List name"
          placeholder="Enter list name…"
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          slotProps={{ input: { maxLength: MAX_LIST_NAME_LENGTH } }}
          error={submitted ? nameError : ""}
        />
        <Button type="submit" disabled={saving} fullWidth>
          {saving ? "Saving…" : "Save"}
        </Button>
      </Stack>
    </Modal>
  );
}

export default RenameListModal;