"use client";

import Image from "next/image";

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

interface MiniatureCardProps {
  miniature: Miniature;
}

export default function MiniatureCard({ miniature }: MiniatureCardProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="aspect-square relative bg-zinc-100 dark:bg-zinc-800">
        {miniature.image_url ? (
          <Image
            src={miniature.image_url}
            alt={miniature.name}
            fill
            className="object-cover"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-4xl">
            ⚔️
          </div>
        )}
        {miniature.is_custom && (
          <span className="absolute top-2 right-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-900 dark:text-amber-200">
            Custom
          </span>
        )}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between">
          <h3 className="font-semibold text-zinc-900 dark:text-zinc-50 line-clamp-2">
            {miniature.name}
          </h3>
          <span className="ml-2 rounded-lg bg-blue-100 px-2 py-0.5 text-sm font-bold text-blue-800 dark:bg-blue-900 dark:text-blue-200">
            {miniature.cost} pts
          </span>
        </div>
        <p className="mt-1 text-sm text-zinc-500">{miniature.faction}</p>
        <p className="text-xs text-zinc-400">{miniature.set}</p>

        <div className="mt-3 flex gap-2 text-xs">
          {miniature.attack && (
            <span className="rounded bg-red-100 px-1.5 py-0.5 text-red-700 dark:bg-red-900 dark:text-red-200">
              ATK {miniature.attack}
            </span>
          )}
          {miniature.defense && (
            <span className="rounded bg-blue-100 px-1.5 py-0.5 text-blue-700 dark:bg-blue-900 dark:text-blue-200">
              DEF {miniature.defense}
            </span>
          )}
          {miniature.hp && (
            <span className="rounded bg-green-100 px-1.5 py-0.5 text-green-700 dark:bg-green-900 dark:text-green-200">
              HP {miniature.hp}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
