// List screen. Shows the items of one list, and lets the user add, check off,
// delete items and rename the list.
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Typography from "@mui/material/Typography";
import Alert from "@mui/material/Alert";
import Container from "@mui/material/Container";
import List from "@mui/material/List";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import PersonAddOutlinedIcon from "@mui/icons-material/PersonAddOutlined";
import Stack from "@mui/material/Stack";
import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import { loadList, renameList } from "../services/listService";
import {
  loadItems,
  loadHistory,
  addItem,
  deleteItems,
  setDone,
} from "../services/itemService";
import ItemInput from "../components/list/items/ItemInput";
import ItemRow from "../components/list/items/ItemRow";
import ListNameModal from "../components/list/ListNameModal";
import { getListMembers } from "../services/memberService";
import { getCurrentUser } from "../services/authService";
import SharedWithBar from "../components/list/sharing/SharedWithBar";
import AddPeopleModal from "../components/list/AddPeopleModal";
import Button from "../components/common/Button";
import LabeledIconButton from "../components/common/LabeledIconButton";

function ListPage() {
  const navigate = useNavigate();
  const { listId } = useParams(); // from the address: /lists/:listId

  const [list, setList] = useState(null); // Parse List object
  const [listName, setListName] = useState(""); // shown in the title, changes on rename
  const [renameOpen, setRenameOpen] = useState(false);
  const [addPeopleOpen, setAddPeopleOpen] = useState(false);
  const [items, setItems] = useState([]); // items on the list
  const [history, setHistory] = useState([]); // every name used in THIS list
  const [members, setMembers] = useState([]); // people on this list (owner included)
  const [error, setError] = useState("");
  const isShared = members.length > 1; // owner + at least one other person

  // Load the list, its items and its history when the page opens
  useEffect(() => {
    async function load() {
      try {
        const loadedList = await loadList(listId);
        // the three requests run at the same time
        const [loadedItems, loadedHistory, loadedMembers] = await Promise.all([
          loadItems(loadedList),
          loadHistory(loadedList).catch(() => []), // no history is not a reason to fail
          getListMembers(listId).catch(() => []), // no members is not a reason to fail
        ]);
        setList(loadedList);
        setListName(loadedList.get("name"));
        setItems(loadedItems);
        setHistory(loadedHistory);
        setMembers(loadedMembers);
      } catch {
        // no such list, or its ACL does not let me read it
        setError("Could not load this list. Try again.");
      }
    }
    load();
  }, [listId]);

  // polling: on a shared list, load the items again every 5 seconds,
  // so changes made by other members appear without a reload
  useEffect(() => {
    if (!list || !isShared) return; // personal list: nobody else can change it

    const timer = setInterval(async () => {
      if (document.visibilityState !== "visible") return; // page not on screen: skip
      try {
        setItems(await loadItems(list));
      } catch {
        // ignore: we try again in 5 seconds
      }
    }, 5000);

    return () => clearInterval(timer); // stop when the user leaves the page
  }, [list, isShared]);

  // after sharing: reload the list too, because its ACL changed and new items
  // copy the ACL of this object (a stale one would lock the new members out)
  async function handleShared() {
    try {
      const [freshList, freshMembers] = await Promise.all([
        loadList(listId),
        getListMembers(listId),
      ]);
      setList(freshList);
      setMembers(freshMembers);
    } catch {
      setError("Could not refresh the list. Reload the page.");
    }
  }

  async function handleAdd(name) {
    setError("");
    try {
      const item = await addItem(list, name);
      setItems(
        (current) =>
          current.some((i) => i.id === item.id)
            ? current.map((i) => (i.id === item.id ? item : i)) // it was already here
            : [...current, item], // newest item at the bottom
      );
      // remember the name, if this list never had it
      setHistory((current) =>
        current.some((n) => n.toLowerCase() === name.toLowerCase())
          ? current
          : [name, ...current],
      );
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
  const onList = items.map((item) => item.name.toLowerCase());
  const suggestions = history.filter(
    (name) => !onList.includes(name.toLowerCase()),
  );

  // show who bought an item only on a shared list
  const me = getCurrentUser();
  const isOwner = list?.get("owner")?.id === me?.id;
  const boughtCount = items.filter((item) => item.done).length;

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

      <Stack direction="row" sx={{ alignItems: "center", gap: 1 }}>
        <Typography variant="h2" sx={{ flex: 1, minWidth: 0 }}>
          {listName}
        </Typography>
        <LabeledIconButton
          icon={<EditOutlinedIcon />}
          label="Edit"
          circled={false}
          aria-label="Edit list"
          onClick={() => setRenameOpen(true)}
        />
      </Stack>

      {isShared ? (
        <Stack direction="row" sx={{ alignItems: "center", gap: 2 }}>
          {/* the bar takes the free width; the Add button sits beside it */}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <SharedWithBar
              members={members}
              currentUserId={me?.id}
              onClick={() => navigate(`/lists/${listId}/share`)}
            />
          </Box>
          {/* owner: add people / member: see the members and leave */}
          {isOwner && (
            <LabeledIconButton
              icon={<PersonAddOutlinedIcon />}
              label="Add people"
              circled={false}
              onClick={() => setAddPeopleOpen(true)}
            />
          )}
        </Stack>
      ) : (
        // not shared yet: there is no bar, so the owner gets a button instead
        isOwner && (
          <Button
            variant="outlined"
            fullWidth
            startIcon={<PersonAddOutlinedIcon />}
            onClick={() => setAddPeopleOpen(true)}
          >
            Add people
          </Button>
        )
      )}

      <ItemInput onAdd={handleAdd} suggestions={suggestions} />

      {error && <Alert severity="error">{error}</Alert>}

      {items.length === 0 && (
        <Typography variant="body1" color="text.secondary">
          No items yet. Add your first one above.
        </Typography>
      )}

      {items.length > 0 && (
        <Stack
          direction="row"
          sx={{ justifyContent: "space-between", alignItems: "center" }}
        >
          <Typography variant="caption" color="text.secondary">
            Items ({items.length})
          </Typography>
          <Link
            component="button"
            type="button"
            variant="button"
            underline="hover"
            disabled={boughtCount === 0} // nothing checked: nothing to clear
            onClick={handleClearBought}
          >
            Clear bought
          </Link>
        </Stack>
      )}

      <List className="cards">
        {items.map((item) => (
          <ItemRow
            key={item.id}
            name={item.name}
            done={item.done}
            onToggle={(done) => handleToggle(item.id, done)}
            onDelete={() => handleDelete(item.id)}
            boughtBy={boughtByLabel(item)}
          />
        ))}
      </List>

      {/* Mounted only while open, so it always starts empty. */}
      {isOwner && addPeopleOpen && (
        <AddPeopleModal
          open
          onClose={() => setAddPeopleOpen(false)}
          listId={listId}
          memberIds={members.map((m) => m.userId)}
          onShared={handleShared}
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
