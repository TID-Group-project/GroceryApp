// The three confirm pop-ups of the members page: remove one, remove all, leave.
// `actions` is what useMemberActions returns.
import ConfirmModal from "../../common/ConfirmModal";
import { LEAVE_LIST_TEXT } from "../messages";

function MemberActionModals({ listName, actions }) {
  const {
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
  } = actions;

  return (
    <>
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
        text={LEAVE_LIST_TEXT}
        confirmLabel="Leave"
        busyLabel="Leaving…"
        color="primary"
        saving={submitting}
        onConfirm={handleConfirmLeave}
      />
    </>
  );
}

export default MemberActionModals;
