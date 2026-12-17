import { useEffect, useState } from "react";
import "./App.css";
import webBgImg from "./assets/images/web-bg.jpg";
import SidebarNav from "./components/SidebarNav";
import FeedInstagram from "./components/FeedInstagram";
import YopeProfileSpace from "./components/YopeProfileSpace";
import ExplorePanel from "./components/ExplorePanel";
import MessengerChatPopup from "./components/MessengerChatPopup";
import {
  CLASS_FRIENDS,
  INITIAL_CONVERSATIONS,
  INITIAL_POSTS,
  INITIAL_PROFILE,
} from "./data/mockSocialData";

const REACTION_EMOJI_MAP = {
  like: "👍",
  love: "❤️",
  haha: "😆",
  wow: "😮",
  sad: "😢",
};

const STORAGE_KEYS = {
  POSTS: "mxh_posts_v5",
  PROFILE: "mxh_profile_v5",
  CHATS: "mxh_chats_v5",
};

function loadFromStorage(key, fallbackValue) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallbackValue;
  } catch {
    return fallbackValue;
  }
}

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    alert(
      "Bộ nhớ trình duyệt đã đầy (ảnh quá nặng). Hãy thử chọn ảnh nhẹ hơn nhé!"
    );
  }
}

function getCurrentTime() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, "0");
  const m = String(now.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
}

