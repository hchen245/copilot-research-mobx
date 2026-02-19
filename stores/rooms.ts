import { makeAutoObservable, runInAction } from "mobx";
import userStore from "./user";

type RoomStatus = "Open" | "In Game";

type Room = {
  id: string;
  name: string;
  creator: string;
  status: RoomStatus;
  createdAt: number;
};

const STORAGE_KEY = "gomoku_rooms";

class RoomsStore {
  rooms: Room[] = [];
  formVisible = false;
  roomName = "";

  constructor() {
    makeAutoObservable(this, {}, { autoBind: true });
    this.loadRooms();
    this.listenStorage();
  }

  listenStorage() {
    if (typeof window === "undefined") {
      return;
    }

    window.addEventListener("storage", (event) => {
      if (event.key !== STORAGE_KEY) {
        return;
      }

      this.loadRooms();
    });
  }

  loadRooms() {
    if (typeof window === "undefined") {
      return;
    }

    const stored = window.localStorage.getItem(STORAGE_KEY);

    if (!stored) {
      return;
    }

    try {
      const parsed = JSON.parse(stored) as Room[];
      if (Array.isArray(parsed)) {
        this.rooms = parsed;
      }
    } catch {
      this.rooms = [];
    }
  }

  persistRooms() {
    if (typeof window === "undefined") {
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.rooms));
  }

  toggleForm() {
    this.formVisible = !this.formVisible;
  }

  setRoomName(value: string) {
    this.roomName = value;
  }

  createRoom() {
    const name = this.roomName.trim();

    if (!name) {
      return false;
    }

    const newRoom: Room = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name,
      creator: userStore.username || "Guest",
      status: "Open",
      createdAt: Date.now(),
    };

    runInAction(() => {
      this.rooms = [newRoom, ...this.rooms];
      this.roomName = "";
      this.formVisible = false;
    });

    this.persistRooms();
    return true;
  }
}

const roomsStore = new RoomsStore();

export type { Room };
export default roomsStore;