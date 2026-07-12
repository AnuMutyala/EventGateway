import { Routes, Route } from "react-router-dom";
import Public from "../pages/Public";
import Admin from "../pages/Admin";
import ThankYou from "../pages/ThankYou";
import NotFound from "../pages/NotFound";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Public />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="/thank-you" element={<ThankYou />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
