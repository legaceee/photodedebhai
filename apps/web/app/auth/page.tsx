import { redirect } from "next/navigation";

export default async function AuthPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string; tab?: string }>;
}) {
  const params = await searchParams;
  const query = new URLSearchParams();
  if (typeof params.redirect === "string")
    query.set("redirect", params.redirect);
  if (params.tab === "signup" || params.tab === "login")
    query.set("tab", params.tab);
  redirect(query.size ? `/?${query}` : "/");
}
