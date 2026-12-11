import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import Button from "../components/common/Button";
import PageStatus from "../components/common/PageStatus";
import TopBar from "../components/common/TopBar";
import AddPeopleModal from "../components/list/AddPeopleModal";
import AddPeopleButton from "../components/list/sharing/AddPeopleButton";
import MemberList from "../components/list/sharing/MemberList";
import MemberActionModals from "../components/list/sharing/MemberActionModals";
import { getCurrentUser } from "../services/authService";
import { useMembers } from "../hooks/useMembers";
import { useMemberActions } from "../hooks/useMemberActions";

export default function SharePage({ listId: propListId }) {
  const { listId: paramListId } = useParams();
  const navigate = useNavigate();
  const activeListId = propListId || paramListId;
  const currentUser = getCurrentUser();

  const {
    listName,
    ownerId,
    members,
    setMembers,
    loading,
    error,
    setError,
    reload,
  } = useMembers(activeListId);

  const [addModalOpen, setAddModalOpen] = useState(false);

  const memberActions = useMemberActions({
    listId: activeListId,
    currentUserId: currentUser?.id,
    ownerId,
    members,
    setMembers,
    setError,
  });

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
        onRemove={memberActions.setMemberToRemove}
      />

      {/* Bottom Action: Remove all other members (owner only) */}
      {isOwner && hasOtherMembers && (
        <Button
          variant="outlined"
          color="error"
          fullWidth
          disabled={memberActions.submitting}
          onClick={() => memberActions.setConfirmRemoveAllOpen(true)}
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
          disabled={memberActions.submitting}
          onClick={() => memberActions.setConfirmLeaveOpen(true)}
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

      <MemberActionModals listName={listName} actions={memberActions} />
    </Container>
  );
}
