import Parse from "./backend.js";

const Item = Parse.Object.extend("Item");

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

// the items that are on the list (the deleted ones are not)
export async function loadItems(list) {
  const results = await new Parse.Query(Item)
    .equalTo("list", list)
    .notEqualTo("deleted", true) // also matches old rows with no value
    .include("checkedBy") // so we also get the name of who checked it
    .ascending("createdAt")
    .find();

  return results.map(toItem);
}

// names of every item ever added to THIS list, deleted ones too,
// newest first, without repeated names
export async function loadHistory(list) {
  const results = await new Parse.Query(Item)
    .equalTo("list", list)
    .descending("createdAt")
    .limit(1000) // Parse returns only 100 rows by default
    .find();

  const seen = new Set();
  const names = [];
  for (const item of results) {
    const name = item.get("name");
    const key = name.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      names.push(name);
    }
  }
  return names;
}

export async function addItem(list, name) {
  // reload the list: its members may have changed since the page opened,
  // and the new item must get the permissions of the list as it is now
  await list.fetch();
  // look at the rows this list already has, and compare the names
  // without caring about capital letters
  const rows = await new Parse.Query(Item)
    .equalTo("list", list)
    .limit(1000)
    .find();

  const sameName = rows.filter(
    (row) => (row.get("name") ?? "").toLowerCase() === name.toLowerCase(),
  );
  // if there are several, prefer the one that is still on the list
  const existing = sameName.find((row) => !row.get("deleted")) ?? sameName[0];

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
