// List screen. Shows the items of one list, and lets the user add, check off,
// delete items and rename the list.
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Container from "@mui/material/Container";
import { renameList } from "../services/listService";
import { useList } from "../hooks/useList";
import PageStatus from "../components/common/PageStatus";
import TopBar from "../components/common/TopBar";
import ListHeader from "../components/list/ListHeader";
import ListNameModal from "../components/list/ListNameModal";
import AddPeopleModal from "../components/list/sharing/AddPeopleModal";
import ItemInput from "../components/list/items/ItemInput";
import ItemSection from "../components/list/items/ItemSection";
import SharingRow from "../components/list/sharing/SharingRow";

function ListPage() {
  const navigate = useNavigate();
  const { listId } = useParams(); // from the address: /lists/:listId

  const {
    list,
    listName,
    setListName,
    items,
    suggestions,
    members,
    isOwner,
    currentUser,
    error,
    boughtByLabel,
    handleAdd,
    handleDelete,
    handleClearBought,
    handleToggle,
    reloadSharing,
  } = useList(listId);
  const [renameOpen, setRenameOpen] = useState(false);
  const [addPeopleOpen, setAddPeopleOpen] = useState(false);

  if (!list) {
    return (
      <Container>
        <PageStatus loading error={error} />
      </Container>
    );
  }

  return (
    <Container>
      <TopBar onBack={() => navigate("/")} />

      <ListHeader name={listName} onEdit={() => setRenameOpen(true)} />

      <SharingRow
        members={members}
        currentUserId={currentUser?.id}
        isOwner={isOwner}
        onOpenMembers={() => navigate(`/lists/${listId}/share`)}
        onAddPeople={() => setAddPeopleOpen(true)}
      />

      <ItemInput onAdd={handleAdd} suggestions={suggestions} />

      <PageStatus error={error} />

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
