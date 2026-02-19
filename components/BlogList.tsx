import { useMemo, useState } from "react";
import { observer } from "mobx-react-lite";
import type { BlogItem } from "../stores/blog";
import blogStore from "../stores/blog";

type BlogListProps = {
  blogs: BlogItem[];
};

const BlogList = observer(({ blogs }: BlogListProps) => {
  const itemHeight = 40;
  const viewportHeight = 520;
  const overscan = 6;
  const [scrollTop, setScrollTop] = useState(0);

  const totalHeight = blogs.length * itemHeight;
  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const visibleCount = Math.ceil(viewportHeight / itemHeight) + overscan * 2;
  const endIndex = Math.min(blogs.length, startIndex + visibleCount);

  const visibleBlogs = useMemo(() => blogs.slice(startIndex, endIndex), [blogs, startIndex, endIndex]);

  return (
    <div
      style={{
        backgroundColor: "#ffffff",
        border: "1px solid #e5e7eb",
        borderRadius: "10px",
        overflow: "hidden",
        boxShadow: "0 8px 20px rgba(15, 23, 42, 0.06)",
        height: `${viewportHeight}px`,
      }}
      onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
    >
      <div style={{ height: `${totalHeight}px`, position: "relative" }}>
        {visibleBlogs.map((blog, index) => {
          const realIndex = startIndex + index;

          return (
            <div
              key={`${blog.title}-${realIndex}`}
              className="list-item"
              onClick={() => blogStore.selectBlog(blog.title)}
              style={{
                position: "absolute",
                top: `${realIndex * itemHeight}px`,
                left: 0,
                right: 0,
                height: "40px",
                boxSizing: "border-box",
                display: "flex",
                alignItems: "center",
                padding: "0 12px",
                cursor: "pointer",
                userSelect: "none",
                transition: "all 0.2s ease",
                background:
                  blogStore.selectedBlogTitle === blog.title
                    ? "linear-gradient(90deg, #e0e7ff 0%, #ede9fe 100%)"
                    : "#ffffff",
                color: blogStore.selectedBlogTitle === blog.title ? "#312e81" : "#334155",
                fontWeight: blogStore.selectedBlogTitle === blog.title ? 700 : 500,
                borderBottom: realIndex === blogs.length - 1 ? "none" : "1px solid #f1f5f9",
              }}
            >
              {blog.title}
            </div>
          );
        })}
      </div>
    </div>
  );
});

export default BlogList;