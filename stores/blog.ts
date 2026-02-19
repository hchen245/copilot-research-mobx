import { makeAutoObservable, runInAction } from "mobx";
import userStore from "./user";

type BlogItem = {
  title: string;
  detail: string;
  author?: string;
  comments?: CommentItem[];
  recording?: GomokuRecording;
};

type GomokuPlayer = "black" | "white";

type GomokuMove = {
  player: GomokuPlayer;
  row: number;
  col: number;
};

type GomokuRecording = {
  boardSize: number;
  winner: GomokuPlayer;
  moves: GomokuMove[];
};

type CommentItem = {
  author: string;
  text: string;
};

type CommentUndoItem = {
  blogTitle: string;
};

class BlogStore {
  blogs: BlogItem[] = [];
  filteredBlogs: BlogItem[] = [];

  selectedBlogTitle = "Morning";
  searchKeywords = "";
  formVisible = false;
  formMode: "create" | "edit" = "create";
  isLoading = false;
  isSearching = false;
  isBulkAppending = false;
  hasFetched = false;
  searchRequestId = 0;
  commentUndoStack: CommentUndoItem[] = [];
  blogReplayVisible = false;
  blogReplayRecording: GomokuRecording | null = null;
  blogReplayIndex = 0;
  blogReplayIsPlaying = false;
  blogReplayTimerId: number | null = null;

  constructor() {
    makeAutoObservable(this, {}, { autoBind: true });
  }

  normalizeBlog(blog: BlogItem): BlogItem {
    return {
      title: blog.title,
      detail: blog.detail,
      author: blog.author,
      comments: Array.isArray(blog.comments) ? blog.comments : [],
      recording: blog.recording,
    };
  }

  async fetchBlogs() {
    if (this.isLoading || this.hasFetched) {
      return;
    }

    this.isLoading = true;

    try {
      const response = await fetch("/api/blogs");

      if (!response.ok) {
        throw new Error(`Failed to fetch blogs: ${response.status}`);
      }

      const data: { blogs: BlogItem[] } = await response.json();

      runInAction(() => {
        this.blogs = Array.isArray(data.blogs) ? data.blogs.map(this.normalizeBlog) : [];
        if (!this.searchKeywords.trim()) {
          this.filteredBlogs = this.blogs;
        }
        const hasCurrentSelection = this.blogs.some((blog) => blog.title === this.selectedBlogTitle);
        if (!hasCurrentSelection) {
          this.selectedBlogTitle = this.blogs[0]?.title ?? "";
        }
      });
    } catch (error) {
      console.error(error);
    } finally {
      runInAction(() => {
        this.isLoading = false;
        this.hasFetched = true;
      });
    }
  }

  selectBlog(title: string) {
    this.selectedBlogTitle = title;
  }

  async searchBlogs(keywords: string) {
    const trimmedKeywords = keywords.trim();
    this.searchKeywords = keywords;

    if (!trimmedKeywords) {
      this.filteredBlogs = this.blogs;
      this.isSearching = false;
      return;
    }

    const currentRequestId = this.searchRequestId + 1;
    this.searchRequestId = currentRequestId;
    this.isSearching = true;

    try {
      const response = await fetch(`/api/search_blogs?keywords=${encodeURIComponent(trimmedKeywords)}`);

      if (!response.ok) {
        throw new Error(`Failed to search blogs: ${response.status}`);
      }

      const data: { blogs: BlogItem[] } = await response.json();

      runInAction(() => {
        if (currentRequestId !== this.searchRequestId) {
          return;
        }

        this.filteredBlogs = Array.isArray(data.blogs) ? data.blogs.map(this.normalizeBlog) : [];
        this.isSearching = false;
      });
    } catch (error) {
      runInAction(() => {
        if (currentRequestId !== this.searchRequestId) {
          return;
        }

        this.filteredBlogs = [];
        this.isSearching = false;
      });
      console.error(error);
    }
  }

