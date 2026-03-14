import { useState } from "react";
import DoctorDashboard from "./pages/DoctorDashboard";
import LandingPage from "./pages/LandingPage";
import PatientDashboard from "./pages/PatientDashboard";

export type Page = "landing" | "doctor" | "patient";

export default function App() {
  const [page, setPage] = useState<Page>("landing");

  if (page === "doctor")
    return <DoctorDashboard onBack={() => setPage("landing")} />;
  if (page === "patient")
    return <PatientDashboard onBack={() => setPage("landing")} />;
  return <LandingPage onSelectRole={(role) => setPage(role)} />;
}