function App() {
  const [activeTab, setActiveTab] = useState("feed");

  // Tìm kiếm & lọc bài viết ở cột Khám phá
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest"); // "newest" | "popular" | "photos"
  const [selectedAuthorId, setSelectedAuthorId] = useState("");

  // Hộp chat nổi kiểu Facebook Messenger (mặc định null -> ẩn hoàn toàn)
  const [chatFriendId, setChatFriendId] = useState(null);
  const [chatMinimized, setChatMinimized] = useState(false);

  // Dữ liệu chính lưu tự động vào localStorage
  const [posts, setPosts] = useState(() =>
    loadFromStorage(STORAGE_KEYS.POSTS, INITIAL_POSTS)
  );
  const [profile, setProfile] = useState(() =>
    loadFromStorage(STORAGE_KEYS.PROFILE, INITIAL_PROFILE)
  );
  const [conversations, setConversations] = useState(() =>
    loadFromStorage(STORAGE_KEYS.CHATS, INITIAL_CONVERSATIONS)
  );

  // Đồng bộ đường dẫn ảnh AI gốc từ Vite (tránh lỗi vỡ ảnh khi đổi đường dẫn /b3/), giữ nguyên ảnh người dùng upload (data:)
  useEffect(() => {
    setPosts((prev) => {
      let changed = false;
      const updated = prev.map((post) => {
        const sample = INITIAL_POSTS.find((p) => p.id === post.id);
        const isUserUpload = post.image && post.image.startsWith("data:");
        if (sample && !isUserUpload && post.image !== sample.image) {
          changed = true;
          return { ...post, image: sample.image };
        }
        return post;
      });
      return changed ? updated : prev;
    });

    setProfile((prev) => {
      const isUserAvatar =
        prev.avatarImage && prev.avatarImage.startsWith("data:");
      const nextAvatar = isUserAvatar
        ? prev.avatarImage
        : INITIAL_PROFILE.avatarImage;
      const needAvatar = nextAvatar !== prev.avatarImage;

      const updatedWall = (prev.wallPhotos || []).map((photo) => {
        const sample = INITIAL_PROFILE.wallPhotos.find((w) => w.id === photo.id);
        if (!sample) return photo;
        const isUserPhoto = photo.image && photo.image.startsWith("data:");
        const nextImage = isUserPhoto ? photo.image : sample.image;
        const nextSticker =
          photo.sticker !== undefined ? photo.sticker : sample.sticker;
        if (nextImage !== photo.image || nextSticker !== photo.sticker) {
          return { ...photo, image: nextImage, sticker: nextSticker };
        }
        return photo;
      });

      const wallChanged = updatedWall.some(
        (w, i) => w !== (prev.wallPhotos || [])[i]
      );
      if (!needAvatar && !wallChanged) return prev;
      return {
        ...prev,
        avatarImage: nextAvatar,
        wallPhotos: updatedWall,
      };
    });
  }, []);

  // Tự động lưu vào localStorage
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.POSTS, posts);
  }, [posts]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.PROFILE, profile);
  }, [profile]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.CHATS, conversations);
  }, [conversations]);

  // Đồng bộ tiêu đề tab trình duyệt theo số lượng bài viết
  useEffect(() => {
    document.title = `MXH - ${posts.length} bài viết`;
  }, [posts.length]);

  // Đăng bài viết mới (Controlled Form)
  function handleAddPost(content, imageBase64) {
    const newPost = {
      id: Date.now(),
      authorId: "",
      author: profile.name,
      avatarText: profile.avatarEmoji || profile.avatarText,
      avatarImage: profile.avatarImage || "",
      avatarBg: profile.avatarBg,
      time: getCurrentTime(),
      content: content || (imageBase64 ? "" : "Chia sẻ một khoảnh khắc mới ✨"),
      likes: 0,
      myReaction: "",
      reactionSummary: ["❤️"],
      saved: false,
      image: imageBase64,
      comments: [],
    };
    setPosts((prev) => [newPost, ...prev]);
  }

  // Thích / thả cảm xúc (chọn 1 lần, các lần bấm tiếp theo tăng lượt thích +1)
  function handleLike(id, reactionId = "love") {
    const emoji = REACTION_EMOJI_MAP[reactionId] || "❤️";
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== id) return post;
        const baseSummary = post.reactionSummary || ["👍", "❤️"];
        const nextSummary = [
          emoji,
          ...baseSummary.filter((e) => e !== emoji),
        ].slice(0, 3);

        return {
          ...post,
          likes: post.likes + 1,
          myReaction: reactionId,
          reactionSummary: nextSummary,
        };
      })
    );
  }

  // Lưu / bỏ lưu bài viết sang Trang cá nhân
  function handleToggleSavePost(postId) {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId ? { ...post, saved: !post.saved } : post
      )
    );
  }

  // Thêm bình luận mới
  function handleAddComment(postId, text) {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? {
              ...post,
              comments: [
                ...post.comments,
                {
                  id: Date.now(),
                  author: profile.name,
                  time: getCurrentTime(),
                  text,
                  replies: [],
                },
              ],
            }
          : post
      )
    );
  }

  // Trả lời bình luận theo dạng cây Facebook
  function handleAddReply(postId, commentId, text) {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        return {
          ...post,
          comments: post.comments.map((cmt) => {
            if (cmt.id !== commentId) return cmt;
            return {
              ...cmt,
              replies: [
                ...(cmt.replies || []),
                {
                  id: Date.now(),
                  author: profile.name,
                  time: getCurrentTime(),
                  text,
                },
              ],
            };
          }),
        };
      })
    );
  }

  // Xóa riêng từng bản tin
  function handleDeletePost(id) {
    setPosts((prev) => prev.filter((post) => post.id !== id));
  }

  // Khôi phục 5 bài mẫu
  function handleRestorePosts() {
    setPosts(INITIAL_POSTS);
  }

  // Mở / đóng hộp chat nổi kiểu Facebook Messenger
  function handleOpenChat(friendId) {
    setChatFriendId(friendId);
    setChatMinimized(false);
  }

  function handleCloseChat() {
    setChatFriendId(null);
    setChatMinimized(false);
  }

  function handleSendMessage(friendId, text) {
    const newMsg = {
      id: `m-${Date.now()}`,
      sender: "me",
      text,
      time: getCurrentTime(),
      reaction: "",
    };
    setConversations((prev) => ({
      ...prev,
      [friendId]: [...(prev[friendId] || []), newMsg],
    }));
  }

  function handleReactMessage(friendId, msgId, emoji) {
    setConversations((prev) => ({
      ...prev,
      [friendId]: (prev[friendId] || []).map((msg) =>
        msg.id === msgId
          ? { ...msg, reaction: msg.reaction === emoji ? "" : emoji }
          : msg
      ),
    }));
  }

  // Lọc theo thành viên lớp
  function handleSelectAuthor(authorId) {
    setSelectedAuthorId(authorId);
    setActiveTab("feed");
  }

  function handleClearFilter() {
    setSearchQuery("");
    setSortBy("newest");
    setSelectedAuthorId("");
  }

  // Khôi phục toàn bộ dữ liệu mẫu
  function handleResetData() {
    if (!window.confirm("Bạn có muốn khôi phục lại toàn bộ dữ liệu mẫu không?")) {
      return;
    }
    localStorage.removeItem(STORAGE_KEYS.POSTS);
    localStorage.removeItem(STORAGE_KEYS.PROFILE);
    localStorage.removeItem(STORAGE_KEYS.CHATS);
    setPosts(INITIAL_POSTS);
    setProfile(INITIAL_PROFILE);
    setConversations(INITIAL_CONVERSATIONS);
    handleClearFilter();
    handleCloseChat();
    setActiveTab("feed");
  }

  // Lọc & sắp xếp danh sách bài viết
  const filteredPosts = posts
    .filter((post) => {
      if (selectedAuthorId && post.authorId !== selectedAuthorId) return false;
      if (sortBy === "photos" && !post.image) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        return (
          post.author.toLowerCase().includes(q) ||
          post.content.toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) => (sortBy === "popular" ? b.likes - a.likes : 0));

  const selectedFriend = CLASS_FRIENDS.find((f) => f.id === selectedAuthorId);
  const filterParts = [];
  if (selectedFriend) filterParts.push(`Bạn: ${selectedFriend.name}`);
  if (searchQuery.trim()) filterParts.push(`Từ khóa: "${searchQuery.trim()}"`);
  if (sortBy === "popular") filterParts.push("Nhiều thích nhất");
  if (sortBy === "photos") filterParts.push("Chỉ bài có ảnh");
  const activeFilterLabel =
    filterParts.length > 0 ? `Đang lọc — ${filterParts.join(" · ")}` : "";

  const activeChatFriend = CLASS_FRIENDS.find((f) => f.id === chatFriendId);

  return (
    <>
      {/* Hình nền cố định phía dưới */}
      <div
        className="page-bg-fixed"
        style={{ backgroundImage: `url(${webBgImg})` }}
        aria-hidden="true"
      />

      {/* Bố cục 3 cột cố định không bao giờ bị nhảy giao diện */}
      <div className="app-layout">
        {/* Cột 1: Thanh điều hướng */}
        <SidebarNav
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          postCount={posts.length}
          profile={profile}
          onResetData={handleResetData}
        />

        {/* Cột 2: Nội dung chính (Bảng tin hoặc Trang cá nhân) */}
        <main
          className={`center-column ${
            activeTab === "explore" ? "hide-on-mobile" : ""
          }`}
        >
          {activeTab === "profile" ? (
            <YopeProfileSpace
              profile={profile}
              savedPosts={posts.filter((p) => p.saved)}
              onUpdateProfile={setProfile}
              onToggleSavePost={handleToggleSavePost}
            />
          ) : (
            <FeedInstagram
              posts={filteredPosts}
              totalCount={posts.length}
              activeFilterLabel={activeFilterLabel}
              onClearFilter={handleClearFilter}
              onAddPost={handleAddPost}
              onLike={handleLike}
              onToggleSave={handleToggleSavePost}
              onAddComment={handleAddComment}
              onAddReply={handleAddReply}
              onDeletePost={handleDeletePost}
              onRestorePosts={handleRestorePosts}
              onOpenChat={handleOpenChat}
            />
          )}
        </main>

        {/* Cột 3: Tìm kiếm, Lọc & Thành viên lớp cố định bên phải */}
        <div
          className={`right-column ${
            activeTab === "explore" ? "show-on-mobile" : ""
          }`}
        >
          <ExplorePanel
            friends={CLASS_FRIENDS}
            posts={posts}
            searchQuery={searchQuery}
            onSearchChange={(val) => {
              setSearchQuery(val);
              if (activeTab === "profile") setActiveTab("feed");
            }}
            sortBy={sortBy}
            onSortChange={(val) => {
              setSortBy(val);
              if (activeTab === "profile") setActiveTab("feed");
            }}
            selectedAuthorId={selectedAuthorId}
            onSelectAuthor={handleSelectAuthor}
            activeChatFriendId={chatFriendId}
            onOpenChat={handleOpenChat}
          />
        </div>
      </div>

      {/* Hộp chat nổi ở góc dưới bên phải giống Facebook (chỉ hiện khi bấm Nhắn tin) */}
      {activeChatFriend && (
        <MessengerChatPopup
          friend={activeChatFriend}
          messages={conversations[activeChatFriend.id] || []}
          isMinimized={chatMinimized}
          onToggleMinimize={() => setChatMinimized((prev) => !prev)}
          onClose={handleCloseChat}
          onSendMessage={handleSendMessage}
          onReactMessage={handleReactMessage}
        />
      )}
    </>
  );
}

export default App;
