import { useMemo } from "react";
import { PageHeader, DemoNote } from "../components/ui";
import { ThemesPanel } from "../components/ThemesPanel";
import { analyze } from "../lib/engine";
import { loadFeedback } from "../lib/storage";

export default function ThemesPage() {
  const themes = useMemo(() => analyze(loadFeedback(), {}).themes, []);
  return (
    <div>
      <PageHeader title="Thèmes et irritants" subtitle="Classement des thèmes, matrice fréquence × impact et détail des irritants sur l'ensemble des retours simulés." />
      <ThemesPanel themes={themes} />
      <DemoNote className="mt-6 text-center" />
    </div>
  );
}
