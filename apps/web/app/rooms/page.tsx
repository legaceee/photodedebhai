"use client";
import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import Card from "../components/Card";
import Modal from "../components/Modal";
import Pagination from "../components/Pagination";
import { useUserStore } from "../store/useUserStore";
import { Hash, Plus } from "lucide-react";
import RevealOnScroll from "../components/RevealOnScroll";
import { toast } from "sonner";
import { Skeleton } from "../components/ui/Skeleton";
import { apiUrl } from "../lib/backend";

type room = {
  id: string;
  roomCode: string;
  title: string;
  ownerId: string;
  createdAt: string;
};

type ModalType = "CREATE" | "JOIN" | null;
type FilterType = "ALL" | "CREATED" | "JOINED";

export default function Page() {
  return (
    <Suspense fallback={<Skeleton />}>
      <RoomsContent />
    </Suspense>
  );
}

function RoomsContent() {
  const [rooms, setRooms] = useState<room[]>([]);
  const [modalType, setModalType] = useState<ModalType>(null);
  const [filter, setFilter] = useState<FilterType>("ALL");
  const [isLoadingRooms, setIsLoadingRooms] = useState(true);
  const { user, isLoading } = useUserStore();

  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const currentPage = parseInt(searchParams.get("page") || "1", 10);
  const itemsPerPage = parseInt(searchParams.get("limit") || "10", 10);

  const setCurrentPage = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", page.toString());
    router.push(`${pathname}?${params.toString()}`);
  };

  const setItemsPerPage = (limit: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("limit", limit.toString());
    params.set("page", "1");
    router.push(`${pathname}?${params.toString()}`);
  };

  useEffect(() => {
    async function getRooms() {
      try {
        const response = await fetch(apiUrl("/auth/joinedRooms"), {
          method: "GET",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
        });
        const data = await response.json();
        if (response.ok) {
          setRooms(data.message);
        }
      } catch {
        toast.error("Failed to fetch rooms");
      } finally {
        setIsLoadingRooms(false);
      }
    }
    getRooms();
  }, [user]);

  if (isLoading) {
    return <Skeleton />;
  }

  const filteredRooms = rooms.filter((r) => {
    if (filter === "ALL") return true;
    if (!user) return false;
    if (filter === "CREATED") return r.ownerId === user?.id;
    if (filter === "JOINED") return r.ownerId !== user?.id;
    return true;
  });

  const paginatedRooms = filteredRooms.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  return (
    <main className="mx-auto w-full max-w-6xl space-y-8 px-4 py-8 sm:px-7 sm:py-12">
      <header className="flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-editorial text-5xl tracking-[-0.05em] sm:text-6xl">
            Your rooms
          </h1>
          <p className="mt-2 text-sm text-muted">
            Create a room for your event or join one with a code.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className="button-secondary"
            onClick={() => setModalType("JOIN")}
          >
            <Hash className="size-4" aria-hidden="true" /> Join room
          </button>
          <button
            type="button"
            className="button-primary"
            onClick={() => setModalType("CREATE")}
          >
            <Plus className="size-4" aria-hidden="true" /> Create room
          </button>
        </div>
      </header>

      {modalType && (
        <Modal
          clickHandler={setModalType}
          handleRooms={setRooms}
          modalType={modalType}
        />
      )}

      <RevealOnScroll className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1" aria-label="Filter rooms">
            {(["ALL", "CREATED", "JOINED"] as FilterType[]).map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={filter === item}
                onClick={() => {
                  setFilter(item);
                  setCurrentPage(1);
                }}
                className="cursor-pointer rounded px-3 py-2 text-sm text-muted hover:text-ink aria-pressed:bg-subtle aria-pressed:font-semibold aria-pressed:text-ink"
              >
                {item === "ALL"
                  ? "All rooms"
                  : item === "CREATED"
                    ? "Hosting"
                    : "Joined"}
              </button>
            ))}
          </div>
          {!isLoadingRooms && (
            <p className="text-sm text-muted">
              {filteredRooms.length}{" "}
              {filteredRooms.length === 1 ? "room" : "rooms"}
            </p>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {isLoadingRooms ? (
            Array.from({ length: 6 }, (_, index) => (
              <Skeleton
                key={index}
                className="h-32 rounded-lg border border-line bg-subtle"
              />
            ))
          ) : paginatedRooms.length ? (
            paginatedRooms.map((room) => (
              <Card
                key={room.id}
                roomTitle={room.title}
                code={room.roomCode}
                isHost={room.ownerId === user?.id}
              />
            ))
          ) : (
            <p className="col-span-full rounded-lg border border-dashed border-line bg-surface p-8 text-center text-sm text-muted">
              {filter === "ALL"
                ? "Your rooms will appear here."
                : filter === "CREATED"
                  ? "You are not hosting any rooms yet."
                  : "You have not joined any rooms yet."}
            </p>
          )}
        </div>

        <Pagination
          currentPage={currentPage}
          totalItems={filteredRooms.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={setItemsPerPage}
        />
      </RevealOnScroll>
    </main>
  );
}
