// Fetches ALL rows of a query, 1000 at a time (Parse returns 100 by default, 1000 at most).
// The query should have a sort order (e.g. ascending("createdAt")) so the pages line up.
export async function findAll(query, pageSize = 1000) {
  const all = [];
  query.limit(pageSize);
  for (let skip = 0; ; skip += pageSize) {
    query.skip(skip);
    const page = await query.find();
    all.push(...page);
    if (page.length < pageSize) return all;
  }
}
