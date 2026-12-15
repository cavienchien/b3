// Dữ liệu mẫu khởi tạo cho MXH kèm bộ hình ảnh AI tích hợp sẵn trong dự án
import post1Img from "../assets/images/post1.jpg";
import post2Img from "../assets/images/post2.jpg";
import post3Img from "../assets/images/post3.jpg";
import post4Img from "../assets/images/post4.jpg";
import post5Img from "../assets/images/post5.jpg";
import avatarChauImg from "../assets/images/avatar-chau.jpg";
import wall1Img from "../assets/images/wall1.jpg";
import wall2Img from "../assets/images/wall2.jpg";
import wall3Img from "../assets/images/wall3.jpg";
import wall4Img from "../assets/images/wall4.jpg";

export const CLASS_FRIENDS = [
  {
    id: "minh-anh",
    name: "Nguyễn Minh Anh",
    shortName: "Minh Anh",
    handle: "@minhanh",
    avatarText: "MA",
    avatarBg: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
    status: "Đang code React",
    online: true,
  },
  {
    id: "quoc-bao",
    name: "Trần Quốc Bảo",
    shortName: "Quốc Bảo",
    handle: "@quocbao",
    avatarText: "QB",
    avatarBg: "linear-gradient(135deg, #06b6d4, #2563eb)",
    status: "Vừa xong bài lab",
    online: true,
  },
  {
    id: "hoai-nam",
    name: "Lê Hoài Nam",
    shortName: "Hoài Nam",
    handle: "@hoainam",
    avatarText: "HN",
    avatarBg: "linear-gradient(135deg, #f59e0b, #ef4444)",
    status: "Cà phê học bài",
    online: false,
  },
  {
    id: "thu-ha",
    name: "Phạm Thu Hà",
    shortName: "Thu Hà",
    handle: "@thuha",
    avatarText: "TH",
    avatarBg: "linear-gradient(135deg, #ec4899, #8b5cf6)",
    status: "Thích màu hồng",
    online: true,
  },
  {
    id: "gia-huy",
    name: "Võ Gia Huy",
    shortName: "Gia Huy",
    handle: "@giahuy",
    avatarText: "GH",
    avatarBg: "linear-gradient(135deg, #10b981, #0ea5e9)",
    status: "Đang học nhóm ở sân trường",
    online: true,
  },
];

export const INITIAL_POSTS = [
  {
    id: 1,
    authorId: "minh-anh",
    author: "Nguyễn Minh Anh",
    avatarText: "MA",
    avatarBg: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
    time: "08:30",
    content: "Hôm nay bắt đầu học React!",
    likes: 4,
    liked: false,
    image: post1Img,
    cardBg: "linear-gradient(135deg, #1d4ed8, #7c3aed)",
    cardEmoji: "⚛️",
    cardLabel: "Day 1 với React + Vite",
    comments: [
      {
        id: 101,
        author: "CHÂU",
        time: "08:32",
        text: "Cố lên nha, React cuốn lắm!",
        replies: [
          {
            id: 1011,
            author: "Nguyễn Minh Anh",
            time: "08:35",
            text: "Cảm ơn Châu nhiều nha!",
          },
        ],
      },
    ],
  },
  {
    id: 2,
    authorId: "quoc-bao",
    author: "Trần Quốc Bảo",
    avatarText: "QB",
    avatarBg: "linear-gradient(135deg, #06b6d4, #2563eb)",
    time: "09:15",
    content: "Mình vừa tạo Component đầu tiên.",
    likes: 7,
    liked: false,
    image: post2Img,
    cardBg: "linear-gradient(135deg, #0f766e, #0284c7)",
    cardEmoji: "🧩",
    cardLabel: "First Component Done",
    comments: [
      {
        id: 102,
        author: "Lê Hoài Nam",
        time: "09:18",
        text: "Xịn quá bro!",
        replies: [],
      },
    ],
  },
  {
    id: 3,
    authorId: "hoai-nam",
    author: "Lê Hoài Nam",
    avatarText: "HN",
    avatarBg: "linear-gradient(135deg, #f59e0b, #ef4444)",
    time: "10:00",
    content: "Props giúp tái sử dụng giao diện.",
    likes: 2,
    liked: false,
    image: post3Img,
    cardBg: "linear-gradient(135deg, #b45309, #be123c)",
    cardEmoji: "📦",
    cardLabel: "Reusable UI with Props",
    comments: [],
  },
  {
    id: 4,
    authorId: "thu-ha",
    author: "Phạm Thu Hà",
    avatarText: "TH",
    avatarBg: "linear-gradient(135deg, #ec4899, #8b5cf6)",
    time: "11:20",
    content: "State thay đổi, giao diện cập nhật.",
    likes: 9,
    liked: false,
    image: post4Img,
    cardBg: "linear-gradient(135deg, #be185d, #6d28d9)",
    cardEmoji: "✨",
    cardLabel: "React State Magic",
    comments: [
      {
        id: 103,
        author: "Nguyễn Minh Anh",
        time: "11:25",
        text: "Chuẩn bài luôn!",
        replies: [],
      },
    ],
  },
  {
    id: 5,
    authorId: "gia-huy",
    author: "Võ Gia Huy",
    avatarText: "GH",
    avatarBg: "linear-gradient(135deg, #10b981, #0ea5e9)",
    time: "13:45",
    content: "Cùng xây dựng MXH Mini với cả lớp nào!",
    likes: 3,
    liked: false,
    image: post5Img,
    cardBg: "linear-gradient(135deg, #059669, #0284c7)",
    cardEmoji: "🚀",
    cardLabel: "Teamwork Lớp Ứng dụng Web",
    comments: [
      {
        id: 104,
        author: "Phạm Thu Hà",
        time: "13:50",
        text: "Giao diện sáng đẹp quá luôn!",
        replies: [],
      },
    ],
  },
];

