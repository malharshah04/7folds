// The only file that talks to Firebase. Nothing is downloaded from Google
// until js/firebase-config.js is filled in.
window.Store = (() => {
  const SDK = "https://www.gstatic.com/firebasejs/13.5.1/";
  const config = window.FIREBASE_CONFIG || {};
  const connected = Boolean(config.apiKey && config.projectId);
  let ready;

  function open() {
    ready ??= Promise.all([import(SDK + "firebase-app.js"), import(SDK + "firebase-firestore.js")])
      .then(([app, fs]) => ({ fs, db: fs.getFirestore(app.initializeApp(config)) }));
    return ready;
  }

  // Reads a collection. Falls back to js/data.js if it is empty or can't be reached.
  async function list(name) {
    const local = window.SITE_DATA[name];
    if (!connected) return local;
    try {
      const { fs, db } = await open();
      const found = await fs.getDocs(fs.query(fs.collection(db, name), fs.orderBy("order")));
      return found.empty ? local : found.docs.map((d) => ({ ...d.data(), id: d.id }));
    } catch (error) {
      console.error(`Could not read "${name}" from Firestore`, error);
      return local;
    }
  }

  async function sendEnquiry(enquiry) {
    const { fs, db } = await open();
    await fs.addDoc(fs.collection(db, "enquiries"), {
      ...enquiry, status: "new", createdAt: fs.serverTimestamp()
    });
  }

  return { connected, list, sendEnquiry };
})();
