import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { X, Sparkles, Hash } from "lucide-react";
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
    } catch (error) {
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
      const data = await response.json();
      toast.success("Successfully joined room!");
      router.push(`/joinedRooms/${join.roomCode}`);
    } catch (error) {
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
        className="fixed top-0 left-0 w-screen h-[100dvh] z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-md p-4 sm:p-6"
        onClick={() => clickHandler(null)}
      >
        <motion.div
          initial={{ scale: 0.96, y: 16, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.96, y: 16, opacity: 0 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="relative w-full max-w-[400px] bg-noir-card rounded-2xl shadow-[0_20px_60px_-5px_rgba(0,0,0,0.6)] overflow-hidden border border-noir-border"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Top accent strip */}
          <div className="h-[3px] w-full bg-gradient-to-r from-noir-accent/50 via-noir-accent to-noir-accent/50" />

          <button
            className="absolute top-5 right-4 p-1.5 text-slate-500 hover:text-white hover:bg-noir-border rounded-lg transition-all z-10"
            onClick={() => clickHandler(null)}
          >
            <X className="w-4 h-4" />
          </button>

          <div className="p-6 sm:p-8">
            {modalType === "CREATE" ? (
              <div className="w-full flex flex-col gap-5">
                <div>
                  <div className="inline-flex items-center gap-1.5 mb-2 text-[10px] font-bold text-noir-accent uppercase tracking-widest font-detective-title border border-noir-accent/30 bg-noir-accent/10 px-2 py-0.5 rounded">
                    <Sparkles className="w-3 h-3" />
                    New Case
                  </div>
                  <h2 className="text-xl font-bold text-white font-detective-title uppercase tracking-wider">Incept New Case</h2>
                  <p className="text-xs text-slate-400 mt-1 font-detective-body">
                    Set up a new classified room for your event photos.
                  </p>
                </div>

                <div className="space-y-4 mt-1">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300 tracking-wider uppercase font-detective-title">Case Title</label>
                    <input
                      id="title"
                      type="text"
                      placeholder="e.g. Birthday Party"
                      className="w-full rounded-xl border border-noir-border bg-noir-dark text-white px-3 py-2.5 outline-none focus:border-noir-accent focus:ring-1 focus:ring-noir-accent transition-all text-sm placeholder:text-slate-600"
                      value={create.title}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300 tracking-wider uppercase font-detective-title">Room Code</label>
                    <div className="relative">
                      <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input
                        id="roomCode"
                        type="text"
                        placeholder="e.g. PARTY24"
                        className="w-full rounded-xl border border-noir-border bg-noir-dark text-white pl-9 pr-3 py-2.5 outline-none focus:border-noir-accent focus:ring-1 focus:ring-noir-accent transition-all text-sm uppercase placeholder:normal-case placeholder:text-slate-600"
                        value={create.roomCode}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                </div>

                <button
                  className="w-full py-3 mt-1 bg-noir-accent text-noir-dark rounded-xl font-bold text-sm hover:bg-noir-accent-hover transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center h-11 font-detective-title uppercase tracking-wider active:scale-[0.98] cursor-pointer"
                  onClick={createRoom}
                  disabled={isLoading || !create.title || !create.roomCode}
                >
                  {isLoading ? (
                    <div className="w-4 h-4 border-2 border-noir-dark border-t-transparent rounded-full animate-spin" />
                  ) : (
                    "Open Case File"
                  )}
                </button>
              </div>
            ) : (
              <div className="flex flex-col w-full gap-5">
                <div>
                  <div className="inline-flex items-center gap-1.5 mb-2 text-[10px] font-bold text-noir-accent uppercase tracking-widest font-detective-title border border-noir-accent/30 bg-noir-accent/10 px-2 py-0.5 rounded">
                    <Hash className="w-3 h-3" />
                    Decrypt Entry
                  </div>
                  <h2 className="text-xl font-bold text-white font-detective-title uppercase tracking-wider">Access Room</h2>
                  <p className="text-xs text-slate-400 mt-1 font-detective-body">
                    Enter the encrypted code provided by the case host.
                  </p>
                </div>

                <div className="space-y-1.5 mt-1">
                  <label className="text-xs font-bold text-slate-300 tracking-wider uppercase font-detective-title">Decryption Code</label>
                  <div className="relative">
                    <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      placeholder="Enter room code"
                      className="w-full rounded-xl border border-noir-border bg-noir-dark text-white pl-9 pr-3 py-2.5 outline-none focus:border-noir-accent focus:ring-1 focus:ring-noir-accent transition-all text-sm uppercase placeholder:normal-case placeholder:text-slate-600"
                      value={join.roomCode}
                      onChange={joinChange}
                    />
                  </div>
                </div>

                <button
                  className="w-full py-3 mt-1 bg-noir-accent text-noir-dark rounded-xl font-bold text-sm hover:bg-noir-accent-hover transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center h-11 font-detective-title uppercase tracking-wider active:scale-[0.98] cursor-pointer"
                  onClick={joinRoom}
                  disabled={isLoading || !join.roomCode}
                >
                  {isLoading ? (
                    <div className="w-4 h-4 border-2 border-noir-dark border-t-transparent rounded-full animate-spin" />
                  ) : (
                    "Infiltrate Room"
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

