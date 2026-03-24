"use client";

import { createDraft } from "../actions/drafts";

export default function CreateDraftForm() {
  return (
    <form action={createDraft} className="space-y-4">
      <div>
        <label
          htmlFor="name"
          className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Nombre del Equipo
        </label>
        <input
          type="text"
          id="name"
          name="name"
          required
          placeholder="Ej: Mi Ejército Rebelde"
          className="mt-1 block w-full rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
        />
      </div>
      <div>
        <label
          htmlFor="point_limit"
          className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Límite de Puntos
        </label>
        <select
          id="point_limit"
          name="point_limit"
          required
          className="mt-1 block w-full rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
        >
          <option value="50">50 puntos</option>
          <option value="100">100 puntos</option>
          <option value="150">150 puntos</option>
          <option value="200">200 puntos</option>
          <option value="300">300 puntos</option>
          <option value="400">400 puntos</option>
        </select>
      </div>
      <button
        type="submit"
        className="w-full rounded-md bg-green-600 py-2 text-sm font-semibold text-white hover:bg-green-500"
      >
        Crear Equipo
      </button>
    </form>
  );
}
