import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Admin", robots: { index: false } };

export default async function AdminLogin() {
  if (await isAdmin()) redirect("/admin/auftraege");
  return (
    <div className="mx-auto max-w-sm px-4 py-24">
      <h1 className="text-3xl font-extrabold mb-6">Produktion · Login</h1>
      <LoginForm />
    </div>
  );
}
