import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { AppShell } from "./components/layout/AppShell";
import { RequireAuth } from "./components/RequireAuth";
import { DataProvider } from "./context/DataContext";
import Assistant from "./pages/Assistant";
import Attendance from "./pages/Attendance";
import Dashboard from "./pages/Dashboard";
import Fees from "./pages/Fees";
import ForgotPassword from "./pages/ForgotPassword";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import Schedule from "./pages/Schedule";
import Signup from "./pages/Signup";
import StudentProfile from "./pages/StudentProfile";
import Students from "./pages/Students";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route
          element={
            <RequireAuth>
              <DataProvider>
                <AppShell />
              </DataProvider>
            </RequireAuth>
          }
        >
          <Route path="/app" element={<Dashboard />} />
          <Route path="/app/students" element={<Students />} />
          <Route path="/app/students/:id" element={<StudentProfile />} />
          <Route path="/app/attendance" element={<Attendance />} />
          <Route path="/app/fees" element={<Fees />} />
          <Route path="/app/schedule" element={<Schedule />} />
          <Route path="/app/assistant" element={<Assistant />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
