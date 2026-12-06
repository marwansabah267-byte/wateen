let cb; export const getAuth = () => ({});
export const onAuthStateChanged = (a, f) => { cb = f; setTimeout(() => f({ uid: "admin1", email: "a@b.c" }), 0); };
export const signInWithEmailAndPassword = async () => {}; export const signOut = async () => cb(null);
export const sendPasswordResetEmail = async () => {};
