import { useEffect, useState } from "react";
import "./App.css";
import webBgImg from "./assets/images/web-bg.jpg";
import SidebarNav from "./components/SidebarNav";
import FeedInstagram from "./components/FeedInstagram";
import YopeProfileSpace from "./components/YopeProfileSpace";
import ExplorePanel from "./components/ExplorePanel";
import {
  CLASS_FRIENDS,
  INITIAL_NOTES,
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

function App() {
  // Các State chính bám sát yêu cầu Thực hành Buổi 5
  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [showFeed, setShowFeed] = useState(true);
  const [activeTab, setActiveTab] = useState("feed");

  console.log("Render App");

  // Callback cập nhật State bất biến khi nhấn Thích (tăng +1 đúng bảng kiểm thử Buổi 5: 4 -> 5 -> 6)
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

  // useEffect đồng bộ tiêu đề tab trình duyệt theo số lượng bài viết (Bước 7 & 11 Buổi 5)
  useEffect(() => {
    document.title = `MXH - ${posts.length} bài viết`;
  }, [posts.length]);

  return (
    <>
      {/* Hình nền cố định phía dưới (tương thích Laptop, iPad, Điện thoại và Điện thoại gập) */}
      <div
        className="page-bg-fixed"
        style={{ backgroundImage: `url(${webBgImg})` }}
        aria-hidden="true"
      />

      {/* Bố cục 3 cột cố định giúp giao diện luôn đồng đều */}
      <div className="app-layout">
        {/* Cột 1: Thanh điều hướng */}
        <SidebarNav
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          postCount={posts.length}
          profile={INITIAL_PROFILE}
        />

        {/* Cột 2: Nội dung chính (Bảng tin Buổi 5 hoặc Trang cá nhân) */}
        <main
          className={`center-column ${
            activeTab === "explore" ? "hide-on-mobile" : ""
          }`}
        >
          {activeTab === "profile" ? (
            <YopeProfileSpace profile={INITIAL_PROFILE} />
          ) : (
            <FeedInstagram
              posts={posts}
              showFeed={showFeed}
              onToggleFeed={() => setShowFeed((prev) => !prev)}
              onLike={handleLike}
            />
          )}
        </main>

        {/* Cột 3: Bảng Khám phá trưng bày cố định bên phải */}
        <div
          className={`right-column ${
            activeTab === "explore" ? "show-on-mobile" : ""
          }`}
        >
          <ExplorePanel
            friends={CLASS_FRIENDS}
            posts={posts}
            notes={INITIAL_NOTES}
          />
        </div>
      </div>
    </>
  );
}

export default App;
