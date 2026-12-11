// Loads one list: its items, its history and its members.
// On a shared list it loads the items again every 5 seconds (polling).
import { useEffect, useState } from "react";
import { loadList } from "../services/listService";
import { loadItems, loadHistory } from "../services/itemService";
import { getListMembers } from "../services/memberService";

export function useList(listId) {
  const [list, setList] = useState(null); // Parse List object
  const [listName, setListName] = useState(""); // shown in the title, changes on rename
  const [items, setItems] = useState([]); // items on the list
  const [history, setHistory] = useState([]); // every name used in THIS list
  const [members, setMembers] = useState([]); // people on this list (owner included)
  const [error, setError] = useState("");
  const isShared = members.length > 1; // owner + at least one other person

  // load the list, its items, its history and its members when the page opens
  useEffect(() => {
    async function load() {
      try {
        const loadedList = await loadList(listId);
        // the three requests run at the same time
        const [loadedItems, loadedHistory, loadedMembers] = await Promise.all([
          loadItems(loadedList),
          loadHistory(loadedList).catch(() => []), // no history is not a reason to fail
          getListMembers(listId).catch(() => []), // no members is not a reason to fail
        ]);
        setList(loadedList);
        setListName(loadedList.get("name"));
        setItems(loadedItems);
        setHistory(loadedHistory);
        setMembers(loadedMembers);
      } catch {
        // no such list, or its ACL does not let me read it
        setError("Could not load this list. Try again.");
      }
    }
    load();
  }, [listId]);

  // polling: on a shared list, load the items again every 5 seconds,
  // so changes made by other members appear without a reload
  useEffect(() => {
    if (!list || !isShared) return; // personal list: nobody else can change it

    const timer = setInterval(async () => {
      if (document.visibilityState !== "visible") return; // page not on screen: skip
      try {
        setItems(await loadItems(list));
      } catch {
        // ignore: we try again in 5 seconds
      }
    }, 5000);

    return () => clearInterval(timer); // stop when the user leaves the page
  }, [list, isShared]);

  // after sharing: load the list and the members again
  async function reloadSharing() {
    try {
      const [freshList, freshMembers] = await Promise.all([
        loadList(listId),
        getListMembers(listId),
      ]);
      setList(freshList);
      setMembers(freshMembers);
    } catch {
      setError("Could not refresh the list. Reload the page.");
    }
  }

  return {
    list,
    listName,
    setListName,
    items,
    setItems,
    history,
    setHistory,
    members,
    isShared,
    error,
    setError,
    reloadSharing,
  };
}
