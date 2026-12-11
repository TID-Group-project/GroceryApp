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
import { addList } from "../services/listService.js";
import { getCurrentUser } from "../services/authService.js";
import { useLists } from "../hooks/useLists.js";
import { useListActions } from "../hooks/useListActions.js";

function HomePage() {
  const navigate = useNavigate();

  const { lists, setLists, loading, error: pageError } = useLists();
  const actions = useListActions(setLists);

  const [newListOpen, setNewListOpen] = useState(false); // "New list" pop-up

  const username = getCurrentUser()?.username;

  // opens the "New list" pop-up.
  function openNewList(event) {
    event.currentTarget.blur();
    setNewListOpen(true);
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

      <PageStatus loading={loading} error={pageError} />

      {!pageError && !loading && lists.length === 0 && (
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
            onOpenMenu={(event) => actions.openMenu(event, list)}
          />
        ))}
      </List>

      <ListMenu
        anchorEl={actions.menuAnchor}
        isOwner={actions.menuList?.isOwner}
        onClose={actions.closeMenu}
        onRename={() => actions.startAction("rename")}
        onDelete={() => actions.startAction("delete")}
        onLeave={() => actions.startAction("leave")}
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
          onSave={async (name) => {
            const newList = await addList(name);
            setLists((current) => [newList, ...current]); // newest list on top
          }}
        />
      )}

      {/* Rename. Mounted only while open, so the field starts with the current name. */}
      {actions.actionOpen && actions.action?.type === "rename" && (
        <ListNameModal
          open
          onClose={actions.closeAction}
          title="Rename list"
          initialName={actions.action.list.name}
          submitLabel="Save"
          busyLabel="Saving…"
          errorMessage="Could not rename the list. Try again."
          onSave={actions.handleRename}
        />
      )}

      {/* Delete (owner) or Leave (member) */}
      <ConfirmModal
        open={actions.actionOpen && actions.action?.type !== "rename"}
        onClose={actions.closeAction}
        {...actions.confirm}
        saving={actions.saving}
        error={actions.modalError}
        onConfirm={actions.handleConfirm}
      />
    </Container>
  );
}

export default HomePage;
