import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import Navbar from "../../components/Navbar";
interface PageProps {
  params: {
    roomCode: string;
  };
}

export default async function RoomPage({ params }: PageProps) {
  const { roomCode } = await params;
  const cookieStore = await cookies();
  const cookieHeader = cookieStore.toString();

  // fetch room details
  const res = await fetch(
    `http://localhost:3002/api/v1/rooms/room/${roomCode}`,
    {
      cache: "no-store",
      headers: { Cookie: cookieHeader },
    },
  );
  if (!res.ok) {
    notFound();
  }
  const room = await res.json();
  console.log(room);

  return (
    <div className="bg-white">
      <Navbar room={true} />
      <div className="px-8 pt-3">
        <h1>Active Room</h1>
        <h1 className="md:text-2xl font-bold">{room.room.title}</h1>
        <div className="sm:flex sm:flex-col md:flex-row justify-between ">
          <div className="flex bg-blue-100 rounded-xl justify-between items-center px-2 py-1 mt-2 ">
            <span>CODE:</span>
            <h3 className="text-blue-700 md:text-2xl">{room.room.roomCode}</h3>
          </div>
          <div className="flex gap-2">
            <button className="bg-white rounded-xl px-3 py-1 border border-black">
              Invite Guests
            </button>
            <button className="bg-blue-500 text-black px-3 py-1 border border-blue-500 rounded-xl">
              Room settings
            </button>
          </div>
        </div>
        <div className="w-full  border border-black/5 shadow-xl mt-4 p-4  flex flex-col gap-4">
          <div>Upload in Progress </div>
          <p>scanning all photos for faces we will notify you when its done</p>
        </div>
        <div className="flex justify-center items-center p-4 border border-dashed mt-4">
          <div className="flex flex-col justify-center items-center gap-4 max-w-[600px] mx-auto">
            <h3 className="text-center">upload group photos</h3>
            <p className="text-center">
              drag and drop high resolution photos from the events photodedebhai
              will automatically detect faces and categorize them and notify
              everyone
            </p>
            <div className="flex justify-between gap-2">
              <label
                htmlFor="photo-upload"
                className="px-4 py-2 bg-blue-500 text-white rounded-xl cursor-pointer"
              >
                Upload Photos
              </label>

              <input
                id="photo-upload"
                type="file"
                className="hidden"
                multiple
                accept="image/*"
              />

              <button className="px-3 py-1 border rounded-xl">
                Import from drive
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
