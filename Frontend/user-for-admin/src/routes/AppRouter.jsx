import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "../pages/Home";
import Login from "../pages/Login";
import Register from "../pages/Register";
import Packages from "../pages/Packages";
import Contract from "../pages/Contract";
import Payment from "../pages/Payment";
import PaymentSuccess from "../pages/PaymentSuccess";
import VerifyContract from "../pages/VerifyContract";
import UserPackages from "../pages/UserPackages";
import Explorer from "../pages/Explorer";

function AppRouter() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/Login" element={<Login />} />
        <Route path="/Register" element={<Register />} />
        <Route path="/Packages" element={<Packages />} />
        <Route path="/contract/:packageId" element={<Contract />} />
        <Route path="/payment/:contractId" element={<Payment />} />
        <Route path="/payment-success" element={<PaymentSuccess />} />
        <Route path="/verify/:id" element={<VerifyContract />} />
        <Route path="/UserPackages" element={<UserPackages />} />
        <Route path="/explorer/:id" element={<Explorer />} />
      </Routes>
    </Router>
  );
}

export default AppRouter;
