import { getDraft, getMiniatures } from "../../actions/miniatures";
import DraftDetail from "./DraftDetail";

export default async function DraftDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [draft, miniatures] = await Promise.all([
    getDraft(id),
    getMiniatures(),
  ]);

  return <DraftDetail draft={draft} allMiniatures={miniatures} />;
}
