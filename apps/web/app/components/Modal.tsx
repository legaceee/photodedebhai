export default function Modal({ click, clickHandler }) {
  return (
    <div
      className="absolute inset-0 bg-black/15 backdrop-blur-md "
      onClick={() => {
        clickHandler(!click);
      }}
    >
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 bg-white p-6 border rounded-2xl "
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-full flex flex-col gap-3.5 ">
          <h2 className="text-center font-bold text-2xl">Create new room</h2>
          <div className="flex flex-col gap-1">
            <label htmlFor="">Room Title</label>
            <input
              type="text"
              placeholder="enter the room title"
              className="rounded-xl border p-2 w-full"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label>Room Code</label>
            <input
              type="text"
              placeholder="enter your unique room Code"
              className="rounded-xl border p-2"
            />
          </div>
          <button className="p-2 mt-2 rounded-xl bg-amber-300 hover:cursor-pointer">
            Create
          </button>
        </div>
      </div>
    </div>
  );
}
