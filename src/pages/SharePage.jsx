import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Chip from "@mui/material/Chip";
import Alert from "@mui/material/Alert";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PersonAddOutlinedIcon from "@mui/icons-material/PersonAddOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";

import Button from "../components/common/Button";
import ConfirmModal from "../components/common/ConfirmModal";
import AddPeopleModal from "../components/list/AddPeopleModal";
import { getCurrentUser } from "../services/authService";
import {
  getListDetails,
  getListMembers,
  removeMemberFromList,
  removeAllOtherMembers,
} from "../services/memberService";

export default function SharePage({ listId: propListId }) {
  const { listId: paramListId } = useParams();
  const navigate = useNavigate();
  const activeListId = propListId || paramListId;
  const currentUser = getCurrentUser();

  const [listName, setListName] = useState("");
  const [ownerId, setOwnerId] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Which pop-ups are open
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState(null);
  const [confirmRemoveAllOpen, setConfirmRemoveAllOpen] = useState(false);

  // Used by the two confirm pop-ups
  const [submitting, setSubmitting] = useState(false);

  async function loadPageData() {
    try {
      setLoading(true);
      setError("");
      const [details, memberList] = await Promise.all([
        getListDetails(activeListId),
        getListMembers(activeListId),
      ]);
      setListName(details.name);
      setOwnerId(details.ownerId);
      setMembers(memberList);
    } catch (err) {
      setError(err.message || "Could not load list members.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPageData();
  }, [activeListId]);

  async function handleConfirmRemove() {
    if (!memberToRemove) return;
    try {
      setSubmitting(true);
      await removeMemberFromList(
        activeListId,
        memberToRemove.memberRecordId,
        memberToRemove.userId,
      );
      setMembers((prev) =>
        prev.filter((m) => m.userId !== memberToRemove.userId),
      );
      setMemberToRemove(null);
    } catch (err) {
      setError(err.message || "Could not remove member.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirmRemoveAll() {
    try {
      setSubmitting(true);
      await removeAllOtherMembers(activeListId);
      setMembers((prev) => prev.filter((m) => m.userId === ownerId));
      setConfirmRemoveAllOpen(false);
    } catch (err) {
      setError(err.message || "Could not remove members.");
    } finally {
      setSubmitting(false);
    }
  }

  const isOwner = Boolean(currentUser?.id && currentUser.id === ownerId);
  const hasOtherMembers = members.some((m) => m.userId !== ownerId);

  return (
    <Container>
      {/* Top Navigation: Home on the left, Back to list on the right */}
      <Stack
        direction="row"
        sx={{ justifyContent: "space-between", alignItems: "center" }}
      >
        <IconButton aria-label="Go to home" onClick={() => navigate("/")}>
          <HomeOutlinedIcon />
        </IconButton>
        <IconButton
          aria-label="Back to list"
          onClick={() => navigate(`/lists/${activeListId}`)}
        >
          <ArrowBackIcon />
        </IconButton>
      </Stack>

      <Typography variant="h2">List Members ({members.length})</Typography>

      {error && <Alert severity="error">{error}</Alert>}

      {/* Add People Button (owner only) */}
      {isOwner && (
        <Button
          variant="outlined"
          fullWidth
          startIcon={<PersonAddOutlinedIcon />}
          onClick={() => setAddModalOpen(true)}
        >
          Add people
        </Button>
      )}

      {/* Current Members List */}
      <List>
        {loading ? (
          <ListItem>
            <ListItemText primary="Loading members..." />
          </ListItem>
        ) : (
          members.map((member) => {
            const isYou = currentUser?.id === member.userId;
            return (
              <ListItem
                key={member.userId}
                secondaryAction={
                  isOwner &&
                  !isYou && (
                    <IconButton
                      edge="end"
                      aria-label={`Remove ${member.username}`}
                      onClick={() => setMemberToRemove(member)}
                    >
                      <DeleteOutlineIcon />
                    </IconButton>
                  )
                }
              >
                <ListItemIcon>
                  <PersonOutlineIcon />
                </ListItemIcon>
                <ListItemText
                  primary={
                    <>
                      {isYou ? "You" : member.username}
                      {member.isOwner && <Chip label="Admin" size="small" />}
                    </>
                  }
                  slotProps={{ primary: { variant: "h4" } }}
                />
              </ListItem>
            );
          })
        )}
      </List>

      {/* Bottom Action: Remove all other members (owner only) */}
      {isOwner && (
        <Button
          variant="outlined"
          color="error"
          fullWidth
          disabled={submitting || !hasOtherMembers}
          onClick={() => setConfirmRemoveAllOpen(true)}
        >
          Remove all members
        </Button>
      )}

      {/* Search & select people to share with (owner only) */}
      {isOwner && (
        <AddPeopleModal
          open={addModalOpen}
          onClose={() => setAddModalOpen(false)}
          listId={activeListId}
          memberIds={members.map((m) => m.userId)}
          onShared={loadPageData}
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
        onConfirm={handleConfirmRemove}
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
        onConfirm={handleConfirmRemoveAll}
      />
    </Container>
  );
}
