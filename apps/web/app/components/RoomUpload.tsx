"use client";
type roomProp = {
  roomCode: string;
};
export const RoomUpload = ({ roomCode }: roomProp) => {
  const fileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) {
      return;
    }
    const formData = new FormData();

    Array.from(files).forEach((file) => {
      formData.append("image", file);
    });
    await fetch(`http://localhost:3002/api/v1/uploads/uploads/${roomCode}`, {
      method: "POST",
      body: formData,
      credentials: "include",
    });
  };
  return (
    <>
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
              onChange={fileChange}
            />

            <button className="px-3 py-1 border rounded-xl">
              Import from drive
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
