// Home screen. Greets the user, shows all of their lists (own and shared with them),
// and lets them add, rename, delete or leave a list.
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Typography from "@mui/material/Typography";
import Container from "@mui/material/Container";
import List from "@mui/material/List";
import AddIcon from "@mui/icons-material/Add";
import Button from "../components/common/Button.jsx";
import ConfirmModal from "../components/common/ConfirmModal.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import LogoutButton from "../components/common/LogoutButton.jsx";
import PageStatus from "../components/common/PageStatus.jsx";
import ListCard from "../components/list/ListCard.jsx";
import ListMenu from "../components/list/ListMenu.jsx";
import ListNameModal from "../components/list/ListNameModal.jsx";
import { LEAVE_LIST_TEXT } from "../components/list/messages.js";
import { getCurrentUser } from "../services/authService.js";
import { useLists } from "../hooks/useLists.js";

// the texts of the Delete (owner) or Leave (member) pop-up
function confirmTexts(list) {
  if (!list?.isOwner) {
    return {
      title: `Leave “${list?.name ?? ""}”?`,
      text: LEAVE_LIST_TEXT,
      confirmLabel: "Leave",
      busyLabel: "Leaving…",
      color: "primary",
    };
  }
  const people = list.memberCount ?? 0;
  return {
    title: `Delete “${list.name}”?`,
    text:
      people > 0
        ? `This list is shared with ${people} ${people === 1 ? "person" : "people"}. Deleting it removes it and its items for everyone.`
        : "Deleting it removes the list and its items. This can't be undone.",
    confirmLabel: "Delete",
    busyLabel: "Deleting…",
    color: "error",
  };
}

function HomePage() {
  const navigate = useNavigate();
  const { lists, loading, error, createList, rename, deleteOrLeave } =
    useLists();

  // Which pop-up or menu is open
  const [newListOpen, setNewListOpen] = useState(false); // "New list" pop-up
  // The "⋯" menu: the button it hangs on, and the list it belongs to.
  // The list is kept when the menu closes, so the menu does not change while it fades out.
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [menuList, setMenuList] = useState(null);
  const [renameOpen, setRenameOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false); // Delete or Leave

  // Used by the Delete / Leave pop-up
  const [saving, setSaving] = useState(false);
  const [confirmError, setConfirmError] = useState("");

  const username = getCurrentUser()?.username;

  // opens the "New list" pop-up.
  function openNewList(event) {
    event.currentTarget.blur();
    setNewListOpen(true);
  }

  function openMenu(event, list) {
    setMenuAnchor(event.currentTarget);
    setMenuList(list);
  }

  // the user chose Rename, Delete or Leave: close the menu and open the pop-up
  function openRename() {
    setMenuAnchor(null);
    setRenameOpen(true);
  }

  function openConfirm() {
    setMenuAnchor(null);
    setConfirmError("");
    setConfirmOpen(true);
  }

  // Delete or Leave, after the user confirms
  async function handleConfirm() {
    setConfirmError("");
    try {
      setSaving(true);
      await deleteOrLeave(menuList);
      setConfirmOpen(false);
    } catch {
      setConfirmError(
        menuList.isOwner
          ? "Could not delete the list. Try again."
          : "Could not leave the list. Try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Container>
      <LogoutButton />

      <Typography variant="h1">Hello {username}</Typography>

      <Button
        variant="outlined"
        fullWidth
        endIcon={<AddIcon />}
        onClick={openNewList}
      >
        Add new list
      </Button>

      <PageStatus loading={loading} error={error} />

      {!error && !loading && lists.length === 0 && (
        <EmptyState>
          You have no lists yet. Add your first one above.
        </EmptyState>
      )}

      <List className="cards">
        {lists.map((list) => (
          <ListCard
            key={list.id}
            name={list.name}
            isShared={list.isShared}
            onClick={() => navigate(`/lists/${list.id}`)}
            onOpenMenu={(event) => openMenu(event, list)}
          />
        ))}
      </List>

      <ListMenu
        anchorEl={menuAnchor}
        isOwner={menuList?.isOwner}
        onClose={() => setMenuAnchor(null)}
        onRename={openRename}
        onDelete={openConfirm}
        onLeave={openConfirm}
      />

      {/* New list. Mounted only while open, so the field starts empty every time. */}
      {newListOpen && (
        <ListNameModal
          open
          onClose={() => setNewListOpen(false)}
          title="New list"
          submitLabel="Create"
          busyLabel="Creating…"
          errorMessage="Could not create the list. Try again."
          onSave={createList}
        />
      )}

      {/* Rename. Mounted only while open, so the field starts with the current name. */}
      {renameOpen && (
        <ListNameModal
          open
          onClose={() => setRenameOpen(false)}
          title="Rename list"
          initialName={menuList.name}
          submitLabel="Save"
          busyLabel="Saving…"
          errorMessage="Could not rename the list. Try again."
          onSave={(name) => rename(menuList, name)}
        />
      )}

      {/* Delete (owner) or Leave (member) */}
      <ConfirmModal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        {...confirmTexts(menuList)}
        saving={saving}
        error={confirmError}
        onConfirm={handleConfirm}
      />
    </Container>
  );
}

export default HomePage;
