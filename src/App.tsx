import { HashRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Overview from "./pages/Overview";
import NewAnalysis from "./pages/NewAnalysis";
import Result from "./pages/Result";
import FeedbackPage from "./pages/FeedbackPage";
import ThemesPage from "./pages/ThemesPage";
import Demos from "./pages/Demos";
import Insights from "./pages/Insights";
import ResponsibleAI from "./pages/ResponsibleAI";
import Settings from "./pages/Settings";

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Overview />} />
          <Route path="nouvelle" element={<NewAnalysis />} />
          <Route path="retours" element={<FeedbackPage />} />
          <Route path="themes" element={<ThemesPage />} />
          <Route path="demos" element={<Demos />} />
          <Route path="insights" element={<Insights />} />
          <Route path="analyse/:id" element={<Result />} />
          <Route path="responsable" element={<ResponsibleAI />} />
          <Route path="parametres" element={<Settings />} />
          <Route path="*" element={<Overview />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
