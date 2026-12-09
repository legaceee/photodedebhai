import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { X, Hash } from "lucide-react";
import { toast } from "sonner";
import { apiUrl } from "../lib/backend";

type createState = {
  roomCode: string;
  title: string;
};
type Room = {
  id: string;
  roomCode: string;
  title: string;
  ownerId: string;
  createdAt: string;
};
type ModalType = "CREATE" | "JOIN" | null;

type ModalProps = {
  clickHandler: React.Dispatch<React.SetStateAction<ModalType>>;
  handleRooms: React.Dispatch<React.SetStateAction<Room[]>>;
  modalType: ModalType;
};

export default function Modal({
  clickHandler,
  handleRooms,
  modalType,
}: ModalProps) {
  const [create, setCreate] = useState<createState>({
    roomCode: "",
    title: "",
  });
  const [join, setJoin] = useState({ roomCode: "" });
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  async function createRoom() {
    setIsLoading(true);
    try {
      const response = await fetch(
        apiUrl("/rooms/createRoom"),
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-type": "application/json",
          },
          body: JSON.stringify(create),
        },
      );
      if (!response.ok) {
        throw new Error("invalid");
      }
      const data = await response.json();
      if (!data) {
        throw new Error("data fetch failed");
      }
      handleRooms((prev) => [...prev, data.data.result]);
      clickHandler(null);
      toast.success("Room created successfully!");
    } catch {
      toast.error("Failed to create room");
    } finally {
      setIsLoading(false);
    }
  }

  async function joinRoom() {
    setIsLoading(true);
    try {
      const response = await fetch(
        apiUrl("/rooms/joinRoom"),
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-type": "application/json",
          },
          body: JSON.stringify(join),
        },
      );
      if (!response.ok) {
        throw new Error("something went wrong");
      }
      toast.success("Successfully joined room!");
      router.push(`/joinedRooms/${join.roomCode}`);
    } catch {
      toast.error("Failed to join room");
      setIsLoading(false);
    }
  }

  function joinChange(e: React.ChangeEvent<HTMLInputElement>) {
    setJoin({ roomCode: e.target.value });
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { id, value } = e.target;
    setCreate((create) => ({ ...create, [id]: value }));
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed top-0 left-0 w-screen h-[100dvh] z-[9999] flex items-center justify-center bg-black/60 p-4 sm:p-6"
        onClick={() => clickHandler(null)}
      >
        <motion.div
          initial={{ scale: 0.96, y: 16, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.96, y: 16, opacity: 0 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="relative w-full max-w-[400px] bg-surface rounded-lg shadow-[0_20px_60px_-5px_rgba(0,0,0,0.6)] overflow-hidden border border-line"
          role="dialog"
          aria-modal="true"
          aria-labelledby="room-dialog-title"
          onClick={(e) => e.stopPropagation()}
        >

          <button
            className="absolute top-5 right-4 p-1.5 text-muted hover:text-ink hover:bg-line rounded-lg transition-colors z-10"
            type="button"
            onClick={() => clickHandler(null)}
            aria-label="Close room dialog"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="p-6 sm:p-8">
            {modalType === "CREATE" ? (
              <div className="w-full flex flex-col gap-5">
                <div>
                  <h2 id="room-dialog-title" className="font-editorial text-3xl tracking-tight">Create a room</h2>
                  <p className="text-xs text-muted mt-1 font-sans">
                    Give the event a name and choose a room code to share.
                  </p>
                </div>

                <div className="space-y-4 mt-1">
                  <div className="space-y-1.5">
                    <label htmlFor="title" className="text-xs font-bold text-ink">Event name</label>
                    <input
                      id="title"
                      type="text"
                      placeholder="e.g. Birthday Party"
                      className="w-full rounded-xl border border-line bg-paper text-ink px-3 py-2.5 outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors text-sm placeholder:text-muted"
                      value={create.title}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="roomCode" className="text-xs font-bold text-ink">Room code</label>
                    <div className="relative">
                      <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                      <input
                        id="roomCode"
                        type="text"
                        placeholder="e.g. PARTY24"
                        className="w-full rounded-xl border border-line bg-paper text-ink pl-9 pr-3 py-2.5 outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors text-sm uppercase placeholder:normal-case placeholder:text-muted"
                        value={create.roomCode}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  className="button-primary w-full"
                  onClick={createRoom}
                  disabled={isLoading || !create.title || !create.roomCode}
                >
                  {isLoading ? (
                    <div className="w-4 h-4 border-2 border-on-accent border-t-transparent rounded-full animate-spin" />
                  ) : (
                    "Create room"
                  )}
                </button>
              </div>
            ) : (
              <div className="flex flex-col w-full gap-5">
                <div>
                  <h2 id="room-dialog-title" className="font-editorial text-3xl tracking-tight">Join a room</h2>
                  <p className="text-xs text-muted mt-1 font-sans">
                    Enter the code from your host.
                  </p>
                </div>

                <div className="space-y-1.5 mt-1">
                  <label htmlFor="joinRoomCode" className="text-xs font-bold text-ink">Room code</label>
                  <div className="relative">
                    <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                    <input
                      type="text"
                      id="joinRoomCode"
                      placeholder="Enter room code"
                      className="w-full rounded-xl border border-line bg-paper text-ink pl-9 pr-3 py-2.5 outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors text-sm uppercase placeholder:normal-case placeholder:text-muted"
                      value={join.roomCode}
                      onChange={joinChange}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  className="button-primary w-full"
                  onClick={joinRoom}
                  disabled={isLoading || !join.roomCode}
                >
                  {isLoading ? (
                    <div className="w-4 h-4 border-2 border-on-accent border-t-transparent rounded-full animate-spin" />
                  ) : (
                    "Join room"
                  )}
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

