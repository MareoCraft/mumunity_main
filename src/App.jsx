import { Navigate, Route, Routes } from "react-router-dom";
import HomePage from "./pages/HomePage";
import ProductPage from "./pages/ProductPage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/auth" element={<HomePage />} />
      <Route path="/post" element={<HomePage />} />
      <Route path="/profile" element={<HomePage />} />
      <Route path="/notifications" element={<HomePage />} />
      <Route path="/about" element={<ProductPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