export const INITIAL_PROFILE = {
  name: "CHÂU",
  handle: "@chaungocminhthu",
  avatarText: "C",
  avatarEmoji: "🌙",
  avatarImage: avatarChauImg,
  avatarBg: "linear-gradient(135deg, #ff4fa3, #7c3aed)",
  statusBubble: "hello i'm here",
  bios: ["đi ngủ", "cần đi ngủ", "rất thiếu ngủ"],
  interests: [
    {
      id: "int-1",
      name: "MrBeast",
      emoji: "💸",
      bg: "linear-gradient(135deg, #06b6d4, #2563eb)",
    },
    {
      id: "int-2",
      name: "Lisa",
      emoji: "🦋",
      bg: "linear-gradient(135deg, #ec4899, #f59e0b)",
    },
    {
      id: "int-3",
      name: "Jisoo",
      emoji: "🌹",
      bg: "linear-gradient(135deg, #f43f5e, #8b5cf6)",
    },
    {
      id: "int-4",
      name: "Stitch",
      emoji: "💙",
      bg: "linear-gradient(135deg, #3b82f6, #06b6d4)",
    },
    {
      id: "int-5",
      name: "Sakamoto Days",
      emoji: "🍜",
      bg: "linear-gradient(135deg, #f97316, #ef4444)",
    },
  ],
  wallPhotos: [
    {
      id: "wall-1",
      caption: "Đi trà sữa sau giờ học",
      date: "12/12",
      rotate: -4,
      borderType: "neon",
      bg: "linear-gradient(135deg, #1e1b4b, #4f46e5)",
      emoji: "🧋",
      image: wall1Img,
    },
    {
      id: "wall-2",
      caption: "Ngủ bù cuối tuần",
      date: "10/12",
      rotate: 3,
      borderType: "white",
      bg: "linear-gradient(135deg, #312e81, #9333ea)",
      emoji: "🛌",
      image: wall2Img,
    },
    {
      id: "wall-3",
      caption: "Playlist cày đêm",
      date: "08/12",
      rotate: -2,
      borderType: "white",
      bg: "linear-gradient(135deg, #0f172a, #0ea5e9)",
      emoji: "🎧",
      image: wall3Img,
    },
    {
      id: "wall-4",
      caption: "Góc học tập 2AM",
      date: "05/12",
      rotate: 4,
      borderType: "neon",
      bg: "linear-gradient(135deg, #4c1d95, #ec4899)",
      emoji: "💻",
      image: wall4Img,
    },
  ],
};

export const INITIAL_CONVERSATIONS = {
  "minh-anh": [
    {
      id: "m1",
      sender: "them",
      text: "Châu ơi làm tới phần nào của bài React rồi?",
      time: "08:35",
      reaction: "",
    },
    {
      id: "m2",
      sender: "me",
      text: "Mình đang dựng giao diện MXH nè!",
      time: "08:37",
      reaction: "❤️",
    },
  ],
  "quoc-bao": [
    {
      id: "m3",
      sender: "them",
      text: "Nay đẩy bài lên GitHub chung luôn nha.",
      time: "09:20",
      reaction: "👍",
    },
  ],
  "hoai-nam": [
    {
      id: "m4",
      sender: "them",
      text: "Cái nút chia sẻ bài viết vào chat hay ghê.",
      time: "10:12",
      reaction: "",
    },
  ],
  "thu-ha": [
    {
      id: "m5",
      sender: "them",
      text: "MY WALL màu hồng nhìn đúng vibe Yope luôn á!",
      time: "11:25",
      reaction: "😂",
    },
  ],
  "gia-huy": [
    {
      id: "m6",
      sender: "them",
      text: "Tụi mình ngồi sân trường làm bài nhóm nè, Châu ra không?",
      time: "13:48",
      reaction: "",
    },
  ],
};
