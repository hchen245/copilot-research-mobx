import { FormEvent } from "react";
import { observer } from "mobx-react-lite";
import roomsStore from "../stores/rooms";
import routeStore from "../stores/route";

const Rooms = observer(() => {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    roomsStore.createRoom();
  };

  return (
    <main style={{ padding: "20px", flex: 1, backgroundColor: "#f8fafc" }}>
      <div style={{ maxWidth: "860px", margin: "0 auto" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "16px",
          }}
        >
          <h2 style={{ margin: 0, color: "#1f2937" }}>Game Rooms</h2>
          <button
            type="button"
            className="create-room-btn"
            onClick={roomsStore.toggleForm}
            style={{
              border: "none",
              borderRadius: "8px",
              padding: "8px 14px",
              background: "linear-gradient(90deg, #3b82f6 0%, #2563eb 100%)",
              color: "#ffffff",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Create Room
          </button>
        </div>

        {roomsStore.formVisible ? (
          <form
            onSubmit={handleSubmit}
            style={{
              marginBottom: "16px",
              padding: "16px",
              border: "1px solid #e2e8f0",
              borderRadius: "10px",
              backgroundColor: "#ffffff",
              display: "flex",
              flexDirection: "column",
              gap: "10px",
              maxWidth: "420px",
            }}
          >
            <label htmlFor="room-name" style={{ fontWeight: 600, color: "#334155" }}>
              Room Name
            </label>
            <input
              id="room-name"
              value={roomsStore.roomName}
              onChange={(event) => roomsStore.setRoomName(event.target.value)}
              style={{
                border: "1px solid #cbd5e1",
                borderRadius: "8px",
                height: "38px",
                padding: "0 12px",
                outline: "none",
              }}
            />
            <button
              type="submit"
              style={{
                border: "none",
                borderRadius: "8px",
                height: "38px",
                background: "linear-gradient(90deg, #10b981 0%, #059669 100%)",
                color: "#ffffff",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Create
            </button>
          </form>
        ) : null}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px" }}>
          {roomsStore.rooms.map((room) => (
            <div
              key={room.id}
              className="room-card"
              onClick={() => routeStore.navigate(`/chat/${room.id}`)}
              style={{
                border: "1px solid #e2e8f0",
                borderRadius: "12px",
                padding: "14px",
                backgroundColor: "#ffffff",
                boxShadow: "0 10px 18px rgba(15, 23, 42, 0.06)",
                cursor: "pointer",
              }}
            >
              <div style={{ fontWeight: 700, marginBottom: "6px", color: "#1f2937" }}>{room.name}</div>
              <div style={{ color: "#475569", marginBottom: "4px" }}>Creator: {room.creator}</div>
              <div style={{ color: "#0f172a", fontWeight: 600 }}>Status: {room.status}</div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
});

export default Rooms;