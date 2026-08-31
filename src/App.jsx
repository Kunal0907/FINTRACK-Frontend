import { BrowserRouter, Routes, Route } from "react-router-dom";

import AppShell from "./components/AppShell";
import Login from "./pages/Login";
import Welcome from "./pages/Welcome";
import AllExpenses from "./pages/AllExpenses";
import VerifyLoginOtp from "./pages/VerifyLoginOtp";
import Dashboard from "./pages/Dashboard";
import AddExpense from "./pages/AddExpense";
import EditExpense from "./pages/EditExpense";
import ForgotPassword from "./pages/ForgotPassword";
import VerifyResetOtp from "./pages/VerifyResetOtp";
import ResetPassword from "./pages/ResetPassword";
import Register from "./pages/Register";
import FinancialPlanning from "./pages/FinancialPlanning";
import SavingsGoals from "./pages/SavingsGoals";
import Analytics from "./pages/Analytics";
import Insights from "./pages/Insights";
import SpendingStreak from "./pages/SpendingStreak";
import Achievements from "./pages/Achievements";

import "./App.css";

const protectedRoutes = [
    ["/dashboard", <Dashboard />],
    ["/expenses", <AllExpenses />],
    ["/add-expense", <AddExpense />],
    ["/edit-expense/:id", <EditExpense />],
    ["/financial-planning", <FinancialPlanning />],
    ["/savings-goals", <SavingsGoals />],
    ["/analytics", <Analytics />],
    ["/insights", <Insights />],
    ["/spending-streak", <SpendingStreak />],
    ["/achievements", <Achievements />],
];

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Welcome />} />
                <Route path="/login" element={<Login />} />
                <Route path="/verify-login-otp" element={<VerifyLoginOtp />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/verify-reset-otp" element={<VerifyResetOtp />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/register" element={<Register />} />

                {protectedRoutes.map(([path, element]) => (
                    <Route
                        key={path}
                        path={path}
                        element={<AppShell>{element}</AppShell>}
                    />
                ))}
            </Routes>
        </BrowserRouter>
    );
}

export default App;
