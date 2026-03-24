import { getMiniatures, getFactions, getSets } from "../actions/miniatures";
import MiniatureCard from "./MiniatureCard";
import MiniatureFilters from "./MiniatureFilters";
import { Prisma } from "@prisma/client";

export default async function MiniaturesPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;

  const filters = {
    name: params.name as string,
    faction: params.faction as string,
    set: params.set as string,
    minCost: params.minCost ? parseInt(params.minCost as string, 10) : undefined,
    maxCost: params.maxCost ? parseInt(params.maxCost as string, 10) : undefined,
  };

  const [miniatures, factions, sets] = await Promise.all([
    getMiniatures(filters),
    getFactions(),
    getSets(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
          Catálogo de Miniaturas
        </h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Explora todas las miniaturas disponibles para tus equipos
        </p>
      </div>

      <MiniatureFilters factions={factions} sets={sets} />

      {miniatures.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-zinc-500">No se encontraron miniaturas</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {miniatures.map((miniature: Prisma.MiniatureGetPayload<{}>) => (
            <MiniatureCard key={miniature.id} miniature={miniature} />
          ))}
        </div>
      )}
    </div>
  );
}
