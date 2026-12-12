// The members page: loads the name, the owner and the members of one list,
// and has the actions on the members (remove one, remove all, leave).
import { useEffect, useState } from "react";
import { loadList } from "../services/listService";
import {
  getListMembers,
  removeMemberFromList,
  removeAllOtherMembers,
  leaveList,
} from "../services/memberService";

export function useMembers(listId) {
  const [listName, setListName] = useState("");
  const [ownerId, setOwnerId] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false); // a remove/leave request is running
  const [error, setError] = useState("");

  async function reload() {
    try {
      const [details, memberList] = await Promise.all([
        loadList(listId),
        getListMembers(listId),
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

  // load when the page opens
  useEffect(() => {
    async function load() {
      await reload();
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listId]);

  // ---- actions on the members: each returns true if it worked ----

  async function removeMember(member) {
    try {
      setSubmitting(true);
      await removeMemberFromList(listId, member.memberRecordId, member.userId);
      setMembers((prev) => prev.filter((m) => m.userId !== member.userId));
      return true;
    } catch (err) {
      setError(err.message || "Could not remove member.");
      return false;
    } finally {
      setSubmitting(false);
    }
  }

  async function removeAllMembers() {
    try {
      setSubmitting(true);
      await removeAllOtherMembers(listId);
      setMembers((prev) => prev.filter((m) => m.userId === ownerId));
      return true;
    } catch (err) {
      setError(err.message || "Could not remove members.");
      return false;
    } finally {
      setSubmitting(false);
    }
  }

  // a member (not the owner) leaves the list
  async function leave(currentUserId) {
    // my row in ListMember: leaveList needs it to delete it
    const me = members.find((m) => m.userId === currentUserId);
    try {
      setSubmitting(true);
      await leaveList(listId, me?.memberRecordId);
      return true;
    } catch (err) {
      setError(err.message || "Could not leave the list.");
      return false;
    } finally {
      setSubmitting(false);
    }
  }

  return {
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
  };
}
