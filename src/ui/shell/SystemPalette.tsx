// SystemPalette.tsx — một hệ duy nhất cho tìm kiếm toàn cục + bảng lệnh (ADR-0005, v6 Phase 2).
// Gộp SearchModal + CommandPalette: Ctrl/Cmd+K (hoặc "/" khi không gõ trong input) mở;
// gõ để lọc lệnh điều hướng + tìm bài viết/tranh/nghệ sĩ qua /api/search (debounce, abort).
import React, { useState, useEffect, useRef, useCallback, useSyncExternalStore } from "react";
import { useFocusTrap } from "../../lib/a11y";
import { getCommands, subscribeCommands, filterCommands } from "./commands";
import "./defaultCommands";

interface ArticleResult {
  id: string;
  title: string;
  slug: string;
  excerpt?: string | null;
}
interface ArtworkResult {
  id: string;
  title?: string | null;
}
interface ArtistResult {
  id: string;
  full_name?: string | null;
}
interface UnifiedResults {
  articles: ArticleResult[];
  artworks: ArtworkResult[];
  artists: ArtistResult[];
}
const EMPTY_RESULTS: UnifiedResults = { articles: [], artworks: [], artists: [] };

type Role = "public" | "auth" | "admin";

interface Option {
  key: string;
  group: string;
  icon: string;
  label: string;
  hint?: string;
  run: () => void;
}

export interface SystemPaletteProps {
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  role?: Role;
}

const SECTION_HEADER_CLASS =
  "font-retro text-[10px] font-bold uppercase tracking-widest text-purple-800 border-b border-vapor-purple/30 pb-1 mb-1 mt-2 first:mt-0";

