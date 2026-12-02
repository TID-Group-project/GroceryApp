// The only file that talks to Parse about users.
// Screens call these functions and never use Parse.User directly.
import Parse from "./backend";

// Turns a Parse user into a plain object for the screens
function toUser(parseUser) {
  if (!parseUser) return null;
  return { id: parseUser.id, username: parseUser.get("username") };
}

// Turns Parse error codes into short messages for the user
function friendlyMessage(error) {
  switch (error.code) {
    // Same message for wrong username and wrong password,
    // so we don't reveal which usernames exist.
    case Parse.Error.OBJECT_NOT_FOUND: // 101
      return "Wrong username or password.";
    case Parse.Error.USERNAME_TAKEN: // 202
      return "This username is already taken.";
      case Parse.Error.CONNECTION_FAILED: // 100
      return "No connection. Check your internet and try again.";
    case Parse.Error.INVALID_SESSION_TOKEN: // 209
      return "Your session expired. Please try again.";
    default:
      return "Something went wrong. Please try again.";
  }
}

export async function register(username, password) {
  // A login left in the browser may no longer exist on Back4App (code 209),
  // and Parse sends it with every request, so we clear it first.
  if (Parse.User.current()) await logout();
  const user = new Parse.User();
  user.set("username", username.trim());
  // No trim() on the password: spaces can be part of it.
  user.set("password", password);
  try {
    await user.signUp();

    // Allow other users to find this username when sharing a list
    const acl = new Parse.ACL(user);
    acl.setPublicReadAccess(true);
    user.setACL(acl);
    await user.save();

    return toUser(user);
  } catch (error) {
    throw new Error(friendlyMessage(error), { cause: error });
  }
}

// Logs in an existing user.
export async function login(username, password) {
  // Same reason as in register(): clear an old login first.
  if (Parse.User.current()) await logout();
  try {
    const user = await Parse.User.logIn(username.trim(), password);
    return toUser(user);
  } catch (error) {
    throw new Error(friendlyMessage(error), { cause: error });
  }
}

// Logs out and removes the saved session from the browser.
// logOut() clears the browser first, then tells Back4App. If Back4App answers
// that the session is already gone, we ignore it: the user is logged out anyway.
export async function logout() {
  await Parse.User.logOut().catch(() => {});
}

// Returns the logged-in user, or null. Works after a page reload too.
export function getCurrentUser() {
  return toUser(Parse.User.current());
}
