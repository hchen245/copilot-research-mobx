import { FormEvent, useState } from "react";

type CommentFormProps = {
  onSubmit: (text: string) => boolean;
};

const CommentForm = ({ onSubmit }: CommentFormProps) => {
  const [text, setText] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const submitted = onSubmit(text);

    if (!submitted) {
      return;
    }

    setText("");
  };

  return (
    <form onSubmit={handleSubmit} style={{ marginTop: "16px" }}>
      <textarea
        className="comment-input"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Write a comment"
        style={{
          width: "100%",
          minHeight: "80px",
          boxSizing: "border-box",
          border: "1px solid #cbd5e1",
          borderRadius: "8px",
          padding: "10px",
          resize: "vertical",
          outline: "none",
        }}
      />
      <button
        type="submit"
        className="comment-submit-btn"
        style={{
          marginTop: "10px",
          border: "none",
          borderRadius: "8px",
          height: "36px",
          padding: "0 14px",
          background: "linear-gradient(90deg, #2563eb 0%, #1d4ed8 100%)",
          color: "#ffffff",
          fontWeight: 600,
          cursor: "pointer",
        }}
      >
        Comment
      </button>
    </form>
  );
};

export default CommentForm;