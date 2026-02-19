import { useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import blogStore from "../stores/blog";

const Search = observer(() => {
  const [keywords, setKeywords] = useState(blogStore.searchKeywords);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      blogStore.searchBlogs(keywords);
    }, 250);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [keywords]);

  return (
    <div style={{ width: "200px", boxSizing: "border-box", marginBottom: "12px" }}>
      <input
        value={keywords}
        onChange={(event) => setKeywords(event.target.value)}
        placeholder="Search Blogs"
        style={{
          width: "100%",
          height: "38px",
          boxSizing: "border-box",
          border: "1px solid #cbd5e1",
          borderRadius: "8px",
          padding: "0 12px",
          outline: "none",
        }}
      />
    </div>
  );
});

export default Search;