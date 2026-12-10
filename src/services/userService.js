import Parse from "./backend.js";
import { findAll } from "./queryHelpers.js";

// Fetches all registered users who are not already members of a list
export async function getAvailableUsers(existingUserIds = []) {
  const query = new Parse.Query(Parse.User);
  query.ascending("username");
  if (existingUserIds.length > 0) {
    query.notContainedIn("objectId", existingUserIds);
  }
  const users = await findAll(query);
  return users
    .map((u) => ({ id: u.id, username: u.get("username") }))
    .sort((a, b) => a.username.localeCompare(b.username));
}
