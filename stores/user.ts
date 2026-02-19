import { makeAutoObservable, runInAction } from "mobx";

class UserStore {
  username = "";
  isLoggingIn = false;

  constructor() {
    makeAutoObservable(this, {}, { autoBind: true });
  }

  async login(username: string, password: string) {
    const normalizedUsername = username.trim();

    if (!normalizedUsername || this.isLoggingIn) {
      return false;
    }

    this.isLoggingIn = true;

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username: normalizedUsername, password }),
      });

      if (!response.ok) {
        throw new Error(`Login failed: ${response.status}`);
      }

      const data: { success: boolean } = await response.json();

      runInAction(() => {
        if (data.success) {
          this.username = normalizedUsername;
        }
      });

      return data.success;
    } catch (error) {
      console.error(error);
      return false;
    } finally {
      runInAction(() => {
        this.isLoggingIn = false;
      });
    }
  }

  logout() {
    this.username = "";
  }

  get isLoggedIn() {
    return Boolean(this.username);
  }
}

const userStore = new UserStore();

export default userStore;