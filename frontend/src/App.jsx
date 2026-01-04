import { BrowserRouter, Routes, Route } from "react-router-dom";
import Reports from "./pages/admin/Reports";
import ReportsDetail from "./pages/admin/ReportsDetail";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/admin/reports" element={<Reports />} />
        <Route path="/admin/reports/detail" element={<ReportsDetail />} />
      </Routes>
    </BrowserRouter>
  );
}
