// The home screen: loads all the lists of the user (their own and the ones shared
// with them), and has the actions on them (create, rename, delete or leave).
// The actions throw if they fail, so the pop-up that called them can show the error.
import { useEffect, useState } from "react";
import {
  loadAllUserLists,
  addList,
  renameList,
  deleteList,
} from "../services/listService";
import { leaveList } from "../services/memberService";

export function useLists() {
  const [lists, setLists] = useState([]); // plain objects from loadAllUserLists
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // load once, when the page opens
  useEffect(() => {
    async function load() {
      try {
        setLists(await loadAllUserLists());
      } catch {
        setError("Could not load your lists. Try again.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // ---- actions on the lists ----

  async function createList(name) {
    const newList = await addList(name);
    setLists((current) => [newList, ...current]); // newest list on top
  }

  async function rename(list, name) {
    await renameList(list.id, name);
    setLists((current) =>
      current.map((l) => (l.id === list.id ? { ...l, name } : l)),
    );
  }

  // the owner deletes the list; a member leaves it. Either way it leaves my home screen.
  async function deleteOrLeave(list) {
    if (list.isOwner) {
      await deleteList(list.id);
    } else {
      await leaveList(list.id, list.memberRecordId);
    }
    setLists((current) => current.filter((l) => l.id !== list.id));
  }

  return { lists, loading, error, createList, rename, deleteOrLeave };
}
