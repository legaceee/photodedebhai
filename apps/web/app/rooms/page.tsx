"use client";
import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import Card from "../components/Card";
import Modal from "../components/Modal";
import Pagination from "../components/Pagination";
import { useUserStore } from "../store/useUserStore";
import { motion } from "framer-motion";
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
        const response = await fetch(
          apiUrl("/auth/joinedRooms"),
          {
            method: "GET",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
          },
        );
        const data = await response.json();
        if (response.ok) {
          setRooms(data.message);
        }
      } catch (error) {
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
    <div className="min-h-screen bg-gray-50 font-sans">
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header Actions */}
        <div className="grid md:grid-cols-2 gap-4">
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="relative overflow-hidden rounded-3xl h-36 px-6 py-6 flex flex-col justify-end text-white cursor-pointer shadow-sm"
            onClick={() => setModalType("CREATE")}
            style={{
              background: `linear-gradient(to bottom, rgba(0,0,0,0.1), rgba(0,0,0,0.7)), url("https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=800")`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <h2 className="text-2xl font-bold tracking-tight">Create Room</h2>
            <p className="text-sm text-white/90 font-medium mt-1">
              Host an event & collect photos
            </p>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="relative overflow-hidden rounded-3xl h-36 px-6 py-6 flex flex-col justify-end text-white cursor-pointer shadow-sm"
            onClick={() => setModalType("JOIN")}
            style={{
              background: `linear-gradient(to bottom, rgba(37,99,235,0.2), rgba(37,99,235,0.9)), url("https://images.unsplash.com/photo-1511895426328-dc8714191300?q=80&w=800")`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <h2 className="text-2xl font-bold tracking-tight">Join Room</h2>
            <p className="text-sm text-white/90 font-medium mt-1">
              Enter code to view photos
            </p>
          </motion.div>
        </div>

        {modalType && (
          <Modal
            clickHandler={setModalType}
            handleRooms={setRooms}
            modalType={modalType}
          />
        )}

        {/* Filters */}
        <div className="flex items-center space-x-2 bg-gray-100/80 p-1 rounded-2xl w-fit">
          {(["ALL", "CREATED", "JOINED"] as FilterType[]).map((f) => (
            <button
              key={f}
              onClick={() => {
                setFilter(f);
                setCurrentPage(1); // Reset page on filter change
              }}
              className={`relative px-5 py-2 text-sm font-semibold rounded-xl transition-colors ${
                filter === f
                  ? "text-gray-900"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {filter === f && (
                <motion.div
                  layoutId="activeFilter"
                  className="absolute inset-0 bg-white rounded-xl shadow-sm"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              <span className="relative z-10">
                {f.charAt(0) + f.slice(1).toLowerCase()}
              </span>
            </button>
          ))}
        </div>

        {/* Room List */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {isLoadingRooms ? (
            Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-[280px] w-full rounded-3xl" />
            ))
          ) : paginatedRooms.length > 0 ? (
            paginatedRooms.map((room) => (
              <Card roomTitle={room.title} key={room.id} code={room.roomCode} />
            ))
          ) : (
            <div className="col-span-full py-16 text-center text-gray-500">
              No rooms found. Create or join one to get started!
            </div>
          )}
        </div>

        <Pagination
          currentPage={currentPage}
          totalItems={filteredRooms.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={setItemsPerPage}
        />
      </main>
    </div>
  );
}
