// Loads one list: its items, its history and its members,
// and has the actions on the items (add, delete, clear bought, check).
// On a shared list it loads the items again every 5 seconds (polling).
import { useEffect, useState } from "react";
import { loadList } from "../services/listService";
import {
  loadItems,
  loadHistory,
  addItem,
  deleteItems,
  setDone,
  sameName,
} from "../services/itemService";
import { getListMembers } from "../services/memberService";
import { getCurrentUser } from "../services/authService";

// Two small helpers for the arrays in this hook. They only change data in memory,
// so they live here and not in itemService (which talks to Back4App).

// put the item in the list: replace it if it is already there, else add it at the bottom
function putItem(items, item) {
  return items.some((i) => i.id === item.id)
    ? items.map((i) => (i.id === item.id ? item : i))
    : [...items, item];
}

// add the name to the front of the history, unless it is there already (any case)
function rememberName(history, name) {
  return history.some((n) => sameName(n, name)) ? history : [name, ...history];
}

export function useList(listId) {
  const [list, setList] = useState(null); // { id, name, ownerId }
  const [listName, setListName] = useState(""); // shown in the title, changes on rename
  const [items, setItems] = useState([]); // items on the list
  const [history, setHistory] = useState([]); // every name used in THIS list
  const [members, setMembers] = useState([]); // people on this list (owner included)
  const [error, setError] = useState("");
  const isShared = members.length > 1; // owner + at least one other person

  const currentUser = getCurrentUser(); // { id, username }
  const isOwner = list?.ownerId === currentUser?.id;

  // load the list, its items, its history and its members when the page opens
  useEffect(() => {
    async function load() {
      try {
        const loadedList = await loadList(listId);
        // the three requests run at the same time
        const [loadedItems, loadedHistory, loadedMembers] = await Promise.all([
          loadItems(listId),
          loadHistory(listId).catch(() => []), // no history is not a reason to fail
          getListMembers(listId).catch(() => []), // no members is not a reason to fail
        ]);
        setList(loadedList);
        setListName(loadedList.name);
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
        setItems(await loadItems(listId));
      } catch {
        // ignore: we try again in 5 seconds
      }
    }, 5000);

    return () => clearInterval(timer); // stop when the user leaves the page
  }, [list, isShared, listId]);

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

  // ---- actions on the items ----

  async function handleAdd(name) {
    setError("");
    try {
      const item = await addItem(listId, name);
      setItems((current) => putItem(current, item));
      setHistory((current) => rememberName(current, name));
    } catch {
      setError("Could not add the item. Try again.");
    }
  }

  async function handleDelete(id) {
    setError("");
    const removed = items.find((item) => item.id === id);
    setItems((current) => current.filter((item) => item.id !== id));
    try {
      await deleteItems([id]); // one item: a list with one id
    } catch {
      setItems((current) => putItem(current, removed)); // put back only this item
      setError("Could not delete the item. Try again.");
    }
  }

  // remove all the checked items at once
  async function handleClearBought() {
    setError("");
    const removed = items.filter((item) => item.done);
    if (removed.length === 0) return;

    setItems((current) => current.filter((item) => !item.done));
    try {
      await deleteItems(removed.map((item) => item.id));
    } catch {
      setItems((current) => [...current, ...removed]); // put back only these items
      setError("Could not clear the bought items. Try again.");
    }
  }

  async function handleToggle(id, done) {
    setError("");
    const before = items.find((item) => item.id === id);

    // show the change at once, then save it
    setItems((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              done,
              checkedById: done ? (currentUser?.id ?? "") : "",
              checkedByName: done ? (currentUser?.username ?? "") : "",
            }
          : item,
      ),
    );

    try {
      await setDone(id, done);
    } catch {
      // put back only this item as it was
      setItems((current) =>
        current.map((item) => (item.id === id ? before : item)),
      );
      setError("Could not update the item. Try again.");
    }
  }

  // ---- values the page shows ----

  // suggest the names of this list that are not on the list now
  // (an item on the list is not suggested, whether it is checked or not)
  const suggestions = history.filter(
    (name) => !items.some((item) => sameName(item.name, name)),
  );

  // show who bought an item only on a shared list
  function boughtByLabel(item) {
    if (!isShared || !item.done) return "";
    return item.checkedById === currentUser?.id ? "You" : item.checkedByName;
  }

  return {
    list,
    listName,
    setListName,
    items,
    suggestions,
    members,
    isShared,
    isOwner,
    currentUser,
    error,
    boughtByLabel,
    handleAdd,
    handleDelete,
    handleClearBought,
    handleToggle,
    reloadSharing,
  };
}
