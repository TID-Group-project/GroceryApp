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
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import Button from "../components/common/Button";
import LabeledIconButton from "../components/common/LabeledIconButton";
import ConfirmModal from "../components/common/ConfirmModal";
import AddPeopleModal from "../components/list/AddPeopleModal";
import { getCurrentUser } from "../services/authService";
import {
  getListDetails,
  getListMembers,
  removeMemberFromList,
  removeAllOtherMembers,
  leaveList,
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
  const [confirmLeaveOpen, setConfirmLeaveOpen] = useState(false);

  // Used by the confirm pop-ups
  const [submitting, setSubmitting] = useState(false);

  async function loadPageData() {
    try {
      const [details, memberList] = await Promise.all([
        getListDetails(activeListId),
        getListMembers(activeListId),
      ]);
      setError(""); // data arrived: remove any old error
      setListName(details.name);
      setOwnerId(details.ownerId);
      setMembers(memberList);
    } catch (err) {
      setError(err.message || "Could not load list members.");
    } finally {
      setLoading(false);
    }
  }

  // load the list name and the members when the page opens
  useEffect(() => {
    async function load() {
      await loadPageData();
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  // a member (not the owner) leaves the list, then goes back to the home screen
  async function handleConfirmLeave() {
    // my row in ListMember: leaveList needs it to delete it
    const me = members.find((m) => m.userId === currentUser?.id);
    try {
      setSubmitting(true);
      await leaveList(activeListId, me?.memberRecordId);
      navigate("/"); // the list is not mine anymore: I cannot open it
    } catch (err) {
      setConfirmLeaveOpen(false);
      setError(err.message || "Could not leave the list.");
    } finally {
      setSubmitting(false);
    }
  }

  const isOwner = Boolean(currentUser?.id && currentUser.id === ownerId);
  const hasOtherMembers = members.some((m) => m.userId !== ownerId);

  return (
    <Container>
      {/* Top Navigation */}
      <Stack
        direction="row"
        sx={{ justifyContent: "space-between", alignItems: "center" }}
      >
        <LabeledIconButton
          icon={<ArrowBackIcon />}
          label="Back"
          onClick={() => navigate(`/lists/${activeListId}`)}
        />
        <LabeledIconButton
          icon={<HomeOutlinedIcon />}
          label="Home"
          onClick={() => navigate(`/`)}
        />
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
      <List className="cards">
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

      {/* Leave the list (members only) */}
      <ConfirmModal
        open={confirmLeaveOpen}
        onClose={() => setConfirmLeaveOpen(false)}
        title={`Leave "${listName}"?`}
        text="You won't see or edit this list anymore. The other members keep it."
        confirmLabel="Leave"
        busyLabel="Leaving…"
        color="primary"
        saving={submitting}
        onConfirm={handleConfirmLeave}
      />
    </Container>
  );
}
