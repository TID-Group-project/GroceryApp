// Loads all the lists of the user: their own and the ones shared with them.
import { useEffect, useState } from "react";
import { loadAllUserLists } from "../services/listService";

export function useLists() {
  const [lists, setLists] = useState([]); // plain objects from loadAllUserLists
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // load once, when the page opens
  useEffect(() => {
    async function load() {
      try {
        setLists(await loadAllUserLists());
      } catch {
        setError("Could not load your lists. Try again.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return { lists, setLists, loading, error };
}
