"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  addMiniatureToDraft,
  removeMiniatureFromDraft,
  updateMiniatureQuantity,
} from "../../actions/drafts";

interface Miniature {
  id: string;
  name: string;
  faction: string;
  set: string;
  cost: number;
  attack: number | null;
  defense: number | null;
  hp: number | null;
  abilities: any;
  is_custom: boolean;
  image_url: string | null;
}

interface DraftMiniature {
  id: string;
  quantity: number;
  miniature: Miniature;
}

interface Draft {
  id: string;
  name: string;
  point_limit: number;
  totalCost: number;
  isValid: boolean;
  miniatures: DraftMiniature[];
}

interface DraftDetailProps {
  draft: Draft;
  allMiniatures: Miniature[];
}

export default function DraftDetail({ draft, allMiniatures }: DraftDetailProps) {
  const [search, setSearch] = useState("");
  const [selectedFaction, setSelectedFaction] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const filteredMiniatures = allMiniatures.filter((m) => {
    const matchesSearch = m.name.toLowerCase().includes(search.toLowerCase());
    const matchesFaction = !selectedFaction || m.faction === selectedFaction;
    return matchesSearch && matchesFaction;
  });

  const factions = [...new Set(allMiniatures.map((m) => m.faction))];

  const handleAddMiniature = async (miniatureId: string) => {
    setError("");
    setLoading(true);
    try {
      await addMiniatureToDraft(draft.id, miniatureId, 1);
      window.location.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error adding miniature");
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveMiniature = async (miniatureId: string) => {
    setLoading(true);
    try {
      await removeMiniatureFromDraft(draft.id, miniatureId);
      window.location.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error removing miniature");
    } finally {
      setLoading(false);
    }
  };

  const handleQuantityChange = async (miniatureId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveMiniature(miniatureId);
      return;
    }
    setError("");
    setLoading(true);
    try {
      await updateMiniatureQuantity(draft.id, miniatureId, quantity);
      window.location.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error updating quantity");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Link
          href="/drafts"
          className="text-sm text-blue-600 hover:underline dark:text-blue-400"
        >
          ← Volver a Mis Equipos
        </Link>
      </div>

      {/* Draft Header */}
      <div className="mb-8 rounded-lg border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              {draft.name}
            </h1>
            <p className="text-zinc-500">
              Límite: {draft.point_limit} puntos
            </p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
              {draft.totalCost}
            </p>
            <p className="text-sm text-zinc-500">puntos usados</p>
            <span
              className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-medium ${
                draft.isValid
                  ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                  : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
              }`}
            >
              {draft.isValid ? "✓ Válido" : "✗ Excede límite"}
            </span>
          </div>
        </div>
        <div className="mt-4 h-4 rounded-full bg-zinc-100 dark:bg-zinc-800">
          <div
            className={`h-4 rounded-full transition-all ${
              draft.isValid ? "bg-green-500" : "bg-red-500"
            }`}
            style={{
              width: `${Math.min(
                (draft.totalCost / draft.point_limit) * 100,
                100
              )}%`,
            }}
          />
        </div>
        {error && (
          <div className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
            {error}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Current Miniatures */}
        <div>
          <h2 className="mb-4 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            Miniaturas en el Equipo ({draft.miniatures.length})
          </h2>
          {draft.miniatures.length === 0 ? (
            <div className="rounded-lg border border-dashed border-zinc-300 p-8 text-center dark:border-zinc-700">
              <p className="text-zinc-500 dark:text-zinc-400">
                No hay miniaturas en este equipo todavía
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {draft.miniatures.map((dm) => (
                <div
                  key={dm.id}
                  className="flex items-center gap-4 rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <div className="h-12 w-12 flex-shrink-0 rounded bg-zinc-100 dark:bg-zinc-800">
                    {dm.miniature.image_url ? (
                      <Image
                        src={dm.miniature.image_url}
                        alt={dm.miniature.name}
                        width={48}
                        height={48}
                        className="h-12 w-12 rounded object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center text-xl">
                        ⚔️
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="truncate font-medium text-zinc-900 dark:text-zinc-50">
                      {dm.miniature.name}
                    </p>
                    <p className="text-sm text-zinc-500">
                      {dm.miniature.cost} pts cada uno
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        handleQuantityChange(
                          dm.miniature.id,
                          dm.quantity - 1
                        )
                      }
                      disabled={loading}
                      className="rounded-md border border-zinc-300 px-2 py-1 text-sm dark:border-zinc-700"
                    >
                      -
                    </button>
                    <span className="w-8 text-center font-medium">
                      {dm.quantity}
                    </span>
                    <button
                      onClick={() =>
                        handleQuantityChange(
                          dm.miniature.id,
                          dm.quantity + 1
                        )
                      }
                      disabled={loading}
                      className="rounded-md border border-zinc-300 px-2 py-1 text-sm dark:border-zinc-700"
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={() => handleRemoveMiniature(dm.miniature.id)}
                    disabled={loading}
                    className="text-red-500 hover:text-red-700"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Add Miniatures */}
        <div>
          <h2 className="mb-4 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            Añadir Miniaturas
          </h2>
          <div className="mb-4 flex gap-2">
            <input
              type="text"
              placeholder="Buscar..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            />
            <select
              value={selectedFaction}
              onChange={(e) => setSelectedFaction(e.target.value)}
              className="rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            >
              <option value="">Todas</option>
              {factions.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
          <div className="max-h-[500px] space-y-2 overflow-y-auto">
            {filteredMiniatures.map((miniature) => {
              const inDraft = draft.miniatures.find(
                (dm) => dm.miniature.id === miniature.id
              );
              return (
                <div
                  key={miniature.id}
                  className="flex items-center gap-3 rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <div className="h-10 w-10 flex-shrink-0 rounded bg-zinc-100 dark:bg-zinc-800">
                    {miniature.image_url ? (
                      <Image
                        src={miniature.image_url}
                        alt={miniature.name}
                        width={40}
                        height={40}
                        className="h-10 w-10 rounded object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center text-lg">
                        ⚔️
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-50">
                      {miniature.name}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {miniature.faction} • {miniature.cost} pts
                    </p>
                  </div>
                  <button
                    onClick={() => handleAddMiniature(miniature.id)}
                    disabled={
                      loading ||
                      (!draft.isValid &&
                        !inDraft &&
                        draft.totalCost + miniature.cost > draft.point_limit)
                    }
                    className="rounded-md bg-blue-600 px-3 py-1 text-sm font-medium text-white hover:bg-blue-500 disabled:bg-zinc-300 disabled:cursor-not-allowed dark:disabled:bg-zinc-700"
                  >
                    + Añadir
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
