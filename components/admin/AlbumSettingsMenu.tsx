"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Event, EventStatus } from "@/lib/types";
import { updateEventStatusAction } from "@/services/adminActions";

type AlbumSettingsMenuProps = {
  album: Event;
  onDeleteRequest: (album: Event) => void;
  onEditRequest?: (album: Event) => void;
  alwaysVisible?: boolean;
  className?: string;
};

export function AlbumSettingsMenu({
  album,
  onDeleteRequest,
  onEditRequest,
  alwaysVisible = false,
  className
}: AlbumSettingsMenuProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isOpen, setIsOpen] = useState(false);
  const isComingSoon = album.status === "coming_soon";

  function handleStatusChange(status: EventStatus) {
    startTransition(async () => {
      await updateEventStatusAction(album.id, status);
      setIsOpen(false);
      router.refresh();
    });
  }

  return (
    <div className={className ?? "relative"}>
      <button
        type="button"
        aria-label={`Configurações do álbum ${album.name}`}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((current) => !current)}
        className={`flex h-9 w-9 items-center justify-center rounded-full border border-foreground/10 bg-black/55 text-foreground/60 shadow-[0_12px_30px_rgba(0,0,0,0.35)] backdrop-blur-md transition hover:border-accent/45 hover:text-accent ${
          alwaysVisible || isOpen ? "opacity-100" : "opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
        }`}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
          <path
            d="M10.4 4.3 11 2h2l.6 2.3a7.7 7.7 0 0 1 1.7.7l2.1-1.2 1.4 1.4-1.2 2.1c.3.5.5 1.1.7 1.7l2.3.6v2l-2.3.6a7.7 7.7 0 0 1-.7 1.7l1.2 2.1-1.4 1.4-2.1-1.2c-.5.3-1.1.5-1.7.7L13 22h-2l-.6-2.3a7.7 7.7 0 0 1-1.7-.7l-2.1 1.2-1.4-1.4 1.2-2.1a7.7 7.7 0 0 1-.7-1.7L3.4 14v-2l2.3-.6c.2-.6.4-1.2.7-1.7L5.2 7.6l1.4-1.4L8.7 7c.5-.3 1.1-.5 1.7-.7Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      </button>

      {isOpen ? (
        <div className="absolute right-0 top-11 z-20 w-44 overflow-hidden rounded-2xl border border-foreground/10 bg-surface-elevated/95 p-2 shadow-[0_18px_50px_rgba(0,0,0,0.48)] backdrop-blur-xl">
          {onEditRequest ? (
            <button
              type="button"
              disabled={isPending}
              onClick={() => {
                setIsOpen(false);
                onEditRequest(album);
              }}
              className="w-full rounded-xl px-3 py-2 text-left text-xs font-bold text-foreground/68 transition hover:bg-foreground/[0.05] hover:text-accent disabled:opacity-45"
            >
              Editar álbum
            </button>
          ) : null}
          <button
            type="button"
            disabled={isPending}
            onClick={() => handleStatusChange(isComingSoon ? "published" : "coming_soon")}
            className={`w-full rounded-xl px-3 py-2 text-left text-xs font-bold text-foreground/68 transition hover:bg-foreground/[0.05] hover:text-accent disabled:opacity-45 ${
              onEditRequest ? "mt-1" : ""
            }`}
          >
            {isComingSoon ? "Marcar como publicado" : "Marcar como em breve"}
          </button>
          <button
            type="button"
            disabled={isPending}
            onClick={() => {
              setIsOpen(false);
              onDeleteRequest(album);
            }}
            className="mt-1 w-full rounded-xl px-3 py-2 text-left text-xs font-bold text-error/62 transition hover:bg-error/10 hover:text-error disabled:opacity-45"
          >
            Excluir álbum
          </button>
        </div>
      ) : null}
    </div>
  );
}
