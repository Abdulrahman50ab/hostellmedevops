import { redirect } from "next/navigation";
import { StudentHome } from "@/components/StudentHome";
import { listPublicHostels } from "@/lib/listings";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const portal = process.env.PORTAL || "all";
  if (portal === "owner") redirect("/owner");
  if (portal === "staff") redirect("/admin");
  const hostels = await listPublicHostels().catch(() => []);
  return <StudentHome hostels={hostels as never} />;
}
