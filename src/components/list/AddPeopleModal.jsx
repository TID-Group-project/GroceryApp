import { useEffect, useState } from "react";
import Alert from "@mui/material/Alert";
import Checkbox from "@mui/material/Checkbox";
import InputAdornment from "@mui/material/InputAdornment";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import PersonOutlineIcon from "@mui/icons-material/PersonOutlined";
import SearchIcon from "@mui/icons-material/Search";
import Button from "../common/Button";
import TextInput from "../common/TextInput";
import Modal from "../common/Modal";
import {
  getAvailableUsers,
  addMembersToList,
} from "../../services/memberService";

//   memberIds   ids of the people already on the list (not shown in the search)
//   onShared    called after sharing, so the page can reload its members
function AddPeopleModal({ open, onClose, listId, memberIds, onShared }) {
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // every time the modal opens: reset the form and load the users
  useEffect(() => {
    if (!open) return;
    setQuery("");
    setSelected([]);
    setError("");

    async function load() {
      try {
        setLoading(true);
        setUsers(await getAvailableUsers(memberIds));
      } catch (err) {
        setError(err.message || "Could not load users.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [open]); // memberIds is only read when the modal opens

  function handleToggle(user) {
    setSelected((prev) =>
      prev.some((u) => u.id === user.id)
        ? prev.filter((u) => u.id !== user.id)
        : [...prev, user],
    );
  }

  async function handleShare() {
    if (selected.length === 0) return;
    try {
      setSaving(true);
      await addMembersToList(listId, selected);
      onShared();
      onClose();
    } catch (err) {
      setError(err.message || "Could not share list.");
    } finally {
      setSaving(false);
    }
  }

  const filtered = users.filter((u) =>
    u.username.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <Modal open={open} onClose={onClose} title="Add people">
      {error && <Alert severity="error">{error}</Alert>}

      <TextInput
        label="Search"
        placeholder="Search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          },
        }}
      />

      <List>
        {loading ? (
          <ListItem>
            <ListItemText primary="Loading…" />
          </ListItem>
        ) : filtered.length === 0 ? (
          <ListItem>
            <ListItemText primary="No users found" />
          </ListItem>
        ) : (
          filtered.map((user) => {
            const checked = selected.some((u) => u.id === user.id);
            return (
              <ListItem key={user.id} disablePadding>
                <ListItemButton
                  selected={checked}
                  onClick={() => handleToggle(user)}
                >
                  <ListItemIcon>
                    <Checkbox
                      edge="start"
                      checked={checked}
                      tabIndex={-1}
                      disableRipple
                    />
                  </ListItemIcon>
                  <ListItemIcon>
                    <PersonOutlineIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary={user.username}
                    slotProps={{ primary: { variant: "h4" } }}
                  />
                </ListItemButton>
              </ListItem>
            );
          })
        )}
      </List>

      <Button
        fullWidth
        disabled={selected.length === 0 || saving}
        onClick={handleShare}
      >
        {saving ? "Sharing..." : "Share"}
      </Button>
    </Modal>
  );
}

export default AddPeopleModal;
