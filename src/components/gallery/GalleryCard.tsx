// GalleryCard.tsx — card gallery v7. Giữ nguyên kiến trúc chống bug cũ:
// toàn bộ card là MỘT thẻ <a> duy nhất (native link, keyboard/middle-click/modifier),
// FavoriteButton là SIBLING bên ngoài <a> — không interactive lồng nhau, không stopPropagation.
import React from "react";
import { FavoriteButton } from "../FavoriteButton";
import { LazyImage } from "../LazyImage";

export interface GalleryCardProps {
  id: string;
  title: string;
  imageUrl: string;
  authorName: string;
  authorAvatar: string | null;
  reactionCount: number;
  isFavoritesOnly?: boolean;
  currentUser: { id: string } | null;
  /** Gọi khi click trái không modifier — Grid sẽ push URL ?view=<id> và mở lightbox. */
  onOpen: (id: string) => void;
  /** Favorites-only mode: bỏ item khỏi danh sách khi un-favorite. */
  onUnfavorite?: (id: string) => void;
}

export const GalleryCard: React.FC<GalleryCardProps> = ({
  id,
  title,
  imageUrl,
  authorName,
  authorAvatar,
  reactionCount,
  isFavoritesOnly = false,
  currentUser,
  onOpen,
  onUnfavorite,
}) => (
  <article className="win95-container bg-win-gray p-1 flex flex-col group hover:border-vapor-pink transition-colors relative">
    <a
      href={`?view=${encodeURIComponent(id)}`}
      aria-label={`Xem tác phẩm: ${title}`}
      onClick={(event) => {
        if (
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        ) {
          return; // giữ hành vi browser mặc định (tab mới, save link...)
        }
        event.preventDefault();
        onOpen(id);
      }}
      className="block w-full cursor-pointer no-underline text-inherit"
    >
      <div className="win95-header py-0.5 px-2 bg-gradient-to-r from-win-titlebar to-vapor-blue-dark text-[10px] flex justify-between items-center gap-2">
        <span className="truncate font-bold uppercase">{title}</span>
        <span className="text-[9px] opacity-80 font-mono shrink-0">ART_VIEW.DLL</span>
      </div>

      <div className="relative bg-cosmic-mid/10 overflow-hidden aspect-video border border-win-dark flex items-center justify-center">
        <LazyImage
          src={imageUrl}
          alt={title}
          className="w-full h-full object-cover filter saturate-[1.1] contrast-[1.03] sm:group-hover:scale-[1.03] transition-transform duration-300"
          width="480"
          height="360"
        />
        <div className="absolute inset-0 opacity-10 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.2)_50%)] bg-[length:100%_4px] pointer-events-none" />
        <span className="absolute bottom-1.5 left-1.5 z-10 bg-black/75 text-vapor-yellow font-mono text-[9px] font-bold px-1.5 py-0.5 border border-vapor-purple pointer-events-none opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
          🔍 XEM LỚN
        </span>
      </div>

      <div className="p-2 bg-web-gray-dark flex justify-between items-center text-[10px] gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <img
            src={
              authorAvatar ||
              "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=50&auto=format&fit=crop"
            }
            alt={authorName}
            loading="lazy"
            decoding="async"
            className="w-5 h-5 border border-win-dark object-cover filter saturate-150 shrink-0"
          />
          <span className="truncate text-black font-bold">{authorName}</span>
        </div>
        <div className="flex gap-2 text-win-darkest font-mono font-bold shrink-0">
          <span>💜 {reactionCount}</span>
        </div>
      </div>
    </a>

    {/* Favorite là SIBLING của <a> — bất biến chống regression "click card lỡ kích nút tim". */}
    <div className="absolute top-8 right-2 z-20 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity duration-200">
      <FavoriteButton
        submissionId={id}
        currentUser={currentUser}
        variant="icon"
        initialIsFavorited={isFavoritesOnly ? true : undefined}
        onToggle={(isFav) => {
          if (isFavoritesOnly && !isFav) onUnfavorite?.(id);
        }}
      />
    </div>
  </article>
);
