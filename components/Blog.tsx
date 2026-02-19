import { useMemo } from "react";
import { renderMarkdown } from "../utils/markdown";
import CommentForm from "./CommentForm";
import blogStore from "../stores/blog";

type CommentItem = {
  author: string;
  text: string;
};

type GomokuMove = {
  player: "black" | "white";
  row: number;
  col: number;
};

type GomokuRecording = {
  boardSize: number;
  winner: "black" | "white";
  moves: GomokuMove[];
};

type BlogProps = {
  title: string;
  detail: string;
  author?: string;
  comments?: CommentItem[];
  recording?: GomokuRecording;
  onSubmitComment: (text: string) => boolean;
  onEdit: () => void;
  onDelete: () => void;
};

const Blog = ({ title, detail, author, comments, recording, onSubmitComment, onEdit, onDelete }: BlogProps) => {
  const detailHtml = useMemo(() => renderMarkdown(detail), [detail]);

  return (
    <article
      style={{
        width: "100%",
        boxSizing: "border-box",
        padding: "16px",
        border: "1px solid #e5e7eb",
        borderRadius: "10px",
        backgroundColor: "#ffffff",
        position: "relative",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: "12px",
          right: "12px",
          display: "flex",
          alignItems: "center",
          gap: "8px",
        }}
      >
        <button
          type="button"
          className="edit-btn"
          onClick={onEdit}
          style={{
            border: "none",
            borderRadius: "8px",
            height: "32px",
            padding: "0 12px",
            cursor: "pointer",
            color: "#ffffff",
            fontWeight: 600,
            background: "linear-gradient(90deg, #3b82f6 0%, #2563eb 100%)",
            boxShadow: "0 8px 16px rgba(37, 99, 235, 0.3)",
          }}
        >
          Edit
        </button>
        <button
          type="button"
          className="delete-btn"
          onClick={onDelete}
          style={{
            border: "none",
            borderRadius: "8px",
            height: "32px",
            padding: "0 12px",
            cursor: "pointer",
            color: "#ffffff",
            fontWeight: 600,
            background: "linear-gradient(90deg, #ef4444 0%, #dc2626 100%)",
            boxShadow: "0 8px 16px rgba(220, 38, 38, 0.3)",
          }}
        >
          Delete
        </button>
      </div>
      <h2 className="blog-title" style={{ width: "fit-content", fontSize: "24px", margin: "0 0 8px" }}>
        {title}
      </h2>
      <div className="blog-author" style={{ color: "#64748b", marginBottom: "10px", fontWeight: 600 }}>
        {author?.trim() ? author : "Anonymous"}
      </div>
      {recording ? (
        <button
          type="button"
          className="blog-replay-btn"
          onClick={() => blogStore.openBlogReplay(recording)}
          style={{
            border: "none",
            borderRadius: "8px",
            padding: "6px 12px",
            background: "linear-gradient(90deg, #10b981 0%, #059669 100%)",
            color: "#ffffff",
            fontWeight: 600,
            cursor: "pointer",
            marginBottom: "12px",
          }}
        >
          Replay Game
        </button>
      ) : null}
      <div
        style={{ margin: 0, color: "#1f2937", lineHeight: 1.6 }}
        dangerouslySetInnerHTML={{ __html: detailHtml }}
      />
      <div style={{ marginTop: "16px", borderTop: "1px solid #e2e8f0", paddingTop: "14px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {(comments ?? []).map((comment, index) => (
            <div
              key={`${comment.author}-${index}-${comment.text.slice(0, 8)}`}
              style={{
                border: "1px solid #e2e8f0",
                borderRadius: "8px",
                padding: "10px",
                backgroundColor: "#f8fafc",
              }}
            >
              <div className="comment-author" style={{ fontWeight: 700, color: "#334155", marginBottom: "4px" }}>
                {comment.author}
              </div>
              <div className="comment-text" style={{ color: "#1f2937" }}>
                {comment.text}
              </div>
            </div>
          ))}
        </div>
        <CommentForm onSubmit={onSubmitComment} />
      </div>
    </article>
  );
};

export default Blog;