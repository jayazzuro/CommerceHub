import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "../pages/Login";
import Dashboard from "../pages/Dashboard";
import Customer from "../pages/Customer";
import Product from "../pages/Product";
import Category from "../pages/Category";
import Staff from "../pages/Staff";
import Inventory from "../pages/Inventory";
import Order from "../pages/Order";
import Revenue from "../pages/Revenue";
import Analysis from "../pages/Analysis";
import AdminLayout from "../layout/AdminLayout";

function AppRouter() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="customer" element={<Customer />} />
          <Route path="product" element={<Product />} />
          <Route path="category" element={<Category />} />
          <Route path="Staff" element={<Staff />} />
          <Route path="Inventory" element={<Inventory />} />
          <Route path="Order" element={<Order />} />
          <Route path="Revenue" element={<Revenue />} />
          <Route path="Analysis" element={<Analysis />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default AppRouter;