  createRandomBlog() {
    const randomDigits = Math.floor(Math.random() * 1_000_000_000_000)
      .toString()
      .padStart(12, "0");

    return {
      title: `RandomBlog-${randomDigits}`,
      detail: "Random Detail",
      author: "",
      comments: [],
    };
  }

  async appendRandomBlogs(count: number) {
    if (this.isBulkAppending || count <= 0) {
      return;
    }

    this.isBulkAppending = true;
    const batchSize = 2000;
    let appended = 0;

    while (appended < count) {
      const currentBatchSize = Math.min(batchSize, count - appended);
      const batch: BlogItem[] = [];

      for (let index = 0; index < currentBatchSize; index += 1) {
        batch.push(this.createRandomBlog());
      }

      runInAction(() => {
        this.blogs.push(...batch);

        if (!this.searchKeywords.trim()) {
          this.filteredBlogs = this.blogs;
        }

        if (!this.selectedBlogTitle && this.blogs[0]) {
          this.selectedBlogTitle = this.blogs[0].title;
        }
      });

      appended += currentBatchSize;
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
    }

    runInAction(() => {
      this.isBulkAppending = false;
    });
  }

  isTitleDuplicated(title: string, excludeTitle = "") {
    const normalizedTitle = title.trim().toLowerCase();
    const normalizedExcludeTitle = excludeTitle.trim().toLowerCase();
    return this.blogs.some(
      (blog) =>
        blog.title.trim().toLowerCase() === normalizedTitle &&
        blog.title.trim().toLowerCase() !== normalizedExcludeTitle
    );
  }

  addBlog(blog: BlogItem) {
    const title = blog.title.trim();
    const detail = blog.detail.trim();

    if (!title || this.isTitleDuplicated(title)) {
      return false;
    }

    this.blogs.push({ title, detail, author: userStore.username || "", comments: [] });
    this.selectedBlogTitle = title;
    if (!this.searchKeywords.trim()) {
      this.filteredBlogs = this.blogs;
    }
    return true;
  }

  addBlogWithRecording(title: string, detail: string, recording: GomokuRecording) {
    const normalizedTitle = title.trim();
    const normalizedDetail = detail.trim();

    if (!normalizedTitle || this.isTitleDuplicated(normalizedTitle)) {
      return false;
    }

    this.blogs.push({
      title: normalizedTitle,
      detail: normalizedDetail,
      author: userStore.username || "",
      comments: [],
      recording,
    });
    this.selectedBlogTitle = normalizedTitle;
    if (!this.searchKeywords.trim()) {
      this.filteredBlogs = this.blogs;
    }
    return true;
  }

  updateSelectedBlog(blog: BlogItem) {
    const selectedIndex = this.blogs.findIndex((item) => item.title === this.selectedBlogTitle);

    if (selectedIndex < 0) {
      return false;
    }

    const title = blog.title.trim();
    const detail = blog.detail.trim();
    const currentTitle = this.blogs[selectedIndex].title;

    if (!title || this.isTitleDuplicated(title, currentTitle)) {
      return false;
    }

    const previousBlog = this.blogs[selectedIndex];
    this.blogs[selectedIndex] = {
      ...previousBlog,
      title,
      detail,
    };
    this.selectedBlogTitle = title;
    if (!this.searchKeywords.trim()) {
      this.filteredBlogs = this.blogs;
    }
    return true;
  }

  deleteSelectedBlog() {
    const selectedIndex = this.blogs.findIndex((blog) => blog.title === this.selectedBlogTitle);

    if (selectedIndex < 0) {
      return;
    }

    this.blogs.splice(selectedIndex, 1);
    this.selectedBlogTitle = this.blogs[0]?.title ?? "";
    if (!this.searchKeywords.trim()) {
      this.filteredBlogs = this.blogs;
    }
  }

