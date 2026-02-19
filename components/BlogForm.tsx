import { FormEvent, useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import blogStore from "../stores/blog";

const BlogForm = observer(() => {
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");
  const [titleDuplicated, setTitleDuplicated] = useState(false);
  const isEditMode = blogStore.formMode === "edit";

  useEffect(() => {
    if (!blogStore.formVisible) {
      return;
    }

    if (isEditMode && blogStore.selectedBlog) {
      setTitle(blogStore.selectedBlog.title);
      setDetail(blogStore.selectedBlog.detail);
      setTitleDuplicated(false);
      return;
    }

    setTitle("");
    setDetail("");
    setTitleDuplicated(false);
  }, [isEditMode, blogStore.formVisible, blogStore.selectedBlog]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const submitted = isEditMode
      ? blogStore.updateSelectedBlog({ title, detail })
      : blogStore.addBlog({ title, detail });

    if (!submitted) {
      setTitleDuplicated(true);
      return;
    }

    setTitle("");
    setDetail("");
    setTitleDuplicated(false);
    blogStore.hideForm();
  };

  if (!blogStore.formVisible) {
    return null;
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(15, 23, 42, 0.45)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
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
          className="close-btn"
          onClick={blogStore.hideForm}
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

        <h2 style={{ margin: "0 0 12px", color: "#1e293b" }}>{isEditMode ? "Edit Blog" : "Create Blog"}</h2>

        <form onSubmit={handleSubmit}>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "14px" }}>
            <label htmlFor="title" style={{ color: "#334155", fontWeight: 600 }}>
              Title
            </label>
            <input
              id="title"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                setTitleDuplicated(false);
              }}
              placeholder="Enter blog title"
              style={{
                border: titleDuplicated ? "1.5px solid #ef4444" : "1px solid #cbd5e1",
                borderRadius: "8px",
                height: "38px",
                padding: "0 12px",
                outline: "none",
              }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "18px" }}>
            <label htmlFor="detail" style={{ color: "#334155", fontWeight: 600 }}>
              Detail
            </label>
            <textarea
              id="detail"
              value={detail}
              onChange={(event) => setDetail(event.target.value)}
              placeholder="Enter blog detail (Markdown supported)"
              style={{
                border: "1px solid #cbd5e1",
                borderRadius: "8px",
                minHeight: "96px",
                padding: "10px 12px",
                resize: "vertical",
                outline: "none",
              }}
            />
          </div>

          <button
            type="submit"
            className="submit-btn"
            style={{
              border: "none",
              borderRadius: "8px",
              height: "38px",
              padding: "0 16px",
              background: "linear-gradient(90deg, #2563eb 0%, #1d4ed8 100%)",
              color: "#ffffff",
              cursor: "pointer",
              fontWeight: 600,
            }}
          >
            {isEditMode ? "Update" : "Submit"}
          </button>
        </form>
      </div>
    </div>
  );
});

export default BlogForm;