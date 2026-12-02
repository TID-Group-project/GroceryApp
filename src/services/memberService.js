// The only file that talks to Parse about list members and sharing.
import Parse from "./backend";

const List = Parse.Object.extend("List");
const Item = Parse.Object.extend("Item");
const ListMember = Parse.Object.extend("ListMember");

// Fetches the list's title and owner ID
export async function getListDetails(listId) {
  const query = new Parse.Query(List);
  const list = await query.get(listId);
  return {
    id: list.id,
    name: list.get("name"),
    ownerId: list.get("owner")?.id ?? null,
  };
}

// Fetches all current members of a list (owner + shared members)
export async function getListMembers(listId) {
  const listPointer = List.createWithoutData(listId);

  // 1. Fetch the list to get its owner
  const listQuery = new Parse.Query(List);
  listQuery.include("owner");
  const list = await listQuery.get(listId);
  const owner = list.get("owner");

  // 2. Fetch all ListMember rows for this list
  const memberQuery = new Parse.Query(ListMember);
  memberQuery.equalTo("list", listPointer);
  memberQuery.include("user");
  const rows = await memberQuery.find();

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

// Fetches all registered users who are not already members of this list
export async function getAvailableUsers(existingUserIds = []) {
  const query = new Parse.Query(Parse.User);
  query.ascending("username");
  if (existingUserIds.length > 0) {
    query.notContainedIn("objectId", existingUserIds);
  }
  const users = await query.find();
  return users
    .map((u) => ({
      id: u.id,
      username: u.get("username"),
    }))
    .sort((a, b) => a.username.localeCompare(b.username));
}

// Shares the list with an array of selected users ({ id, username }) — owner only
// limit(1000): without it, Parse returns only the first 100 rows.
// Items are never really deleted (we only mark them as deleted),
// so an old list can have more than 100, and the others would keep the old permissions.
export async function addMembersToList(listId, selectedUsers) {
  const currentUser = Parse.User.current();
  const list = await new Parse.Query(List).get(listId);
  const owner = list.get("owner");

  if (!currentUser || owner?.id !== currentUser.id) {
    throw new Error("Only the list owner can add members.");
  }

  const [items, existingRows] = await Promise.all([
    new Parse.Query(Item).equalTo("list", list).limit(1000).find(),
    new Parse.Query(ListMember).equalTo("list", list).find(),
  ]);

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
    memberAcl.setPublicReadAccess(true); // every member must see who is on the list
    memberAcl.setWriteAccess(friend.id, true);
    member.setACL(memberAcl);

    objectsToSave.push(member);
    existingMemberIds.add(friend.id);
  }

  if (objectsToSave.length === 0) return;

  list.setACL(listAcl);
  items.forEach((item) => item.setACL(listAcl));

  // fix the rows created before: every member must be able to read them
  existingRows.forEach((row) => {
    const acl = row.getACL();
    if (acl) {
      acl.setPublicReadAccess(true);
      row.setACL(acl);
    }
  });
  await Parse.Object.saveAll([
    list,
    ...items,
    ...existingRows,
    ...objectsToSave,
  ]);
}

// Removes a single member from the list and revokes their ACL access
export async function removeMemberFromList(listId, memberRecordId, userId) {
  const list = await new Parse.Query(List).get(listId);
  const items = await new Parse.Query(Item)
    .equalTo("list", list)
    .limit(1000)
    .find();

  // Revoke read & write access
  const listAcl = list.getACL();
  if (listAcl) {
    listAcl.setReadAccess(userId, false);
    listAcl.setWriteAccess(userId, false);
    list.setACL(listAcl);
    items.forEach((item) => item.setACL(listAcl));
  }

  await Parse.Object.saveAll([list, ...items]);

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
  const items = await new Parse.Query(Item)
    .equalTo("list", list)
    .limit(1000)
    .find();
  const memberRows = await new Parse.Query(ListMember)
    .equalTo("list", list)
    .find();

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

  if (listAcl) {
    list.setACL(listAcl);
    items.forEach((item) => item.setACL(listAcl));
  }

  await Parse.Object.saveAll([list, ...items]);

  if (rowsToDestroy.length > 0) {
    await Parse.Object.destroyAll(rowsToDestroy);
  }
}
