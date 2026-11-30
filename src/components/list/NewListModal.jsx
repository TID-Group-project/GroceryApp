import { useEffect, useState } from "react";
import Alert from "@mui/material/Alert";
import Stack from "@mui/material/Stack";
import Button from "../common/Button";
import TextInput from "../common/TextInput";
import Modal from "../common/Modal";
import { addList } from "../../services/listService";

const MAX_LIST_NAME_LENGTH = 30;

function NewListModal({ open, onClose, onCreated }) {
  const [name, setName] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setName("");
      setSubmitted(false);
      setError("");
    }
  }, [open]);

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
      const newList = await addList(name.trim());
      onCreated(newList);
      onClose();
    } catch {
      setError("Could not create the list. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="New list">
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
          {saving ? "Creating…" : "Create"}
        </Button>
      </Stack>
    </Modal>
  );
}

export default NewListModal;
