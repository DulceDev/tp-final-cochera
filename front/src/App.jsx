import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import SessionFormPage from "./pages/SessionFormPage";
import SessionsPage from "./pages/SessionsPage";
import SpotsPage from "./pages/SpotsPage";
import VehiclesPage from "./pages/VehiclesPage";
import SubscriptionsPage from "./pages/SubscriptionsPage";
import RatesPage from "./pages/RatesPage";
import OccupancyReportPage from "./pages/OccupancyReportPage";
import NotFoundPage from "./pages/NotFoundPage";

export default function App() {
  return (
    <BrowserRouter>
      <div className="layout">
        <Navbar />
        <main className="content">
          <Routes>
            <Route path="/" element={<SessionFormPage />} />
            <Route path="/sessions" element={<SessionsPage />} />
            <Route path="/spots" element={<SpotsPage />} />
            <Route path="/vehicles" element={<VehiclesPage />} />
            <Route path="/subscriptions" element={<SubscriptionsPage />} />
            <Route path="/rates" element={<RatesPage />} />
            <Route path="/report" element={<OccupancyReportPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}