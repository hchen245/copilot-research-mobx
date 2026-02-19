import { observer } from "mobx-react-lite";
import blogStore from "../stores/blog";

const BlogReplayModal = observer(() => {
  if (!blogStore.blogReplayVisible || !blogStore.blogReplayRecording) {
    return null;
  }

  const boardSize = blogStore.blogReplayRecording.boardSize;

  return (
    <div
      className="blog-replay-modal"
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(15, 23, 42, 0.45)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1300,
      }}
    >
      <div
        style={{
          width: "760px",
          maxWidth: "96vw",
          backgroundColor: "#ffffff",
          borderRadius: "14px",
          boxShadow: "0 20px 60px rgba(15, 23, 42, 0.3)",
          padding: "20px",
          position: "relative",
        }}
      >
        <button
          type="button"
          onClick={blogStore.closeBlogReplay}
          style={{
            position: "absolute",
            top: "10px",
            right: "10px",
            width: "30px",
            height: "30px",
            border: "none",
            borderRadius: "9999px",
            backgroundColor: "#e2e8f0",
            color: "#0f172a",
            cursor: "pointer",
            fontSize: "18px",
            lineHeight: 1,
          }}
        >
          x
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px" }}>
          {blogStore.blogReplayIsPlaying ? (
            <button
              type="button"
              className="replay-pause-btn"
              onClick={blogStore.pauseBlogReplay}
              style={{
                border: "none",
                borderRadius: "8px",
                padding: "8px 14px",
                background: "linear-gradient(90deg, #f97316 0%, #ea580c 100%)",
                color: "#ffffff",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Pause
            </button>
          ) : (
            <button
              type="button"
              className="blog-replay-start-play"
              onClick={blogStore.startBlogReplay}
              style={{
                border: "none",
                borderRadius: "8px",
                padding: "8px 14px",
                background: "linear-gradient(90deg, #10b981 0%, #059669 100%)",
                color: "#ffffff",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Play
            </button>
          )}
          <span className="current-move" style={{ fontWeight: 700, color: "#475569" }}>
            Move: {blogStore.blogReplayMoveNumber}
          </span>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${boardSize}, 34px)`,
            gridTemplateRows: `repeat(${boardSize}, 34px)`,
            gap: "2px",
            width: "fit-content",
            backgroundColor: "#a16207",
            padding: "8px",
            borderRadius: "10px",
            boxShadow: "0 12px 30px rgba(15, 23, 42, 0.2)",
          }}
        >
          {blogStore.blogReplayBoard.map((row, rowIndex) =>
            row.map((cell, colIndex) => (
              <div
                key={`${rowIndex}-${colIndex}`}
                style={{
                  width: "34px",
                  height: "34px",
                  border: "1px solid rgba(15, 23, 42, 0.2)",
                  backgroundColor: "#fde68a",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 0,
                }}
              >
                {cell === "black" ? (
                  <span
                    className="chess-black"
                    style={{
                      width: "22px",
                      height: "22px",
                      borderRadius: "9999px",
                      background: "radial-gradient(circle at 30% 30%, #374151 0%, #111827 70%)",
                      display: "block",
                    }}
                  />
                ) : null}
                {cell === "white" ? (
                  <span
                    className="chess-white"
                    style={{
                      width: "22px",
                      height: "22px",
                      borderRadius: "9999px",
                      background: "radial-gradient(circle at 30% 30%, #ffffff 0%, #e5e7eb 80%)",
                      border: "1px solid #cbd5e1",
                      display: "block",
                    }}
                  />
                ) : null}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
});

export default BlogReplayModal;