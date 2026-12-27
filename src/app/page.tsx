import { redirect } from "next/navigation";

export default function HomePage() {
  const portal = process.env.PORTAL || "all";
  if (portal === "owner") redirect("/owner");
  if (portal === "staff") redirect("/admin");
  redirect("/home");
}
