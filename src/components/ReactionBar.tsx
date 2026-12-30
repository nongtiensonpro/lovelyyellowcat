import React, { useState, useEffect, useRef, useCallback } from "react";
import { getSupabaseBrowserClient } from "../lib/supabaseBrowser";
// Phase 5: pure particle physics (unit-tested) — spawn + step
import { spawnBurst, stepParticles, type Particle } from "./article/particleBurst";

const supabaseClient = getSupabaseBrowserClient();

const EMOJIS = ["💾", "📼", "🌊", "🎮", "🌸"];

interface Reaction {
  emoji: string;
  profile_id: string;
}

interface ReactionBarProps {
  articleId: string;
  currentUser: {
    id: string;
  } | null;
}

export const ReactionBar: React.FC<ReactionBarProps> = ({ articleId, currentUser }) => {
  // Phase 8: live region cho screen reader khi reactions đổi (aria-live)
  const [liveMsg, setLiveMsg] = useState("");
  const [reactions, setReactions] = useState<Reaction[]>([]);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  const animationFrameRef = useRef<number | null>(null);

  // Tải danh sách cảm xúc hiện có từ database (đọc công khai, không cần xác thực)
  // useCallback — deps thật (articleId): cho phép effect phụ thuộc an toàn (exhaustive-deps)
  const fetchReactions = useCallback(async () => {
    const { data, error } = await supabaseClient
      .from("reactions")
      .select("emoji, profile_id")
      .eq("article_id", articleId);

    if (!error && data) {
      setReactions(data);
      setLiveMsg(`${data.length} biểu tượng cảm xúc đã ghi nhận.`);
    }
  }, [articleId]);

  useEffect(() => {
    fetchReactions();

    // Kết nối Supabase Realtime lắng nghe các sự thay đổi bày tỏ cảm xúc (đọc công khai)
    const channel = supabaseClient
      .channel(`reactions-realtime-${articleId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "reactions",
          filter: `article_id=eq.${articleId}`
        },
        () => {
          // Bất kỳ sự thêm/xóa nào cũng kích hoạt tải lại để đồng bộ chính xác
          fetchReactions();
        }
      )
      .subscribe();

    return () => {
      supabaseClient.removeChannel(channel);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [articleId, fetchReactions]);

  // Vòng lặp cập nhật chuyển động cho các hạt bay (Particles)
  useEffect(() => {
    if (particles.length === 0) return;

    const updateParticles = () => {
      setParticles((prev) => stepParticles(prev));

      animationFrameRef.current = requestAnimationFrame(updateParticles);
    };

    animationFrameRef.current = requestAnimationFrame(updateParticles);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [particles.length]);

  // Tạo hiệu ứng hạt nổ tung (Particle Explosion)
  const triggerParticles = (emoji: string, buttonRect: DOMRect) => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return; // Chặn chuyển động hạt nổ tung theo thiết lập của hệ thống người dùng
    }
    // Vị trí trung tâm nút làm gốc nổ
    const originX = buttonRect.left + buttonRect.width / 2 + window.scrollX;
    const originY = buttonRect.top + buttonRect.height / 2 + window.scrollY;

    const newParticles = spawnBurst(emoji, originX, originY, 8);

    setParticles((prev) => [...prev, ...newParticles]);
  };

  // Người dùng ấn thích / bỏ thích Emoji — gửi qua API route phía server
  const handleReact = async (emoji: string, e: React.MouseEvent<HTMLButtonElement>) => {
    if (!currentUser) {
      setErrorMessage("Vui lòng đăng nhập Google để bày tỏ cảm xúc nghệ thuật!");
      setTimeout(() => setErrorMessage(null), 3000);
      return;
    }

    // Lưu vị trí nút NGAY LẬP TỨC (đồng bộ) trước khi React xoá e.currentTarget sau async
    const buttonRect = e.currentTarget.getBoundingClientRect();

    const userReaction = reactions.find(
      (r) => r.profile_id === currentUser.id && r.emoji === emoji
    );

    setErrorMessage(null);

    try {
      const response = await fetch("/api/reactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          article_id: articleId,
          emoji: emoji,
          action: userReaction ? "remove" : "add"
        })
      });

      const result = await response.json();

      if (!response.ok) {
        const msg = result.error || `Lỗi HTTP ${response.status}`;
        setErrorMessage(`Không thể cập nhật cảm xúc: ${msg}`);
        setTimeout(() => setErrorMessage(null), 5000);
      } else {
        // Chỉ bùng nổ hạt neon khi thích thành công (không phải bỏ thích)
        if (!userReaction) {
          triggerParticles(emoji, buttonRect);
        }
        fetchReactions(); // Đồng bộ lại ngay lập tức
      }
    } catch (err ) {
      console.error("Lỗi mạng handleReact:", err);
      setErrorMessage(`Lỗi kết nối: ${err instanceof Error ? err.message : String(err)}`);
      setTimeout(() => setErrorMessage(null), 5000);
    }
  };

  // Tính toán số lượng và trạng thái nút của từng Emoji
  const getEmojiStats = (emoji: string) => {
    const list = reactions.filter((r) => r.emoji === emoji);
    const count = list.length;
    const hasReacted = currentUser
      ? list.some((r) => r.profile_id === currentUser.id)
      : false;

    return { count, hasReacted };
  };

  return (
    <>
      <div aria-live="polite" aria-atomic="true" className="sr-only">{liveMsg}</div>
      <div className="relative font-retro text-black mt-6 mb-4 select-none">
      {/* Thông báo lỗi Win95 mini */}
      {errorMessage && (
        <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 bg-win-gray border border-win-dark p-1.5 shadow-md text-[10px] font-bold text-red-700 z-50">
          ⚠️ {errorMessage}
        </div>
      )}

      {/* Container thanh emoji */}
      <div className="win95-container p-1 bg-win-gray flex flex-wrap items-center justify-between gap-1">
        <div className="win95-header py-0.5 px-2 bg-gradient-to-r from-sticker-purple to-vapor-blue-dark mr-3">
          <span className="text-[10px]">REACTION_DECK.DLL</span>
        </div>

        <div className="flex gap-1.5 sm:gap-2 flex-1 min-w-0 justify-around flex-wrap">
          {EMOJIS.map((emoji) => {
            const { count, hasReacted } = getEmojiStats(emoji);
            return (
              <button
                key={emoji}
                type="button"
                onClick={(e) => handleReact(emoji, e)}
                className={`win95-btn flex items-center gap-1 px-2 sm:px-3 py-1 font-bold text-xs min-h-[32px] ${
                  hasReacted 
                    ? "bg-vapor-pink/20 border-vapor-pink shadow-inner text-purple-800 scale-[0.98]" 
                    : "bg-win-gray text-black hover:bg-web-gray-panel"
                } transition-all`}
              >
                <span className={`text-base filter saturate-150 ${hasReacted ? "animate-pulse" : ""}`}>
                  {emoji}
                </span>
                <span className="font-mono text-[10px]">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Khung vẽ các hạt Neon Particles bung tỏa */}
      {particles.map((p) => (
        <span
          key={p.id}
          className="fixed pointer-events-none text-lg select-none filter drop-shadow-[0_0_8px_var(--color-vapor-pink)] z-toast"
          style={{
            left: `${p.x}px`,
            top: `${p.y}px`,
            opacity: p.opacity,
            transform: `translate(-50%, -50%) scale(${p.scale})`,
            transition: "opacity 30ms linear"
          }}
        >
          {p.emoji}
        </span>
      ))}
    </div>
    </>
  );
};
