import { makeAutoObservable } from "mobx";

declare global {
  interface Window {
    __routeStoreHistoryPatched?: boolean;
  }
}

class RouteStore {
  currentRoute: string = typeof window !== "undefined" ? window.location.pathname : "/";

  constructor() {
    makeAutoObservable(this, {}, { autoBind: true });
    this.listenHistoryChange();
  }

  listenHistoryChange() {
    if (typeof window === "undefined") {
      return;
    }

    if (!window.__routeStoreHistoryPatched) {
      const originalPushState = window.history.pushState;
      const originalReplaceState = window.history.replaceState;

      window.history.pushState = function (...args) {
        const result = originalPushState.apply(this, args);
        window.dispatchEvent(new Event("routechange"));
        return result;
      };

      window.history.replaceState = function (...args) {
        const result = originalReplaceState.apply(this, args);
        window.dispatchEvent(new Event("routechange"));
        return result;
      };

      window.__routeStoreHistoryPatched = true;
    }

    window.addEventListener("popstate", this.updateCurrentRoute);
    window.addEventListener("routechange", this.updateCurrentRoute);
  }

  updateCurrentRoute() {
    this.currentRoute = window.location.pathname;
  }

  navigate(path: string) {
    if (window.location.pathname === path) {
      return;
    }

    window.history.pushState({}, "", path);
  }
}

const routeStore = new RouteStore();

export default routeStore;