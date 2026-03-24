"use client";

import Link from "next/link";
import { deleteDraft } from "../actions/drafts";

interface DraftMiniature {
  id: string;
  quantity: number;
  miniature: {
    id: string;
    name: string;
    cost: number;
    image_url: string | null;
  };
}

interface Draft {
  id: string;
  name: string;
  point_limit: number;
  created_at: Date;
  updated_at: Date;
  miniatures: DraftMiniature[];
}

interface DraftCardProps {
  draft: Draft;
}

export default function DraftCard({ draft }: DraftCardProps) {
  const totalCost = draft.miniatures.reduce(
    (sum: number, dm) => sum + dm.miniature.cost * dm.quantity,
    0
  );
  const isValid = totalCost <= draft.point_limit;
  const totalMiniatures = draft.miniatures.reduce(
    (sum: number, dm) => sum + dm.quantity,
    0
  );

  const handleDelete = async () => {
    if (confirm(`¿Estás seguro de que quieres eliminar "${draft.name}"?`)) {
      await deleteDraft(draft.id);
    }
  };

  return (
    <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="p-4">
        <div className="flex items-start justify-between">
          <Link href={`/drafts/${draft.id}`} className="hover:underline">
            <h3 className="font-semibold text-zinc-900 dark:text-zinc-50">
              {draft.name}
            </h3>
          </Link>
          <button
            onClick={handleDelete}
            className="text-xs text-red-500 hover:text-red-700"
          >
            Eliminar
          </button>
        </div>
        <div className="mt-3 flex items-center gap-4 text-sm">
          <span className="text-zinc-500">
            {totalMiniatures} miniatura{totalMiniatures !== 1 ? "s" : ""}
          </span>
          <span
            className={`font-medium ${
              isValid ? "text-green-600" : "text-red-600"
            }`}
          >
            {totalCost} / {draft.point_limit} pts
          </span>
        </div>
        <div className="mt-2">
          <div className="h-2 rounded-full bg-zinc-100 dark:bg-zinc-800">
            <div
              className={`h-2 rounded-full ${
                isValid ? "bg-green-500" : "bg-red-500"
              }`}
              style={{
                width: `${Math.min((totalCost / draft.point_limit) * 100, 100)}%`,
              }}
            />
          </div>
        </div>
        <Link
          href={`/drafts/${draft.id}`}
          className="mt-4 block w-full rounded-md bg-blue-600 py-2 text-center text-sm font-semibold text-white hover:bg-blue-500"
        >
          Editar Equipo
        </Link>
      </div>
    </div>
  );
}
