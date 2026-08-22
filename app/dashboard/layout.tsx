import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Sidebar from "@/components/dashboard/Sidebar";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/login?callbackUrl=/dashboard");
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-base">
      <Sidebar userEmail={session.user.email ?? ""} />
      <main className="flex-1 min-w-0 p-5 md:p-8 lg:p-10">{children}</main>
    </div>
  );
}
