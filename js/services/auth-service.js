/* AUTH SERVICE (MOCK ONLY). Frontend-only login is NOT secure. No passwords are stored.
   Replace with POST /api/auth/login, /api/auth/register, /api/auth/forgot-password. */
const AuthService = {
  currentUser() { return StorageService.get("session"); },
  async loginUser({ email, password }) {
    if (!email || !password || password.length < 6) throw new Error("Enter a valid email and a password of at least 6 characters.");
    const key = email.toLowerCase(), u = StorageService.get("users", {})[key];
    const nice = key.split("@")[0].replace(/[._-]+/g, " ").replace(/\b\w/g, c => c.toUpperCase());
    const user = { email: key, name: u ? u.name : nice, mobile: u ? u.mobile : "" };
    StorageService.set("session", user); return user;
  },
  async registerUser({ name, email, mobile }) {
    const users = StorageService.get("users", {}), key = email.toLowerCase();
    if (users[key]) throw new Error("This email is already registered in the demo. Please log in.");
    users[key] = { name, mobile }; StorageService.set("users", users);
    const user = { email: key, name, mobile }; StorageService.set("session", user); return user;
  },
  async forgotPassword({ email }) { return { sent: false, simulated: true, email }; },
  logout() { StorageService.remove("session"); }
};
