import { useEffect } from "react";
import { observer } from "mobx-react-lite";
import gameStore from "../stores/game";
import blogStore from "../stores/blog";
import routeStore from "../stores/route";

const Game = observer(() => {
  useEffect(() => {
    const handleKeydown = (event: KeyboardEvent) => {
      const isUndoPressed = (event.ctrlKey || event.metaKey) && !event.shiftKey && event.key.toLowerCase() === "z";

      if (!isUndoPressed || !gameStore.canUndo) {
        return;
      }

      event.preventDefault();
      gameStore.undoMove();
    };

    window.addEventListener("keydown", handleKeydown);

    return () => {
      window.removeEventListener("keydown", handleKeydown);
    };
  }, []);

  return (
    <main
      style={{
        flex: 1,
        padding: "20px",
        boxSizing: "border-box",
        background: "linear-gradient(180deg, #f8fafc 0%, #eef2ff 100%)",
      }}
    >
      <div style={{ maxWidth: "760px", margin: "0 auto" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "16px",
          }}
        >
          <h2 style={{ margin: 0, color: "#1f2937" }}>Gomoku</h2>
          <button
            type="button"
            onClick={gameStore.resetGame}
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
            Restart
          </button>
        </div>

        <div style={{ marginBottom: "12px", fontSize: "20px", fontWeight: 700, color: "#334155" }}>
          {gameStore.turnText}
        </div>

        {gameStore.winner ? (
          <button
            type="button"
            className="share-to-blog-btn"
            onClick={gameStore.openShareModal}
            style={{
              marginBottom: "14px",
              border: "none",
              borderRadius: "8px",
              padding: "8px 14px",
              background: "linear-gradient(90deg, #22c55e 0%, #16a34a 100%)",
              color: "#ffffff",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Share to Blog
          </button>
        ) : null}

        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px" }}>
          {gameStore.isReplaying ? (
            <button
              type="button"
              className="replay-pause-btn"
              onClick={gameStore.pauseReplay}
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
              className="replay-play-btn"
              onClick={gameStore.startReplay}
              disabled={!gameStore.winner}
              style={{
                border: "none",
                borderRadius: "8px",
                padding: "8px 14px",
                background: "linear-gradient(90deg, #10b981 0%, #059669 100%)",
                color: "#ffffff",
                fontWeight: 600,
                cursor: gameStore.winner ? "pointer" : "not-allowed",
                opacity: gameStore.winner ? 1 : 0.5,
              }}
            >
              Play
            </button>
          )}
          <input
            type="range"
            className="replay-slider"
            min={0}
            max={gameStore.moveHistory.length}
            value={gameStore.replayIndex}
            onChange={(event) => gameStore.setReplayIndex(Number(event.target.value))}
            style={{ width: "220px" }}
          />
          <span className="current-move" style={{ fontWeight: 700, color: "#475569" }}>
            Move: {gameStore.currentMoveNumber}
          </span>
        </div>

        <div style={{ display: "flex", gap: "20px", alignItems: "flex-start" }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(${gameStore.boardSize}, 36px)`,
              gridTemplateRows: `repeat(${gameStore.boardSize}, 36px)`,
              gap: "2px",
              width: "fit-content",
              backgroundColor: "#a16207",
              padding: "8px",
              borderRadius: "10px",
              boxShadow: "0 12px 30px rgba(15, 23, 42, 0.2)",
            }}
          >
            {gameStore.displayBoard.map((row, rowIndex) =>
              row.map((cell, colIndex) => (
                <button
                  key={`${rowIndex}-${colIndex}`}
                  type="button"
                  className={`chess-pos-${rowIndex}-${colIndex}`}
                  onClick={() => gameStore.dropChess(rowIndex, colIndex)}
                  style={{
                    width: "36px",
                    height: "36px",
                    border: "1px solid rgba(15, 23, 42, 0.2)",
                    backgroundColor: "#fde68a",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: 0,
                    cursor: cell || gameStore.winner || gameStore.isReplaying ? "not-allowed" : "pointer",
                  }}
                >
                  {cell === "black" ? (
                    <span
                      className="chess-black"
                      style={{
                        width: "24px",
                        height: "24px",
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
                        width: "24px",
                        height: "24px",
                        borderRadius: "9999px",
                        background: "radial-gradient(circle at 30% 30%, #ffffff 0%, #e5e7eb 80%)",
                        border: "1px solid #cbd5e1",
                        display: "block",
                      }}
                    />
                  ) : null}
                </button>
              ))
            )}
          </div>
          <div
            className="move-history"
            style={{
              minWidth: "180px",
              backgroundColor: "#ffffff",
              borderRadius: "10px",
              padding: "12px",
              border: "1px solid #e2e8f0",
              boxShadow: "0 8px 18px rgba(15, 23, 42, 0.08)",
            }}
          >
            <div style={{ fontWeight: 700, marginBottom: "8px", color: "#334155" }}>Move History</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px", maxHeight: "420px", overflow: "auto" }}>
              {gameStore.moveHistory.map((move, index) => (
                <div
                  key={`${move.player}-${move.row}-${move.col}-${index}`}
                  className="history-item"
                  style={{
                    padding: "6px 8px",
                    borderRadius: "8px",
                    backgroundColor: "#f1f5f9",
                    color: "#1f2937",
                    fontWeight: 600,
                  }}
                >
                  {move.player === "black" ? "Black" : "White"}: ({move.row + 1},{move.col + 1})
                </div>
              ))}
              {gameStore.moveHistory.length === 0 ? (
                <div style={{ color: "#64748b", fontStyle: "italic" }}>No moves yet</div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
      {gameStore.shareVisible ? (
        <div
          className="share-modal"
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(15, 23, 42, 0.45)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1200,
          }}
        >
          <div
            style={{
              width: "420px",
              maxWidth: "92vw",
              backgroundColor: "#ffffff",
              borderRadius: "14px",
              boxShadow: "0 20px 60px rgba(15, 23, 42, 0.3)",
              padding: "20px",
              position: "relative",
            }}
          >
            <button
              type="button"
              onClick={gameStore.closeShareModal}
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
            <h3 style={{ margin: "0 0 12px", color: "#1e293b" }}>Share Game</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <input
                className="title-input"
                value={gameStore.shareTitle}
                onChange={(event) => gameStore.setShareTitle(event.target.value)}
                placeholder="Title"
                style={{
                  border: "1px solid #cbd5e1",
                  borderRadius: "8px",
                  height: "38px",
                  padding: "0 12px",
                  outline: "none",
                }}
              />
              <textarea
                className="description-input"
                value={gameStore.shareDescription}
                onChange={(event) => gameStore.setShareDescription(event.target.value)}
                placeholder="Description"
                style={{
                  border: "1px solid #cbd5e1",
                  borderRadius: "8px",
                  minHeight: "96px",
                  padding: "10px 12px",
                  resize: "vertical",
                  outline: "none",
                }}
              />
              <button
                type="button"
                className="share-submit"
                onClick={() => {
                  if (!gameStore.recording) {
                    return;
                  }

                  const created = blogStore.addBlogWithRecording(
                    gameStore.shareTitle,
                    gameStore.shareDescription,
                    gameStore.recording
                  );

                  if (!created) {
                    return;
                  }

                  gameStore.closeShareModal();
                  routeStore.navigate("/");
                }}
                style={{
                  border: "none",
                  borderRadius: "8px",
                  height: "38px",
                  background: "linear-gradient(90deg, #2563eb 0%, #1d4ed8 100%)",
                  color: "#ffffff",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Share
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
});

export default Game;