import { observer } from "mobx-react-lite";
import blogStore from "../stores/blog";
import routeStore from "../stores/route";
import userStore from "../stores/user";

const Header = observer(() => {
  return (
    <header
      style={{
        background: "linear-gradient(90deg, #4f46e5 0%, #7c3aed 100%)",
        color: "#ffffff",
        padding: "16px 20px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <h1 style={{ margin: 0, display: "flex", alignItems: "center", gap: "10px" }}>
        Hello Blog
        <span
          className="blog-list-len"
          style={{
            fontSize: "14px",
            padding: "2px 8px",
            borderRadius: "9999px",
            backgroundColor: "rgba(255, 255, 255, 0.2)",
            fontWeight: 600,
          }}
        >
          {blogStore.blogs.length}
        </span>
      </h1>
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <span className="username" style={{ fontWeight: 600 }}>
          {userStore.username || "Guest"}
        </span>
        <button
          type="button"
          className="logout-btn"
          onClick={userStore.logout}
          disabled={!userStore.isLoggedIn}
          style={{
            border: "none",
            background: "rgba(255, 255, 255, 0.2)",
            color: "#ffffff",
            width: "38px",
            height: "38px",
            borderRadius: "8px",
            cursor: userStore.isLoggedIn ? "pointer" : "not-allowed",
            opacity: userStore.isLoggedIn ? 1 : 0.55,
            fontSize: "18px",
            lineHeight: 1,
          }}
        >
          👋
        </button>
        <button
          type="button"
          onClick={() => blogStore.appendRandomBlogs(100000)}
          disabled={blogStore.isBulkAppending}
          style={{
            border: "none",
            background: "rgba(255, 255, 255, 0.2)",
            color: "#ffffff",
            width: "38px",
            height: "38px",
            borderRadius: "8px",
            cursor: blogStore.isBulkAppending ? "not-allowed" : "pointer",
            opacity: blogStore.isBulkAppending ? 0.55 : 1,
            fontSize: "18px",
            lineHeight: 1,
          }}
        >
          🔀
        </button>
        <button
          type="button"
          onClick={() => routeStore.navigate("/rooms")}
          style={{
            border: "none",
            background: "rgba(255, 255, 255, 0.2)",
            color: "#ffffff",
            width: "38px",
            height: "38px",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "18px",
            lineHeight: 1,
          }}
        >
          🚪
        </button>
        <button
          type="button"
          onClick={() => routeStore.navigate("/game")}
          style={{
            border: "none",
            background: "rgba(255, 255, 255, 0.2)",
            color: "#ffffff",
            width: "38px",
            height: "38px",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "18px",
            lineHeight: 1,
          }}
        >
          🎮
        </button>
        <button
          type="button"
          onClick={() => routeStore.navigate("/login")}
          style={{
            border: "none",
            background: "rgba(255, 255, 255, 0.2)",
            color: "#ffffff",
            width: "38px",
            height: "38px",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "20px",
            lineHeight: 1,
          }}
        >
          🔑
        </button>
        <button
          type="button"
          onClick={blogStore.toggleCreateForm}
          disabled={blogStore.isLoading}
          style={{
            border: "none",
            background: "linear-gradient(90deg, #3b82f6 0%, #2563eb 100%)",
            color: "#ffffff",
            padding: "10px 16px",
            borderRadius: "8px",
            cursor: blogStore.isLoading ? "not-allowed" : "pointer",
            opacity: blogStore.isLoading ? 0.55 : 1,
            fontWeight: 600,
            boxShadow: "0 8px 18px rgba(30, 64, 175, 0.35)",
          }}
        >
          Add Blog
        </button>
      </div>
    </header>
  );
});

export default Header;