import { Navigate, Route, Routes } from "react-router-dom";

// Phase 1 placeholder. Phase 4 adds the clinic layout and real page routes.
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<h1>BrightSmile Dental Clinic</h1>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
