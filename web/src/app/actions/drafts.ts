"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";

// Create a new draft
export async function createDraft(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  const name = formData.get("name") as string;
  const pointLimit = parseInt(formData.get("point_limit") as string, 10);

  if (!name || !pointLimit) {
    throw new Error("Name and point limit are required");
  }

  const draft = await prisma.draft.create({
    data: {
      name,
      point_limit: pointLimit,
      user_id: session.user.id,
    },
  });

  revalidatePath("/drafts");
  redirect(`/drafts/${draft.id}`);
}

// Add miniature to draft
export async function addMiniatureToDraft(
  draftId: string,
  miniatureId: string,
  quantity: number = 1
) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  // Verify ownership
  const draft = await prisma.draft.findFirst({
    where: {
      id: draftId,
      user_id: session.user.id,
    },
  });

  if (!draft) {
    throw new Error("Draft not found or unauthorized");
  }

  // Get miniature cost
  const miniature = await prisma.miniature.findUnique({
    where: { id: miniatureId },
  });

  if (!miniature) {
    throw new Error("Miniature not found");
  }

  // Calculate current total
  const currentMiniatures = await prisma.draftMiniature.findMany({
    where: { draft_id: draftId },
    include: { miniature: true },
  });

  const currentTotal = currentMiniatures.reduce(
    (sum: number, dm: { miniature: { cost: number }; quantity: number }) => sum + dm.miniature.cost * dm.quantity,
    0
  );

  const newTotal = currentTotal + miniature.cost * quantity;

  // Validate points
  if (newTotal > draft.point_limit) {
    throw new Error(
      `Exceeds point limit (${draft.point_limit}). Current: ${currentTotal}, New: ${newTotal}`
    );
  }

  // Upsert the miniature
  await prisma.draftMiniature.upsert({
    where: {
      draft_id_miniature_id: {
        draft_id: draftId,
        miniature_id: miniatureId,
      },
    },
    update: {
      quantity: { increment: quantity },
    },
    create: {
      draft_id: draftId,
      miniature_id: miniatureId,
      quantity,
    },
  });

  // Save version snapshot
  await saveDraftVersion(draftId);

  revalidatePath(`/drafts/${draftId}`);
}

// Remove miniature from draft
export async function removeMiniatureFromDraft(
  draftId: string,
  miniatureId: string
) {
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
    throw new Error("Draft not found or unauthorized");
  }

  await prisma.draftMiniature.delete({
    where: {
      draft_id_miniature_id: {
        draft_id: draftId,
        miniature_id: miniatureId,
      },
    },
  });

  await saveDraftVersion(draftId);

  revalidatePath(`/drafts/${draftId}`);
}

// Update miniature quantity in draft
export async function updateMiniatureQuantity(
  draftId: string,
  miniatureId: string,
  quantity: number
) {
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
    throw new Error("Draft not found or unauthorized");
  }

  if (quantity <= 0) {
    // Remove instead
    await removeMiniatureFromDraft(draftId, miniatureId);
    return;
  }

  // Get miniature cost and calculate new total
  const miniature = await prisma.miniature.findUnique({
    where: { id: miniatureId },
  });

  if (!miniature) {
    throw new Error("Miniature not found");
  }

  const currentMiniatures = await prisma.draftMiniature.findMany({
    where: { draft_id: draftId },
    include: { miniature: true },
  });

  const currentTotal = currentMiniatures.reduce(
    (sum: number, dm: { miniature: { cost: number }; quantity: number }) => sum + dm.miniature.cost * dm.quantity,
    0
  );

  const existing = currentMiniatures.find(
    (dm: { miniature_id: string }) => dm.miniature_id === miniatureId
  );
  const existingQty = existing?.quantity || 0;
  const newTotal = currentTotal + miniature.cost * (quantity - existingQty);

  if (newTotal > draft.point_limit) {
    throw new Error(
      `Exceeds point limit (${draft.point_limit}). New total: ${newTotal}`
    );
  }

  await prisma.draftMiniature.update({
    where: {
      draft_id_miniature_id: {
        draft_id: draftId,
        miniature_id: miniatureId,
      },
    },
    data: { quantity },
  });

  await saveDraftVersion(draftId);

  revalidatePath(`/drafts/${draftId}`);
}

// Save draft version snapshot
async function saveDraftVersion(draftId: string) {
  const draftMiniatures = await prisma.draftMiniature.findMany({
    where: { draft_id: draftId },
    include: { miniature: true },
  });

  const snapshot = {
    miniatures: draftMiniatures.map((dm: any) => ({
      id: dm.miniature.id,
      name: dm.miniature.name,
      faction: dm.miniature.faction,
      set: dm.miniature.set,
      cost: dm.miniature.cost,
      attack: dm.miniature.attack,
      defense: dm.miniature.defense,
      hp: dm.miniature.hp,
      abilities: dm.miniature.abilities,
      image_url: dm.miniature.image_url,
      quantity: dm.quantity,
    })),
    savedAt: new Date().toISOString(),
  };

  await prisma.draftVersion.create({
    data: {
      draft_id: draftId,
      snapshot,
    },
  });
}

// Delete a draft
export async function deleteDraft(draftId: string) {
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
    throw new Error("Draft not found or unauthorized");
  }

  await prisma.draft.delete({
    where: { id: draftId },
  });

  revalidatePath("/drafts");
}

// Get drafts for current user
export async function getUserDrafts(): Promise<Prisma.DraftGetPayload<{
  include: {
    miniatures: {
      include: { miniature: true };
    };
  };
}>[]> {
  const session = await auth();
  if (!session?.user?.id) {
    return [];
  }

  return await prisma.draft.findMany({
    where: { user_id: session.user.id },
    include: {
      miniatures: {
        include: { miniature: true },
      },
    },
    orderBy: { updated_at: "desc" },
  });
}
