import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
  return NextResponse.next();

  // const hasToken = req.cookies.has("accessToken");
  // console.log("middleware hit", hasToken);
  // console.log(req.cookies.has("refreshToken"));
  // console.log(req.headers.get("cookie"));
  // if (hasToken) {
  //   return NextResponse.next();
  // }
  // try {
  //   const response = await fetch(apiUrl("/auth/refresh"), {
  //     method: "POST",
  //     headers: {
  //       cookie: req.headers.get("cookie") || "",
  //     },
  //   });
  //   console.log("status", response.status);
  //   console.log("set-cookie", response.headers.get("set-cookie"));
  //   if (response.ok) {
  //     const res = NextResponse.next();
  //     const setCookie = response.headers.get("set-cookie");
  //     if (setCookie) {
  //       res.headers.set("set-cookie", setCookie);
  //     }

  //     return res;
  //   }
  // } catch (error) {
  //   console.log(error);
  // }
  // return NextResponse.redirect(new URL("/auth", req.url));
}

// import { NextResponse } from "next/server";
// import type { NextRequest } from "next/server";

// export default function middleware(req: NextRequest) {
//   console.log("middleware hit");
//   const cookie = req.cookies.get("accessToken");
//   if (!cookie) {
//     return NextResponse.redirect(new URL("/auth", req.url));
//   }
//   return NextResponse.next();
// }

export const config = {
  matcher: ["/rooms/:path*", "/room/:path*", "/rooms", "/joinedRooms/:path*"],
};
