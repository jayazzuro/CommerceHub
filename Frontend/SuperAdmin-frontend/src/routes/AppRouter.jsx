import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "../pages/Login";
import Dashboard from "../pages/Dashboard";

// NEW
import Owner from "../pages/Owner";
import Package from "../pages/Package";
import AdminLayout from "../layout/AdminLayout";

function AppRouter() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />

        <Route path="/dashboard" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />

          {/* new */}
          <Route path="Owner" element={<Owner />} />
          <Route path="Package" element={<Package />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default AppRouter;
