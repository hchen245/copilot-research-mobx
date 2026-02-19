import { FormEvent, useEffect, useMemo, useState } from "react";
import { observer } from "mobx-react-lite";
import chatStore from "../stores/chat";
import userStore from "../stores/user";

type ChatProps = {
  roomId: string;
};

const Chat = observer(({ roomId }: ChatProps) => {
  const [message, setMessage] = useState("");
  const participantId = useMemo(
    () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    []
  );
  const username = userStore.username || "Guest";

  useEffect(() => {
    chatStore.joinRoom(roomId, participantId, username);

    const intervalId = window.setInterval(() => {
      chatStore.heartbeat(roomId, participantId, username);
      chatStore.pruneInactive(roomId);
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
      chatStore.leaveRoom(roomId, participantId);
    };
  }, [roomId, participantId, username]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const sent = chatStore.addMessage(roomId, username, message);

    if (sent) {
      setMessage("");
    }
  };

  const room = chatStore.getRoom(roomId);

  return (
    <main style={{ padding: "20px", flex: 1, backgroundColor: "#f8fafc" }}>
      <div style={{ maxWidth: "860px", margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <h2 style={{ margin: 0, color: "#1f2937" }}>Room {roomId}</h2>
          <div className="room-status" style={{ fontWeight: 700, color: "#0f172a" }}>
            Status: {room.status}
          </div>
        </div>

        <div style={{ marginTop: "12px", display: "flex", gap: "16px", alignItems: "flex-start" }}>
          <div style={{ flex: 1 }}>
            <div
              className="message-list"
              style={{
                minHeight: "240px",
                border: "1px solid #e2e8f0",
                borderRadius: "12px",
                padding: "12px",
                backgroundColor: "#ffffff",
                boxShadow: "0 10px 18px rgba(15, 23, 42, 0.06)",
              }}
            >
              {room.messages.map((msg) => (
                <div key={msg.id} className="message" style={{ marginBottom: "10px" }}>
                  <div className="message-sender" style={{ fontWeight: 700, color: "#334155" }}>
                    {msg.sender}
                  </div>
                  <div style={{ color: "#1f2937" }}>{msg.text}</div>
                </div>
              ))}
              {room.messages.length === 0 ? (
                <div style={{ color: "#94a3b8", fontStyle: "italic" }}>No messages yet</div>
              ) : null}
            </div>

            <form onSubmit={handleSubmit} style={{ marginTop: "12px", display: "flex", gap: "10px" }}>
              <input
                className="message-input"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Type a message"
                style={{
                  flex: 1,
                  border: "1px solid #cbd5e1",
                  borderRadius: "8px",
                  height: "40px",
                  padding: "0 12px",
                  outline: "none",
                }}
              />
              <button
                type="submit"
                className="send-button"
                style={{
                  border: "none",
                  borderRadius: "8px",
                  padding: "0 16px",
                  background: "linear-gradient(90deg, #2563eb 0%, #1d4ed8 100%)",
                  color: "#ffffff",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Send
              </button>
            </form>
          </div>

          <div
            className="participant-list"
            style={{
              width: "200px",
              border: "1px solid #e2e8f0",
              borderRadius: "12px",
              padding: "12px",
              backgroundColor: "#ffffff",
              boxShadow: "0 10px 18px rgba(15, 23, 42, 0.06)",
            }}
          >
            <div style={{ fontWeight: 700, marginBottom: "8px", color: "#334155" }}>Participants</div>
            {room.participants.map((participant) => (
              <div key={participant.id} style={{ marginBottom: "6px", color: "#1f2937" }}>
                {participant.username}
              </div>
            ))}
            {room.participants.length === 0 ? (
              <div style={{ color: "#94a3b8", fontStyle: "italic" }}>No participants</div>
            ) : null}
          </div>
        </div>
      </div>
    </main>
  );
});

export default Chat;