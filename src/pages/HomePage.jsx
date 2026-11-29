// Home screen. Greets the user, shows all of their lists (own and shared with them),
// and lets them add, rename, delete or leave a list.
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Typography from "@mui/material/Typography";
import Alert from "@mui/material/Alert";
import Container from "@mui/material/Container";
import List from "@mui/material/List";
import IconButton from "@mui/material/IconButton";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import AddIcon from "@mui/icons-material/Add";
import Parse from "../services/backend.js";
import Button from "../components/common/Button.jsx";
import ConfirmModal from "../components/common/ConfirmModal.jsx";
import ListCard from "../components/list/ListCard.jsx";
import ListMenu from "../components/list/ListMenu.jsx";
import NewListModal from "../components/list/NewListModal.jsx";
import RenameListModal from "../components/list/RenameListModal.jsx";
import { loadAllUserLists, deleteList } from "../services/listService.js";
import { leaveList } from "../services/memberService.js";
import { logout } from "../services/authService.js";

function HomePage() {
  const navigate = useNavigate();

  const [lists, setLists] = useState([]); // plain objects from loadAllUserLists
  const [pageError, setPageError] = useState("");

  const [newListOpen, setNewListOpen] = useState(false); // "New list" pop-up

  // Used by the Delete / Leave pop-up.
  const [modalError, setModalError] = useState("");
  const [saving, setSaving] = useState(false);

  // The "⋯" menu: the button it hangs on, and the list it belongs to.
  // The list is kept when the menu closes, so the menu does not change while it fades out.
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [menuList, setMenuList] = useState(null);

  // The pop-up for Rename / Delete / Leave. `action` stays after closing, for the same reason.
  const [action, setAction] = useState(null); // { type: "rename" | "delete" | "leave", list }
  const [actionOpen, setActionOpen] = useState(false);

    const [logoutOpen, setLogoutOpen] = useState(false); // "Log out?" pop-up

  const username = Parse.User.current()?.get("username");

  async function handleLogout() {
    await logout();
    // replace: the Back button should not bring the user back to this page
    navigate("/welcome", { replace: true });
  }

  // Load the lists once, when the page opens.
  useEffect(() => {
    async function load() {
      try {
        setLists(await loadAllUserLists());
      } catch {
        setPageError("Could not load your lists. Try again.");
      }
    }
    load();
  }, []);

  // opens the "New list" pop-up.
  function openNewList(event) {
    event.currentTarget.blur();
    setNewListOpen(true);
  }

  // shows the "⋯" menu for a list.
  function openMenu(event, list) {
    setMenuAnchor(event.currentTarget);
    setMenuList(list);
  }

  // The user chose Rename, Delete or Leave: close the menu and open the pop-up.
  function startAction(type) {
    setMenuAnchor(null);
    setModalError("");
    setAction({ type, list: menuList });
    setActionOpen(true);
  }

  // handles Delete or Leave after the user confirms. Closes the pop-up.
  async function handleConfirm() {
    const { type, list } = action;
    setModalError("");

    try {
      setSaving(true);
      if (type === "delete") {
        await deleteList(list.id);
      } else {
        await leaveList(list.id, list.memberRecordId);
      }
      setLists((current) => current.filter((item) => item.id !== list.id));
      setActionOpen(false);
    } catch {
      setModalError(
        type === "delete"
          ? "Could not delete the list. Try again."
          : "Could not leave the list. Try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  // Texts for the Delete / Leave pop-up
  const target = action?.list;
  const isDelete = action?.type === "delete";
  const people = target?.memberCount ?? 0;
  const confirmText = isDelete
    ? people > 0
      ? `This list is shared with ${people} ${people === 1 ? "person" : "people"}. Deleting it removes it and its items for everyone.`
      : "Deleting it removes the list and its items. This can't be undone."
    : "You won't see or edit this list anymore. The other members keep it.";

  return (
    <Container>
           <IconButton
        aria-label="Log out"
        sx={{ alignSelf: "flex-end" }}
        onClick={() => setLogoutOpen(true)}
      >
        <LogoutOutlinedIcon />
      </IconButton>

      <Typography variant="h1">Hello {username}</Typography>

      <Button
        variant="outlined"
        fullWidth
        endIcon={<AddIcon />}
        onClick={openNewList}
      >
        Add new list
      </Button>

      {pageError && <Alert severity="error">{pageError}</Alert>}

      {!pageError && lists.length === 0 && (
        <Typography variant="body1" color="text.secondary">
          You have no lists yet. Add your first one above.
        </Typography>
      )}

      <List>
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
        onRename={() => startAction("rename")}
        onDelete={() => startAction("delete")}
        onLeave={() => startAction("leave")}
      />

      {/* New list */}
      <NewListModal
        open={newListOpen}
        onClose={() => setNewListOpen(false)}
        onCreated={
          (newList) =>
            setLists((current) => [
              {
                id: newList.id,
                name: newList.get("name"),
                isShared: false,
                isOwner: true,
                memberCount: 0,
                memberRecordId: null,
              },
              ...current,
            ]) // newest list on top
        }
      />

      {/* Rename */}
      <RenameListModal
        open={actionOpen && action?.type === "rename"}
        onClose={() => setActionOpen(false)}
        listId={action?.list.id}
        currentName={action?.list.name ?? ""}
        onRenamed={(newName) =>
          setLists((current) =>
            current.map((list) =>
              list.id === action.list.id ? { ...list, name: newName } : list,
            ),
          )
        }
      />

      {/* Delete (owner) or Leave (member) */}
      <ConfirmModal
        open={actionOpen && action?.type !== "rename"}
        onClose={() => setActionOpen(false)}
        title={`${isDelete ? "Delete" : "Leave"} “${target?.name ?? ""}”?`}
        text={confirmText}
        confirmLabel={isDelete ? "Delete" : "Leave"}
        busyLabel={isDelete ? "Deleting…" : "Leaving…"}
        color={isDelete ? "error" : "primary"}
        saving={saving}
        error={modalError}
        onConfirm={handleConfirm}
      />

      {/* "Log out?" pop-up: shows who is logged in, so the user knows which account they leave */}
      <ConfirmModal
        open={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        title="Log out?"
        text={`You are logged in as ${username}.`}
        confirmLabel="Log out"
        busyLabel="Logging out…"
        color="primary"
        onConfirm={handleLogout}
      />
    </Container>
  );
}

export default HomePage;
