// Loads the name, the owner and the members of one list, for the members page.
import { useEffect, useState } from "react";
import { getListDetails } from "../services/listService";
import { getListMembers } from "../services/memberService";

export function useMembers(listId) {
  const [listName, setListName] = useState("");
  const [ownerId, setOwnerId] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function reload() {
    try {
      const [details, memberList] = await Promise.all([
        getListDetails(listId),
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

  return {
    listName,
    ownerId,
    members,
    setMembers,
    loading,
    error,
    setError,
    reload,
  };
}
