let cb; export const getAuth = () => ({});
const user = { uid: "admin1", email: "a@b.c", getIdToken: async () => "test-id-token" };
export const onAuthStateChanged = (a, f) => { cb = f; setTimeout(() => f(user), 0); };
export const signInWithEmailAndPassword = async () => {}; export const signOut = async () => cb(null);
export const sendPasswordResetEmail = async () => {};
