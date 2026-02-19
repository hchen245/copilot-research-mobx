import { useEffect } from "react";
import { observer } from "mobx-react-lite";
import Header from "./components/Header";
import Main from "./components/Main";
import BlogForm from "./components/BlogForm";
import BlogReplayModal from "./components/BlogReplayModal";
import Login from "./pages/Login";
import Game from "./pages/Game";
import Rooms from "./pages/Rooms";
import Chat from "./pages/Chat";
import blogStore from "./stores/blog";
import routeStore from "./stores/route";

const App = observer(() => {
  useEffect(() => {
    blogStore.fetchBlogs();
  }, []);

  useEffect(() => {
    const handleKeydown = (event: KeyboardEvent) => {
      const isUndoPressed = (event.ctrlKey || event.metaKey) && !event.shiftKey && event.key.toLowerCase() === "z";

      if (!isUndoPressed) {
        return;
      }

      if (routeStore.currentRoute === "/game" || !blogStore.canUndoComment) {
        return;
      }

      event.preventDefault();
      blogStore.undoLastComment();
    };

    window.addEventListener("keydown", handleKeydown);

    return () => {
      window.removeEventListener("keydown", handleKeydown);
    };
  }, []);

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Header />
      {routeStore.currentRoute.startsWith("/chat/") ? (
        <Chat roomId={routeStore.currentRoute.replace("/chat/", "")} />
      ) : routeStore.currentRoute === "/login" ? (
        <Login />
      ) : routeStore.currentRoute === "/game" ? (
        <Game />
      ) : routeStore.currentRoute === "/rooms" ? (
        <Rooms />
      ) : blogStore.isLoading ? (
        <div style={{ padding: "20px", color: "#334155", fontSize: "20px" }}>Blog is loading</div>
      ) : (
        <Main />
      )}
      <BlogForm />
      <BlogReplayModal />
    </div>
  );
});

export default App;