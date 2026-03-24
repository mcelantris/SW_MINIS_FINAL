import { getUserDrafts } from "../actions/drafts";
import DraftCard from "./DraftCard";
import CreateDraftForm from "./CreateDraftForm";

export default async function DraftsPage() {
  const drafts = await getUserDrafts();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
          Mis Equipos
        </h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Crea y gestiona tus equipos de miniaturas
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="text-lg font-semibold mb-4 text-zinc-900 dark:text-zinc-50">
              Crear Nuevo Equipo
            </h2>
            <CreateDraftForm />
          </div>
        </div>

        <div className="lg:col-span-2">
          <h2 className="text-lg font-semibold mb-4 text-zinc-900 dark:text-zinc-50">
            Tus Equipos ({drafts.length})
          </h2>
          {drafts.length === 0 ? (
            <div className="rounded-lg border border-dashed border-zinc-300 p-12 text-center dark:border-zinc-700">
              <p className="text-zinc-500 dark:text-zinc-400">
                No tienes equipos todavía. ¡Crea el primero!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {drafts.map((draft) => (
                <DraftCard key={draft.id} draft={draft} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
