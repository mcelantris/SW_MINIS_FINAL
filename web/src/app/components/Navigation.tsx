"use client";

import { signOut, useSession } from "next-auth/react";
import Link from "next/link";

export default function Navigation() {
  const { data: session, status } = useSession();

  return (
    <nav className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 justify-between">
          <div className="flex">
            <Link
              href="/"
              className="flex flex-shrink-0 items-center font-bold text-xl text-zinc-900 dark:text-zinc-50"
            >
              ⚔️ SW Miniatures
            </Link>
            {status === "authenticated" && (
              <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                <Link
                  href="/miniatures"
                  className="inline-flex items-center border-b-2 border-transparent px-1 pt-1 text-sm font-medium text-zinc-500 hover:border-zinc-500 hover:text-zinc-700 dark:text-zinc-300 dark:hover:text-zinc-50"
                >
                  Miniaturas
                </Link>
                <Link
                  href="/drafts"
                  className="inline-flex items-center border-b-2 border-transparent px-1 pt-1 text-sm font-medium text-zinc-500 hover:border-zinc-500 hover:text-zinc-700 dark:text-zinc-300 dark:hover:text-zinc-50"
                >
                  Mis Equipos
                </Link>
                {session.user.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    className="inline-flex items-center border-b-2 border-transparent px-1 pt-1 text-sm font-medium text-zinc-500 hover:border-zinc-500 hover:text-zinc-700 dark:text-zinc-300 dark:hover:text-zinc-50"
                  >
                    Admin
                  </Link>
                )}
              </div>
            )}
          </div>
          <div className="flex items-center">
            {status === "authenticated" ? (
              <div className="flex items-center gap-4">
                <span className="text-sm text-zinc-500 dark:text-zinc-400">
                  {session.user.name}
                  {session.user.role === "ADMIN" && (
                    <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-900 dark:text-amber-200">
                      Admin
                    </span>
                  )}
                </span>
                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="text-sm font-medium text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
                >
                  Cerrar sesión
                </button>
              </div>
            ) : status === "loading" ? (
              <span className="text-sm text-zinc-500">Cargando...</span>
            ) : (
              <Link
                href="/login"
                className="text-sm font-medium text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
              >
                Iniciar sesión
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
