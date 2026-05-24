import Image from "next/image";
import phone from "../../public/phonetransparent.webp";

export default function page() {
  return (
    <div className="grid min-h-screen lg:grid-cols-12">
      {/* LEFT SIDE */}
      <div className="w-full relative hidden overflow-hidden bg-black lg:col-span-7 lg:flex">
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-black via-[#2b1749] to-black" />
        <div className="absolute inset-x-0 bottom-0 h-56 bg-[radial-gradient(ellipse_at_center,rgba(147,51,234,0.45),rgba(0,0,0,0)_60%)]" />

        {/* Content */}
        <div className="relative z-10 flex w-full flex-col justify-center px-12 text-white max-w-2xl mx-auto">
          <div className="mb-6 text-sm font-semibold tracking-wider text-white/70">
            photodedebhai
          </div>
          <h1 className="text-5xl font-bold leading-tight">
            Discovery powered by{" "}
            <span className="text-purple-400">intelligence</span>
          </h1>
          <p className="mt-6 max-w-md text-white">
            Join a community where AI connects your vision with the perfect
            audience. Effortless sharing, premium exposure.
          </p>
        </div>

        {/* Phone Image */}
        <Image
          src={phone}
          className="absolute bottom-0 left-1/2 h-[86%] w-auto -translate-x-1/2 object-contain drop-shadow-[0_40px_80px_rgba(0,0,0,0.6)]"
          width={1200}
          height={1200}
          alt=""
          priority
        />
      </div>

      {/* RIGHT SIDE */}
      <div className="col-span-12 flex items-center justify-center bg-white px-6 lg:col-span-5">
        <div className="w-full max-w-md">Login Form</div>
      </div>
    </div>
  );
}
