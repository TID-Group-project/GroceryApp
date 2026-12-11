import Parse from "./backend.js";
import { findAll } from "./queryHelpers.js";

const Item = Parse.Object.extend("Item");
const List = Parse.Object.extend("List");

// a row from the database, as the components want to see it
function toItem(item) {
  const checker = item.get("checkedBy"); // the user who checked it, if any
  return {
    id: item.id,
    name: item.get("name"),
    done: item.get("done"),
    checkedById: checker?.id ?? "",
    checkedByName: checker?.get("username") ?? "",
  };
}

// two item names are the same, whatever the case
export function sameName(a, b) {
  return (a ?? "").toLowerCase() === (b ?? "").toLowerCase();
}

// every row of this list, deleted ones too, oldest first
export function loadAllItems(list) {
  return findAll(
    new Parse.Query(Item).equalTo("list", list).ascending("createdAt"),
  );
}

// the items that are on the list (the deleted ones are not)
export async function loadItems(listId) {
  const results = await findAll(
    new Parse.Query(Item)
      .equalTo("list", List.createWithoutData(listId))
      .notEqualTo("deleted", true) // also matches old rows with no value
      .include("checkedBy") // so we also get the name of who checked it
      .ascending("createdAt"),
  );

  return results.map(toItem);
}

// names of every item ever added to THIS list, deleted ones too,
// newest first, without repeated names
export async function loadHistory(listId) {
  const list = List.createWithoutData(listId);
  const results = (await loadAllItems(list)).reverse(); // newest first

  const names = [];
  for (const item of results) {
    const name = item.get("name");
    if (!names.some((n) => sameName(n, name))) names.push(name);
  }
  return names;
}

export async function addItem(listId, name) {
  // load the list now, so the new item copies the members it has NOW, not when the page opened
  const list = await new Parse.Query(List).get(listId);
  const rows = await loadAllItems(list);
  const matches = rows.filter((row) => sameName(row.get("name"), name));
  // if there are several, prefer the one that is still on the list
  const existing = matches.find((row) => !row.get("deleted")) ?? matches[0];

  // this list already had this name: bring that row back, do not make a new one
  if (existing) {
    existing.set("done", false);
    existing.set("deleted", false);
    existing.unset("checkedBy");
    return toItem(await existing.save());
  }

  const item = new Item();
  item.set("name", name);
  item.set("done", false);
  item.set("deleted", false);
  item.set("list", list);

  // the item follows its list: whoever may use the list may use the item
  const acl = list.getACL();
  if (acl) item.setACL(acl);

  return toItem(await item.save());
}

// check or uncheck an item, and remember who checked it
export async function setDone(id, done) {
  const item = Item.createWithoutData(id);
  item.set("done", done);
  if (done) {
    item.set("checkedBy", Parse.User.current());
  } else {
    item.unset("checkedBy");
  }
  await item.save();
}

// mark items as deleted (one or many, in one request):
// they leave the list, but they stay in the database, so their names stay in the history
export async function deleteItems(ids) {
  const items = ids.map((id) => {
    const item = Item.createWithoutData(id);
    item.set("deleted", true);
    return item;
  });
  await Parse.Object.saveAll(items);
}

// replace the item if it is already there, else add it at the bottom
export function putItem(items, item) {
  return items.some((i) => i.id === item.id)
    ? items.map((i) => (i.id === item.id ? item : i))
    : [...items, item];
}

// add the name to the front of the history, unless it is there already
export function rememberName(history, name) {
  return history.some((n) => sameName(n, name)) ? history : [name, ...history];
}
