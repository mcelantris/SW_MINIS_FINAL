import { auth } from "@/lib/auth";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function Home() {
  const session = await auth();

  if (!session) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
        <div className="text-center max-w-md">
          <h1 className="text-4xl font-bold mb-4 text-zinc-900 dark:text-zinc-50">
            ⚔️ Star Wars Miniatures
          </h1>
          <p className="text-lg text-zinc-600 dark:text-zinc-400 mb-8">
            Gestiona tus ejércitos, crea equipos y lucha en batallas épicas de Star Wars.
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              href="/login"
              className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-500"
            >
              Iniciar Sesión
            </Link>
            <Link
              href="/miniatures"
              className="rounded-lg bg-zinc-100 px-6 py-3 text-sm font-semibold text-zinc-900 shadow-sm hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700"
            >
              Ver Miniaturas
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Redirect to drafts for logged-in users
  redirect("/drafts");
}
