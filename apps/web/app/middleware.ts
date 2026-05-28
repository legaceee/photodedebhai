import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
export async function middleware(req: NextRequest) {
  const hasToken = req.cookies.has("accessToken");
  console.log("middleware hit", hasToken);
  if (hasToken) {
    return NextResponse.next();
  }
  try {
    const response = await fetch("http://localhost:3002/api/v1/auth/refresh", {
      method: "POST",
      headers: {
        cookie: req.headers.get("cookie") || "",
      },
    });
    if (response.ok) {
      const res = NextResponse.next();
      const setCookie = response.headers.get("set-cookie");
      if (setCookie) {
        res.headers.set("set-cookie", setCookie);
      }
      return res;
    }
  } catch (error) {
    console.log(error);
  }
  return NextResponse.redirect(new URL("/auth", req.url));
}
