import { observer } from "mobx-react-lite";
import Blog from "./Blog";
import BlogList from "./BlogList";
import Search from "./Search";
import blogStore from "../stores/blog";

const Main = observer(() => {
  const selectedBlog = blogStore.selectedBlog;

  return (
    <main
      style={{
        flex: 1,
        display: "flex",
        padding: "20px",
        gap: "20px",
        backgroundColor: "#f9fafb",
        boxSizing: "border-box",
      }}
    >
      <aside style={{ width: "300px", flexShrink: 0 }}>
        <Search />
        <BlogList blogs={blogStore.filteredBlogs} />
      </aside>
      <section style={{ flex: 1 }}>
        {selectedBlog ? (
          <Blog
            title={selectedBlog.title}
            detail={selectedBlog.detail}
            author={selectedBlog.author}
            comments={selectedBlog.comments}
            recording={selectedBlog.recording}
            onSubmitComment={blogStore.addCommentToSelectedBlog}
            onEdit={blogStore.toggleEditForm}
            onDelete={blogStore.deleteSelectedBlog}
          />
        ) : (
          <div style={{ color: "#64748b", fontSize: "24px", fontWeight: 600 }}>No Blog</div>
        )}
      </section>
    </main>
  );
});

export default Main;