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
    <div className="min-h-screen bg-noir-dark font-detective-body text-slate-100 dossier-grid">
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header Actions */}
        <div className="grid md:grid-cols-2 gap-4">
          <motion.div
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            className="relative overflow-hidden rounded-3xl h-36 px-6 py-6 flex flex-col justify-end text-white cursor-pointer shadow-lg border border-noir-border/50 group"
            onClick={() => setModalType("CREATE")}
            style={{
              background: `linear-gradient(to bottom, rgba(12,13,16,0.3), rgba(12,13,16,0.95)), url("https://images.unsplash.com/photo-1457369804613-52c61a468e7d?q=80&w=800")`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <div className="absolute top-4 right-4 bg-noir-accent/15 border border-noir-accent/30 text-noir-accent text-[10px] font-bold px-2 py-0.5 rounded font-detective-title uppercase tracking-widest">
              Host System
            </div>
            <h2 className="text-xl font-bold tracking-wider font-detective-title uppercase text-white group-hover:text-noir-accent transition-colors">
              INCEPT NEW CASE
            </h2>
            <p className="text-xs text-slate-400 font-medium mt-1">
              Set up an event room & index evidence photos
            </p>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            className="relative overflow-hidden rounded-3xl h-36 px-6 py-6 flex flex-col justify-end text-white cursor-pointer shadow-lg border border-noir-border/50 group"
            onClick={() => setModalType("JOIN")}
            style={{
              background: `linear-gradient(to bottom, rgba(12,13,16,0.3), rgba(12,13,16,0.95)), url("https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=800")`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <div className="absolute top-4 right-4 bg-noir-accent/15 border border-noir-accent/30 text-noir-accent text-[10px] font-bold px-2 py-0.5 rounded font-detective-title uppercase tracking-widest">
              Guest Portal
            </div>
            <h2 className="text-xl font-bold tracking-wider font-detective-title uppercase text-white group-hover:text-noir-accent transition-colors">
              DECRYPT ENTRY
            </h2>
            <p className="text-xs text-slate-400 font-medium mt-1">
              Enter secure room code to scan for your matches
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
        <div className="flex items-center space-x-2 bg-noir-card/60 border border-noir-border/40 p-1.5 rounded-2xl w-fit">
          {(["ALL", "CREATED", "JOINED"] as FilterType[]).map((f) => (
            <button
              key={f}
              onClick={() => {
                setFilter(f);
                setCurrentPage(1); // Reset page on filter change
              }}
              className={`relative px-5 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer font-detective-title ${
                filter === f
                  ? "text-noir-dark"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {filter === f && (
                <motion.div
                  layoutId="activeFilter"
                  className="absolute inset-0 bg-noir-accent rounded-xl shadow-md"
                  transition={{ type: "spring", bounce: 0.15, duration: 0.5 }}
                />
              )}
              <span className="relative z-10">
                {f === "ALL" ? "ALL FILES" : f === "CREATED" ? "MY CASES" : "JOINED FILES"}
              </span>
            </button>
          ))}
        </div>

        {/* Room List */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {isLoadingRooms ? (
            Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-[120px] w-full rounded-2xl bg-noir-card/50 border border-noir-border/20" />
            ))
          ) : paginatedRooms.length > 0 ? (
            paginatedRooms.map((room) => (
              <Card roomTitle={room.title} key={room.id} code={room.roomCode} />
            ))
          ) : (
            <div className="col-span-full py-16 text-center text-slate-500 bg-noir-card/30 rounded-3xl border border-dashed border-noir-border/50 font-detective-title uppercase text-sm tracking-wider">
              No classified cases logged. Create or decrypt one to begin.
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
