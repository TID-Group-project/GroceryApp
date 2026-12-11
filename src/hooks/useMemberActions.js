// The actions of the members page: remove one member, remove all, leave.
// Holds which pop-up is open and whether a request is running.
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  removeMemberFromList,
  removeAllOtherMembers,
  leaveList,
} from "../services/memberService";

//   members / setMembers / ownerId / setError   from useMembers
export function useMemberActions({
  listId,
  currentUserId,
  ownerId,
  members,
  setMembers,
  setError,
}) {
  const navigate = useNavigate();

  const [memberToRemove, setMemberToRemove] = useState(null);
  const [confirmRemoveAllOpen, setConfirmRemoveAllOpen] = useState(false);
  const [confirmLeaveOpen, setConfirmLeaveOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleConfirmRemove() {
    if (!memberToRemove) return;
    try {
      setSubmitting(true);
      await removeMemberFromList(
        listId,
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
      await removeAllOtherMembers(listId);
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
    const me = members.find((m) => m.userId === currentUserId);
    try {
      setSubmitting(true);
      await leaveList(listId, me?.memberRecordId);
      navigate("/"); // the list is not mine anymore: I cannot open it
    } catch (err) {
      setConfirmLeaveOpen(false);
      setError(err.message || "Could not leave the list.");
    } finally {
      setSubmitting(false);
    }
  }

  return {
    memberToRemove,
    setMemberToRemove,
    confirmRemoveAllOpen,
    setConfirmRemoveAllOpen,
    confirmLeaveOpen,
    setConfirmLeaveOpen,
    submitting,
    handleConfirmRemove,
    handleConfirmRemoveAll,
    handleConfirmLeave,
  };
}
