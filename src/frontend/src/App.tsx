import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { AdminPage } from "./pages/AdminPage";
import { CoinsPage } from "./pages/CoinsPage";
import { Dashboard } from "./pages/Dashboard";
import { NewsPage } from "./pages/NewsPage";
import { ReviewPage } from "./pages/ReviewPage";
import { SignalsPage } from "./pages/SignalsPage";
import { StrategyPage } from "./pages/StrategyPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="coins" element={<CoinsPage />} />
          <Route path="signals" element={<SignalsPage />} />
          <Route path="news" element={<NewsPage />} />
          <Route path="review" element={<ReviewPage />} />
          <Route path="strategy" element={<StrategyPage />} />
          <Route path="admin" element={<AdminPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