export function SystemPalette({ open, onOpen, onClose, role = "public" }: SystemPaletteProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<UnifiedResults>(EMPTY_RESULTS);
  const [selected, setSelected] = useState(0);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const all = useSyncExternalStore(subscribeCommands, getCommands, getCommands);
  const commands = filterCommands(all, query, role);

  const close = useCallback(() => {
    setQuery("");
    setSelected(0);
    onClose();
  }, [onClose]);

  useFocusTrap(dialogRef, open, close);

  // Phím tắt toàn cục: một listener duy nhất cho palette
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        !!target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) close();
        else onOpen();
        return;
      }
      if (e.key === "/" && !typing && !open && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        onOpen();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpen, close]);

  // Focus input + khóa scroll nền khi mở
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => inputRef.current?.focus(), 0);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      clearTimeout(t);
      document.body.style.overflow = prev;
    };
  }, [open]);

  // Tìm kiếm nội dung qua /api/search
  useEffect(() => {
    if (!open || !query.trim()) {
      setResults(EMPTY_RESULTS);
      setLoading(false);
      return;
    }
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}`, { signal: ctrl.signal });
        if (res.ok) {
          const data = await res.json();
          setResults({
            articles: Array.isArray(data.articles) ? data.articles : [],
            artworks: Array.isArray(data.artworks) ? data.artworks : [],
            artists: Array.isArray(data.artists) ? data.artists : [],
          });
        }
      } catch {
        /* abort / lỗi mạng — giữ kết quả cũ */
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [query, open]);

  const options: Option[] = [];
  for (const c of commands) {
    options.push({
      key: `cmd:${c.id}`,
      group: "Lệnh",
      icon: c.icon ?? "▶",
      label: c.label,
      hint: (c.keywords ?? []).slice(0, 2).join(" · "),
      run: () => {
        const action = c.action;
        close();
        action();
      },
    });
  }
  for (const a of results.articles) {
    options.push({
      key: `article:${a.id}`,
      group: "Bài viết",
      icon: "📰",
      label: a.title,
      hint: a.excerpt?.slice(0, 60),
      run: () => {
        close();
        window.location.href = `/articles/${a.slug}`;
      },
    });
  }
  for (const w of results.artworks) {
    options.push({
      key: `artwork:${w.id}`,
      group: "Tranh cộng đồng",
      icon: "🖼️",
      label: w.title || "Tác phẩm không tên",
      run: () => {
        close();
        window.location.href = `/gallery/${w.id}`;
      },
    });
  }
  for (const u of results.artists) {
    options.push({
      key: `artist:${u.id}`,
      group: "Nghệ sĩ",
      icon: "🎨",
      label: u.full_name || "Nghệ sĩ ẩn danh",
      run: () => {
        close();
        window.location.href = `/profile/${u.id}`;
      },
    });
  }

  useEffect(() => {
    setSelected(0);
  }, [query, results]);

  if (!open) return null;

  const grouped = new Map<string, Option[]>();
  for (const o of options) {
    if (!grouped.has(o.group)) grouped.set(o.group, []);
    grouped.get(o.group)!.push(o);
  }
  let flatIndex = -1;
  const indexOf = new Map<string, number>();
  for (const o of options) indexOf.set(o.key, ++flatIndex);

  const execute = (o: Option | undefined) => {
    if (o) o.run();
  };

  return (
    /* eslint-disable jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */
    <div
      className="fixed inset-0 flex items-start justify-center bg-black/60 backdrop-blur-[2px] p-4 pt-16 sm:pt-24 z-command"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Tìm kiếm và bảng lệnh hệ thống"
        tabIndex={-1}
        className="win95-container w-full max-w-2xl font-retro text-black"
      >
        <div className="win95-header px-2">
          <span className="flex items-center gap-1.5 text-xs font-bold">
            <span aria-hidden="true">🔍</span> SYSTEM_PALETTE.EXE
          </span>
          <span className="text-[10px] opacity-80 font-mono">{options.length} mục</span>
        </div>

        <div className="p-2 bg-win-gray border-b-2 border-win-light">
          <input
            ref={inputRef}
            id="system-palette-input"
            autoComplete="off"
            className="w-full bg-white text-black border-2 border-t-win-darkest border-l-win-darkest border-b-win-light border-r-win-light px-2 py-2 text-xs font-retro focus-visible:outline-2 focus-visible:outline-vapor-blue"
            placeholder="Gõ lệnh, tên bài viết, tranh hoặc nghệ sĩ…"
            aria-label="Gõ lệnh hoặc từ khóa tìm kiếm"
            aria-controls="system-palette-list"
            aria-activedescendant={options[selected] ? `palette-opt-${indexOf.get(options[selected].key)}` : undefined}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                close();
                return;
              }
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setSelected((s) => Math.min(s + 1, Math.max(0, options.length - 1)));
                return;
              }
              if (e.key === "ArrowUp") {
                e.preventDefault();
                setSelected((s) => Math.max(s - 1, 0));
                return;
              }
              if (e.key === "Enter") {
                e.preventDefault();
                execute(options[selected]);
              }
            }}
          />
        </div>

        <div
          id="system-palette-list"
          className="bg-win-gray max-h-[55vh] overflow-y-auto p-2"
          role="listbox"
          aria-label="Kết quả tìm kiếm và lệnh"
        >
          {options.length === 0 && !loading && (
            <p className="px-3 py-4 text-center text-xs text-black/70">
              {query.trim() ? <>Không có kết quả khớp &quot;{query}&quot;.</> : "Chưa có lệnh nào được đăng ký."}
            </p>
          )}
          {[...grouped.entries()].map(([group, list]) => (
            <div key={group}>
              <p className={SECTION_HEADER_CLASS}>{group}</p>
              {list.map((o) => {
                const i = indexOf.get(o.key) ?? 0;
                const isSel = i === selected;
                return (
                  <div
                    key={o.key}
                    id={`palette-opt-${i}`}
                    role="option"
                    tabIndex={-1}
                    aria-selected={isSel}
                    className={[
                      "flex items-center gap-2 px-2 py-2 text-xs cursor-pointer",
                      isSel ? "bg-win-titlebar text-white font-bold" : "text-black hover:bg-win-light",
                    ].join(" ")}
                    onClick={() => execute(o)}
                    onMouseEnter={() => setSelected(i)}
                  >
                    <span aria-hidden="true">{o.icon}</span>
                    <span className="flex-1 min-w-0 truncate">{o.label}</span>
                    {o.hint && <span className="hidden sm:inline text-[10px] opacity-70 truncate max-w-[40%]">{o.hint}</span>}
                  </div>
                );
              })}
            </div>
          ))}
          {loading && <p className="px-3 py-2 text-center text-[10px] text-win-darkest">📡 Đang tìm…</p>}
        </div>

        <div className="win95-statusbar px-2 py-0.5 flex items-center justify-between">
          <span className="text-[10px] font-mono">↑↓ di chuyển · Enter chạy · Esc đóng</span>
          <span className="win95-statusbar-panel text-[10px] font-mono">ROLE: {role.toUpperCase()}</span>
        </div>
      </div>
    </div>
  );
}

export default SystemPalette;
