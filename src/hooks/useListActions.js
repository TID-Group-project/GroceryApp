// The "⋯" menu of a list and its Rename / Delete / Leave actions, for the home screen.
// `setLists` is from useLists: it updates the lists on the screen after an action.
import { useState } from "react";
import { deleteList, renameList } from "../services/listService";
import { leaveList } from "../services/memberService";
import { LEAVE_LIST_TEXT } from "../components/list/messages";

export function useListActions(setLists) {
  // The "⋯" menu: the button it hangs on, and the list it belongs to.
  // The list is kept when the menu closes, so the menu does not change while it fades out.
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [menuList, setMenuList] = useState(null);

  // The pop-up for Rename / Delete / Leave. `action` stays after closing, for the same reason.
  const [action, setAction] = useState(null); // { type: "rename" | "delete" | "leave", list }
  const [actionOpen, setActionOpen] = useState(false);

  // Used by the Delete / Leave pop-up.
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState("");

  function openMenu(event, list) {
    setMenuAnchor(event.currentTarget);
    setMenuList(list);
  }

  function closeMenu() {
    setMenuAnchor(null);
  }

  // The user chose Rename, Delete or Leave: close the menu and open the pop-up.
  function startAction(type) {
    setMenuAnchor(null);
    setModalError("");
    setAction({ type, list: menuList });
    setActionOpen(true);
  }

  function closeAction() {
    setActionOpen(false);
  }

  // Delete or Leave, after the user confirms. Closes the pop-up.
  async function handleConfirm() {
    const { type, list } = action;
    setModalError("");

    try {
      setSaving(true);
      if (type === "delete") {
        await deleteList(list.id);
      } else {
        await leaveList(list.id, list.memberRecordId);
      }
      setLists((current) => current.filter((item) => item.id !== list.id));
      setActionOpen(false);
    } catch {
      setModalError(
        type === "delete"
          ? "Could not delete the list. Try again."
          : "Could not leave the list. Try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  // Rename: called by the name pop-up. If it throws, the pop-up shows the error.
  async function handleRename(name) {
    await renameList(action.list.id, name);
    setLists((current) =>
      current.map((list) =>
        list.id === action.list.id ? { ...list, name } : list,
      ),
    );
  }

  // Texts for the Delete / Leave pop-up
  const target = action?.list;
  const isDelete = action?.type === "delete";
  const people = target?.memberCount ?? 0;
  const confirm = {
    title: `${isDelete ? "Delete" : "Leave"} “${target?.name ?? ""}”?`,
    text: isDelete
      ? people > 0
        ? `This list is shared with ${people} ${people === 1 ? "person" : "people"}. Deleting it removes it and its items for everyone.`
        : "Deleting it removes the list and its items. This can't be undone."
      : LEAVE_LIST_TEXT,
    confirmLabel: isDelete ? "Delete" : "Leave",
    busyLabel: isDelete ? "Deleting…" : "Leaving…",
    color: isDelete ? "error" : "primary",
  };

  return {
    menuAnchor,
    menuList,
    openMenu,
    closeMenu,
    startAction,
    action,
    actionOpen,
    closeAction,
    saving,
    modalError,
    confirm,
    handleConfirm,
    handleRename,
  };
}