  addCommentToSelectedBlog(text: string) {
    const selected = this.selectedBlog;
    const trimmedText = text.trim();

    if (!selected || !trimmedText) {
      return false;
    }

    const targetBlog = this.blogs.find((blog) => blog.title === selected.title);

    if (!targetBlog) {
      return false;
    }

    if (!Array.isArray(targetBlog.comments)) {
      targetBlog.comments = [];
    }

    targetBlog.comments.push({
      author: userStore.username || "Anonymous",
      text: trimmedText,
    });
    this.commentUndoStack.push({ blogTitle: targetBlog.title });

    return true;
  }

  openBlogReplay(recording: GomokuRecording) {
    this.stopBlogReplay();
    this.blogReplayRecording = recording;
    this.blogReplayVisible = true;
    this.blogReplayIndex = 0;
  }

  closeBlogReplay() {
    this.stopBlogReplay();
    this.blogReplayVisible = false;
    this.blogReplayRecording = null;
    this.blogReplayIndex = 0;
  }

  startBlogReplay() {
    if (!this.blogReplayRecording || this.blogReplayRecording.moves.length === 0) {
      return;
    }

    this.stopBlogReplay();
    this.blogReplayIndex = 0;
    this.blogReplayIsPlaying = true;

    this.blogReplayTimerId = window.setInterval(() => {
      if (!this.blogReplayRecording) {
        this.stopBlogReplay();
        return;
      }

      if (this.blogReplayIndex >= this.blogReplayRecording.moves.length) {
        this.stopBlogReplay();
        this.blogReplayIndex = this.blogReplayRecording.moves.length;
        return;
      }

      this.blogReplayIndex += 1;
    }, 1000);
  }

  pauseBlogReplay() {
    this.stopBlogReplay();
  }

  stopBlogReplay() {
    if (this.blogReplayTimerId !== null) {
      window.clearInterval(this.blogReplayTimerId);
      this.blogReplayTimerId = null;
    }

    this.blogReplayIsPlaying = false;
  }

  setBlogReplayIndex(index: number) {
    if (!this.blogReplayRecording) {
      return;
    }

    const clamped = Math.max(0, Math.min(index, this.blogReplayRecording.moves.length));
    this.blogReplayIndex = clamped;
  }

  buildBoardFromRecording(moveCount: number) {
    const boardSize = this.blogReplayRecording?.boardSize ?? 15;
    const board = Array.from({ length: boardSize }, () => Array.from({ length: boardSize }, () => null));

    if (!this.blogReplayRecording) {
      return board;
    }

    for (let index = 0; index < moveCount; index += 1) {
      const move = this.blogReplayRecording.moves[index];
      board[move.row][move.col] = move.player;
    }

    return board;
  }

  undoLastComment() {
    const lastAction = this.commentUndoStack.pop();

    if (!lastAction) {
      return;
    }

    const targetBlog = this.blogs.find((blog) => blog.title === lastAction.blogTitle);

    if (!targetBlog?.comments?.length) {
      return;
    }

    targetBlog.comments.pop();
  }

  get canUndoComment() {
    return this.commentUndoStack.length > 0;
  }

  get blogReplayBoard() {
    return this.buildBoardFromRecording(this.blogReplayIndex);
  }

  get blogReplayMoveNumber() {
    return this.blogReplayIndex;
  }

  toggleCreateForm() {
    if (this.formVisible && this.formMode === "create") {
      this.formVisible = false;
      return;
    }

    this.formMode = "create";
    this.formVisible = true;
  }

  toggleEditForm() {
    if (!this.selectedBlog) {
      return;
    }

    if (this.formVisible && this.formMode === "edit") {
      this.formVisible = false;
      return;
    }

    this.formMode = "edit";
    this.formVisible = true;
  }

  hideForm() {
    this.formVisible = false;
  }

  get selectedBlog(): BlogItem | undefined {
    return this.blogs.find((blog) => blog.title === this.selectedBlogTitle) ?? this.blogs[0];
  }
}

const blogStore = new BlogStore();

export type { BlogItem };
export default blogStore;