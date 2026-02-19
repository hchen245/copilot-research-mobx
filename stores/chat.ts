import { makeAutoObservable, runInAction } from "mobx";

type ChatMessage = {
  id: string;
  sender: string;
  text: string;
  createdAt: number;
};

type Participant = {
  id: string;
  username: string;
  lastSeen: number;
};

type ChatRoom = {
  id: string;
  status: string;
  messages: ChatMessage[];
  participants: Participant[];
};

type ChatState = {
  rooms: Record<string, ChatRoom>;
};

const STORAGE_KEY = "gomoku_chat";
const INACTIVE_MS = 2000;

class ChatStore {
  rooms: Record<string, ChatRoom> = {};

  constructor() {
    makeAutoObservable(this, {}, { autoBind: true });
    this.load();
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

      this.load();
    });
  }

  load() {
    if (typeof window === "undefined") {
      return;
    }

    const stored = window.localStorage.getItem(STORAGE_KEY);

    if (!stored) {
      return;
    }

    try {
      const parsed = JSON.parse(stored) as ChatState;
      if (parsed?.rooms) {
        this.rooms = parsed.rooms;
      }
    } catch {
      this.rooms = {};
    }
  }

  persist() {
    if (typeof window === "undefined") {
      return;
    }

    const state: ChatState = { rooms: this.rooms };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  ensureRoom(roomId: string) {
    if (!this.rooms[roomId]) {
      this.rooms[roomId] = {
        id: roomId,
        status: "Empty",
        messages: [],
        participants: [],
      };
    }

    return this.rooms[roomId];
  }

  updateRoomStatus(roomId: string) {
    const room = this.ensureRoom(roomId);
    room.status = room.participants.length > 0 ? "Active" : "Empty";
  }

  joinRoom(roomId: string, participantId: string, username: string) {
    const room = this.ensureRoom(roomId);
    const existing = room.participants.find((item) => item.id === participantId);
    const now = Date.now();

    if (existing) {
      existing.lastSeen = now;
      existing.username = username;
    } else {
      room.participants.push({ id: participantId, username, lastSeen: now });
    }

    this.updateRoomStatus(roomId);
    this.persist();
  }

  leaveRoom(roomId: string, participantId: string) {
    const room = this.ensureRoom(roomId);
    room.participants = room.participants.filter((item) => item.id !== participantId);
    this.updateRoomStatus(roomId);
    this.persist();
  }

  heartbeat(roomId: string, participantId: string, username: string) {
    const room = this.ensureRoom(roomId);
    const now = Date.now();
    const existing = room.participants.find((item) => item.id === participantId);

    if (existing) {
      existing.lastSeen = now;
      existing.username = username;
    } else {
      room.participants.push({ id: participantId, username, lastSeen: now });
    }

    this.updateRoomStatus(roomId);
    this.persist();
  }

  pruneInactive(roomId: string) {
    const room = this.ensureRoom(roomId);
    const now = Date.now();
    const filtered = room.participants.filter((item) => now - item.lastSeen <= INACTIVE_MS);

    if (filtered.length !== room.participants.length) {
      runInAction(() => {
        room.participants = filtered;
      });
      this.updateRoomStatus(roomId);
      this.persist();
    }
  }

  addMessage(roomId: string, sender: string, text: string) {
    const trimmed = text.trim();

    if (!trimmed) {
      return false;
    }

    const room = this.ensureRoom(roomId);
    room.messages.push({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      sender,
      text: trimmed,
      createdAt: Date.now(),
    });

    this.persist();
    return true;
  }

  getRoom(roomId: string) {
    return this.ensureRoom(roomId);
  }
}

const chatStore = new ChatStore();

export default chatStore;