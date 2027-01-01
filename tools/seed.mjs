// Copies the projects and team from js/data.js into Firestore.
// Needs serviceAccountKey.json in the main folder. See README.md.
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

const root = new URL("../", import.meta.url);
const key = JSON.parse(readFileSync(new URL("serviceAccountKey.json", root), "utf8"));
const page = { window: {} };
vm.runInNewContext(readFileSync(new URL("js/data.js", root), "utf8"), page);
const data = JSON.parse(JSON.stringify(page.window.SITE_DATA));

const db = getFirestore(initializeApp({ credential: cert(key) }));
for (const name of ["projects", "team"]) {
  for (const { id, ...record } of data[name]) {
    await db.collection(name).doc(id).set(record);
    console.log(`Saved ${name}/${id}`);
  }
}
