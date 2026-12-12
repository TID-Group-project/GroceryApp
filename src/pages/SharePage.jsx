// Members page. Shows who is on a list. The owner can add and remove people;
// the other members can leave the list.
import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import Button from "../components/common/Button";
import ConfirmModal from "../components/common/ConfirmModal";
import PageStatus from "../components/common/PageStatus";
import TopBar from "../components/common/TopBar";
import AddPeopleModal from "../components/list/sharing/AddPeopleModal";
import AddPeopleButton from "../components/list/sharing/AddPeopleButton";
import MemberList from "../components/list/sharing/MemberList";
import { LEAVE_LIST_TEXT } from "../components/list/messages";
import { getCurrentUser } from "../services/authService";
import { useMembers } from "../hooks/useMembers";

export default function SharePage({ listId: propListId }) {
  const { listId: paramListId } = useParams();
  const navigate = useNavigate();
  const activeListId = propListId || paramListId;
  const currentUser = getCurrentUser();

  const {
    listName,
    ownerId,
    members,
    loading,
    submitting,
    error,
    reload,
    removeMember,
    removeAllMembers,
    leave,
  } = useMembers(activeListId);

  // Which pop-up is open
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState(null);
  const [confirmRemoveAllOpen, setConfirmRemoveAllOpen] = useState(false);
  const [confirmLeaveOpen, setConfirmLeaveOpen] = useState(false);

  // the pop-up closes only if the action worked; otherwise the error shows on the page
  async function confirmRemove() {
    if (await removeMember(memberToRemove)) setMemberToRemove(null);
  }

  async function confirmRemoveAll() {
    if (await removeAllMembers()) setConfirmRemoveAllOpen(false);
  }

  async function confirmLeave() {
    if (await leave(currentUser?.id)) {
      navigate("/"); // the list is not mine anymore: I cannot open it
    } else {
      setConfirmLeaveOpen(false);
    }
  }

  const isOwner = Boolean(currentUser?.id && currentUser.id === ownerId);
  const hasOtherMembers = members.some((m) => m.userId !== ownerId);

  return (
    <Container>
      <TopBar
        onBack={() => navigate(`/lists/${activeListId}`)}
        onHome={() => navigate("/")}
      />

      <Typography variant="h2">List Members ({members.length})</Typography>

      <PageStatus error={error} />

      {/* Add People Button (owner only) */}
      {isOwner && <AddPeopleButton onClick={() => setAddModalOpen(true)} />}

      <MemberList
        members={members}
        loading={loading}
        currentUserId={currentUser?.id}
        isOwner={isOwner}
        onRemove={setMemberToRemove}
      />

      {/* Bottom Action: Remove all other members (owner only) */}
      {isOwner && hasOtherMembers && (
        <Button
          variant="outlined"
          color="error"
          fullWidth
          disabled={submitting}
          onClick={() => setConfirmRemoveAllOpen(true)}
        >
          Remove all members
        </Button>
      )}

      {/* Bottom Action: leave the list (members only) */}
      {!isOwner && !loading && (
        <Button
          variant="outlined"
          fullWidth
          startIcon={<LogoutOutlinedIcon />}
          disabled={submitting}
          onClick={() => setConfirmLeaveOpen(true)}
        >
          Leave list
        </Button>
      )}

      {/* Mounted only while open, so it always starts empty */}
      {isOwner && addModalOpen && (
        <AddPeopleModal
          open={addModalOpen}
          onClose={() => setAddModalOpen(false)}
          listId={activeListId}
          memberIds={members.map((m) => m.userId)}
          onShared={reload}
        />
      )}

      {/* Remove one member */}
      <ConfirmModal
        open={Boolean(memberToRemove)}
        onClose={() => setMemberToRemove(null)}
        title={`Remove ${memberToRemove?.username ?? ""}?`}
        text={`${memberToRemove?.username ?? ""} won't see or edit "${listName}".`}
        confirmLabel="Remove"
        busyLabel="Removing..."
        saving={submitting}
        onConfirm={confirmRemove}
      />

      {/* Remove everyone except the owner */}
      <ConfirmModal
        open={confirmRemoveAllOpen}
        onClose={() => setConfirmRemoveAllOpen(false)}
        title="Remove everyone else?"
        text={`All other members won't see or edit "${listName}". You will remain the owner.`}
        confirmLabel="Remove all"
        busyLabel="Removing..."
        saving={submitting}
        onConfirm={confirmRemoveAll}
      />

      {/* Leave the list (members only) */}
      <ConfirmModal
        open={confirmLeaveOpen}
        onClose={() => setConfirmLeaveOpen(false)}
        title={`Leave "${listName}"?`}
        text={LEAVE_LIST_TEXT}
        confirmLabel="Leave"
        busyLabel="Leaving…"
        color="primary"
        saving={submitting}
        onConfirm={confirmLeave}
      />
    </Container>
  );
}
