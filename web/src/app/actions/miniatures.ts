"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";

// Get all miniatures with optional filters
export async function getMiniatures(filters?: {
  name?: string;
  faction?: string;
  set?: string;
  minCost?: number;
  maxCost?: number;
}): Promise<Prisma.MiniatureGetPayload<{}>[]> {
  const where: Prisma.MiniatureWhereInput = {};

  if (filters?.name) {
    where.name = { contains: filters.name, mode: "insensitive" };
  }
  if (filters?.faction) {
    where.faction = filters.faction;
  }
  if (filters?.set) {
    where.set = filters.set;
  }
  if (filters?.minCost !== undefined || filters?.maxCost !== undefined) {
    where.cost = {};
    if (filters?.minCost !== undefined) {
      where.cost.gte = filters.minCost;
    }
    if (filters?.maxCost !== undefined) {
      where.cost.lte = filters.maxCost;
    }
  }

  return await prisma.miniature.findMany({
    where,
    orderBy: { name: "asc" },
  });
}

// Get unique factions for filter
export async function getFactions() {
  const miniatures = await prisma.miniature.findMany({
    select: { faction: true },
    distinct: ["faction"],
  });
  return miniatures.map((m: { faction: string }) => m.faction);
}

// Get unique sets for filter
export async function getSets() {
  const miniatures = await prisma.miniature.findMany({
    select: { set: true },
    distinct: ["set"],
  });
  return miniatures.map((m: { set: string }) => m.set);
}

// Create custom miniature (ADMIN ONLY)
export async function createCustomMiniature(formData: FormData) {
  const session = await auth();
  
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    throw new Error("Unauthorized - Admin only");
  }

  const name = formData.get("name") as string;
  const faction = formData.get("faction") as string;
  const set = formData.get("set") as string;
  const cost = parseInt(formData.get("cost") as string, 10);
  const attack = formData.get("attack") ? parseInt(formData.get("attack") as string, 10) : null;
  const defense = formData.get("defense") ? parseInt(formData.get("defense") as string, 10) : null;
  const hp = formData.get("hp") ? parseInt(formData.get("hp") as string, 10) : null;
  const abilities = formData.get("abilities") as string;
  const imageUrl = formData.get("image_url") as string;

  if (!name || !faction || !set || !cost) {
    throw new Error("Name, faction, set and cost are required");
  }

  await prisma.miniature.create({
    data: {
      name,
      faction,
      set,
      cost,
      attack,
      defense,
      hp,
      abilities: abilities ? JSON.parse(abilities) : null,
      image_url: imageUrl || null,
      is_custom: true,
      created_by: session.user.id,
    },
  });

  revalidatePath("/miniatures");
}

// Update custom miniature (ADMIN ONLY)
export async function updateCustomMiniature(
  id: string,
  formData: FormData
) {
  const session = await auth();
  
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    throw new Error("Unauthorized - Admin only");
  }

  const name = formData.get("name") as string;
  const faction = formData.get("faction") as string;
  const set = formData.get("set") as string;
  const cost = parseInt(formData.get("cost") as string, 10);
  const attack = formData.get("attack") ? parseInt(formData.get("attack") as string, 10) : null;
  const defense = formData.get("defense") ? parseInt(formData.get("defense") as string, 10) : null;
  const hp = formData.get("hp") ? parseInt(formData.get("hp") as string, 10) : null;
  const abilities = formData.get("abilities") as string;
  const imageUrl = formData.get("image_url") as string;

  const miniature = await prisma.miniature.update({
    where: { id },
    data: {
      name,
      faction,
      set,
      cost,
      attack,
      defense,
      hp,
      abilities: abilities ? JSON.parse(abilities) : null,
      image_url: imageUrl || null,
    },
  });

  revalidatePath("/miniatures");
  return miniature;
}

// Delete custom miniature (ADMIN ONLY)
export async function deleteCustomMiniature(id: string) {
  const session = await auth();
  
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    throw new Error("Unauthorized - Admin only");
  }

  await prisma.miniature.delete({
    where: { id },
  });

  revalidatePath("/miniatures");
}

// Get draft by ID with miniatures
export async function getDraft(draftId: string) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  const draft = await prisma.draft.findFirst({
    where: {
      id: draftId,
      user_id: session.user.id,
    },
    include: {
      miniatures: {
        include: { miniature: true },
      },
      versions: {
        orderBy: { created_at: "desc" },
        take: 10,
      },
    },
  });

  if (!draft) {
    throw new Error("Draft not found");
  }

  // Calculate total cost
  const totalCost = draft.miniatures.reduce(
    (sum: number, dm: { miniature: { cost: number }; quantity: number }) => sum + dm.miniature.cost * dm.quantity,
    0
  );

  return {
    ...draft,
    totalCost,
    isValid: totalCost <= draft.point_limit,
  };
}

// Get draft versions
export async function getDraftVersions(draftId: string) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  const draft = await prisma.draft.findFirst({
    where: {
      id: draftId,
      user_id: session.user.id,
    },
  });

  if (!draft) {
    throw new Error("Draft not found");
  }

  return await prisma.draftVersion.findMany({
    where: { draft_id: draftId },
    orderBy: { created_at: "desc" },
  });
}
