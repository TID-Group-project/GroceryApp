// List screen. Shows the items of one list, and lets the user add, check off,
// delete items and rename the list.
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Typography from "@mui/material/Typography";
import Alert from "@mui/material/Alert";
import Container from "@mui/material/Container";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { renameList } from "../services/listService";
import {
  addItem,
  deleteItems,
  setDone,
  sameName,
} from "../services/itemService";
import { getCurrentUser } from "../services/authService";
import { useList } from "../hooks/useList";
import LabeledIconButton from "../components/common/LabeledIconButton";
import ListHeader from "../components/list/ListHeader";
import ListNameModal from "../components/list/ListNameModal";
import AddPeopleModal from "../components/list/AddPeopleModal";
import ItemInput from "../components/list/items/ItemInput";
import ItemSection from "../components/list/items/ItemSection";
import SharingRow from "../components/list/sharing/SharingRow";

// replace the item if it is already there, else add it at the bottom
function putItem(items, item) {
  return items.some((i) => i.id === item.id)
    ? items.map((i) => (i.id === item.id ? item : i))
    : [...items, item];
}

// add the name to the front of the history, unless it is there already
function rememberName(history, name) {
  return history.some((n) => sameName(n, name)) ? history : [name, ...history];
}

function ListPage() {
  const navigate = useNavigate();
  const { listId } = useParams(); // from the address: /lists/:listId

  const {
    list,
    listName,
    setListName,
    items,
    setItems,
    history,
    setHistory,
    members,
    isShared,
    error,
    setError,
    reloadSharing,
  } = useList(listId);
  const [renameOpen, setRenameOpen] = useState(false);
  const [addPeopleOpen, setAddPeopleOpen] = useState(false);

  async function handleAdd(name) {
    setError("");
    try {
      const item = await addItem(list, name);
      setItems((current) => putItem(current, item));
      setHistory((current) => rememberName(current, name));
    } catch {
      setError("Could not add the item. Try again.");
    }
  }

  async function handleDelete(id) {
    setError("");
    const previousItems = items;
    setItems((current) => current.filter((item) => item.id !== id));
    try {
      await deleteItems([id]); // one item: a list with one id
    } catch {
      setItems(previousItems);
      setError("Could not delete the item. Try again.");
    }
  }

  // remove all the checked items at once
  async function handleClearBought() {
    setError("");
    const ids = items.filter((item) => item.done).map((item) => item.id);
    if (ids.length === 0) return;

    const previousItems = items;
    setItems((current) => current.filter((item) => !item.done));
    try {
      await deleteItems(ids);
    } catch {
      setItems(previousItems); // saving failed: put them back
      setError("Could not clear the bought items. Try again.");
    }
  }

  async function handleToggle(id, done) {
    setError("");
    const me = getCurrentUser(); // { id, username }
    const previousItems = items;

    // show the change at once, then save it
    setItems((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              done,
              checkedById: done ? (me?.id ?? "") : "",
              checkedByName: done ? (me?.username ?? "") : "",
            }
          : item,
      ),
    );

    try {
      await setDone(id, done);
    } catch {
      setItems(previousItems); // saving failed: put everything back as it was
      setError("Could not update the item. Try again.");
    }
  }

  if (!list) {
    return (
      <Container>
        {error ? (
          <Alert severity="error">{error}</Alert>
        ) : (
          <Typography variant="body1">Loading…</Typography>
        )}
      </Container>
    );
  }

  // suggest the names of this list that are not on the list now
  // (an item on the list is not suggested, whether it is checked or not)
  const suggestions = history.filter(
    (name) => !items.some((item) => sameName(item.name, name)),
  );

  // show who bought an item only on a shared list
  const me = getCurrentUser();
  const isOwner = list?.get("owner")?.id === me?.id;

  function boughtByLabel(item) {
    if (!isShared || !item.done) return "";
    return item.checkedById === me?.id ? "You" : item.checkedByName;
  }

  return (
    <Container>
      <LabeledIconButton
        icon={<ArrowBackIcon />}
        label="Back"
        onClick={() => navigate("/")}
        sx={{ alignSelf: "flex-start" }}
      />

      <ListHeader name={listName} onEdit={() => setRenameOpen(true)} />

      <SharingRow
        members={members}
        currentUserId={me?.id}
        isOwner={isOwner}
        onOpenMembers={() => navigate(`/lists/${listId}/share`)}
        onAddPeople={() => setAddPeopleOpen(true)}
      />

      <ItemInput onAdd={handleAdd} suggestions={suggestions} />

      {error && <Alert severity="error">{error}</Alert>}

      <ItemSection
        items={items}
        boughtByLabel={boughtByLabel}
        onToggle={handleToggle}
        onDelete={handleDelete}
        onClearBought={handleClearBought}
      />

      {/* Mounted only while open, so it always starts empty. */}
      {isOwner && addPeopleOpen && (
        <AddPeopleModal
          open
          onClose={() => setAddPeopleOpen(false)}
          listId={listId}
          memberIds={members.map((m) => m.userId)}
          onShared={reloadSharing}
        />
      )}

      {/* Mounted only while open, so the field starts with the current name. */}
      {renameOpen && (
        <ListNameModal
          open
          onClose={() => setRenameOpen(false)}
          title="Rename list"
          initialName={listName}
          submitLabel="Save"
          busyLabel="Saving…"
          errorMessage="Could not rename the list. Try again."
          onSave={async (name) => {
            await renameList(listId, name);
            setListName(name);
          }}
        />
      )}
    </Container>
  );
}

export default ListPage;
