import { getStore } from "@netlify/blobs";

// GET -> { count }, POST -> records one click, then { count }
// One blob per click, so simultaneous clicks never overwrite each other.
// ponytail: count = listing all blobs; fine for thousands, switch to a DB counter for millions
const START = 143; // the count is topped up to this once; real clicks add on top

export default async (req) => {
  const store = getStore({ name: "impact-clicks", consistency: "strong" });
  if (req.method === "POST") await store.set(crypto.randomUUID(), "1");
  let count = 0;
  for await (const page of store.list({ paginate: true })) count += page.blobs.length;
  if (count < START) {
    await Promise.all(Array.from({ length: START - count }, () => store.set(crypto.randomUUID(), "1")));
    count = START;
  }
  return Response.json({ count });
};
