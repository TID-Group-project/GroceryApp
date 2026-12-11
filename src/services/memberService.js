// The only file that talks to Parse about list members and sharing.
import Parse from "./backend";
import { findAll } from "./queryHelpers.js";
import { loadAllItems } from "./itemService.js";

const List = Parse.Object.extend("List");
const ListMember = Parse.Object.extend("ListMember");

// Fetches all current members of a list (owner + shared members)
export async function getListMembers(listId) {
  const listPointer = List.createWithoutData(listId);

  // 1. Fetch the list to get its owner
  const listQuery = new Parse.Query(List);
  listQuery.include("owner");
  const list = await listQuery.get(listId);
  const owner = list.get("owner");

  // 2. Fetch all ListMember rows for this list
  const rows = await findAll(
    new Parse.Query(ListMember)
      .equalTo("list", listPointer)
      .include("user")
      .ascending("createdAt"),
  );

  const members = [];

  // Ensure owner appears first
  if (owner) {
    const ownerRow = rows.find((r) => r.get("user")?.id === owner.id);
    members.push({
      memberRecordId: ownerRow ? ownerRow.id : null,
      userId: owner.id,
      username: owner.get("username"),
      isOwner: true,
    });
  }

  // Add remaining shared members
  for (const row of rows) {
    const user = row.get("user");
    if (user && user.id !== owner?.id) {
      members.push({
        memberRecordId: row.id,
        userId: user.id,
        username: user.get("username"),
        isOwner: false,
      });
    }
  }

  return members;
}

// Puts this ACL on the list and all its items, then saves everything
async function saveListAcl(list, acl, extraObjects = []) {
  const items = await loadAllItems(list);
  if (acl) {
    list.setACL(acl);
    items.forEach((item) => item.setACL(acl));
  }
  await Parse.Object.saveAll([list, ...items, ...extraObjects]);
}

// findAll fetches every page, so lists with more than 100 (or 1000) rows are fully updated.
export async function addMembersToList(listId, selectedUsers) {
  const currentUser = Parse.User.current();
  const list = await new Parse.Query(List).get(listId);
  const owner = list.get("owner");

  if (!currentUser || owner?.id !== currentUser.id) {
    throw new Error("Only the list owner can add members.");
  }

  const existingRows = await findAll(
    new Parse.Query(ListMember).equalTo("list", list).ascending("createdAt"),
  );

  const existingMemberIds = new Set(
    existingRows.map((r) => r.get("user")?.id).filter(Boolean),
  );
  if (owner?.id) existingMemberIds.add(owner.id);

  const listAcl = list.getACL() ?? new Parse.ACL(currentUser);
  const objectsToSave = [];

  for (const friend of selectedUsers) {
    if (existingMemberIds.has(friend.id)) continue;

    const friendPointer = Parse.User.createWithoutData(friend.id);

    // Grant read & write access on the list and all its items
    listAcl.setReadAccess(friend.id, true);
    listAcl.setWriteAccess(friend.id, true);

    // Create ListMember row with owner + member access
    const member = new ListMember();
    member.set("list", list);
    member.set("user", friendPointer);

    const memberAcl = new Parse.ACL(owner);
    memberAcl.setReadAccess(friend.id, true);
    memberAcl.setWriteAccess(friend.id, true);
    memberAcl.setPublicReadAccess(true);
    member.setACL(memberAcl);

    objectsToSave.push(member);
    existingMemberIds.add(friend.id);
  }

  if (objectsToSave.length === 0) return;

  await saveListAcl(list, listAcl, objectsToSave);
}

// Removes a single member from the list and revokes their ACL access
export async function removeMemberFromList(listId, memberRecordId, userId) {
  const list = await new Parse.Query(List).get(listId);
  // Revoke read & write access
  const listAcl = list.getACL();
  if (listAcl) {
    listAcl.setReadAccess(userId, false);
    listAcl.setWriteAccess(userId, false);
  }
  await saveListAcl(list, listAcl);

  if (memberRecordId) {
    const memberRecord = ListMember.createWithoutData(memberRecordId);
    await memberRecord.destroy();
  }
}
// A member leaves a list: the same as being removed, but for yourself.
export async function leaveList(listId, memberRecordId) {
  await removeMemberFromList(listId, memberRecordId, Parse.User.current().id);
}

// Removes all shared members from the list and revokes their ACL access, keeping the owner intact
export async function removeAllOtherMembers(listId) {
  const list = await new Parse.Query(List).get(listId);
  const ownerId = list.get("owner")?.id;
  const memberRows = await findAll(
    new Parse.Query(ListMember).equalTo("list", list).ascending("createdAt"),
  );

  const rowsToDestroy = [];
  const listAcl = list.getACL();

  for (const row of memberRows) {
    const memberUserId = row.get("user")?.id;
    if (memberUserId && memberUserId !== ownerId) {
      if (listAcl) {
        listAcl.setReadAccess(memberUserId, false);
        listAcl.setWriteAccess(memberUserId, false);
      }
      rowsToDestroy.push(row);
    }
  }

  await saveListAcl(list, listAcl);

  if (rowsToDestroy.length > 0) {
    await Parse.Object.destroyAll(rowsToDestroy);
  }
}
