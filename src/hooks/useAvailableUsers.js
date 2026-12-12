// Loads the users who can be added to a list (everyone who is not on it yet).
import { useEffect, useState } from "react";
import { getAvailableUsers } from "../services/userService";

export function useAvailableUsers(memberIds) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // runs once: the pop-up that uses this hook is mounted only while it is open
  useEffect(() => {
    async function load() {
      try {
        setUsers(await getAvailableUsers(memberIds));
      } catch (err) {
        setError(err.message || "Could not load users.");
      } finally {
        setLoading(false);
      }
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { users, loading, error };
}
