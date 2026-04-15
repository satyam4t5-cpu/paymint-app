import { useState } from "react";
import LoginPage from "@/pages/LoginPage";
import RegisterPage from "@/pages/RegisterPage";
import HomePage from "@/pages/HomePage";

type PageType = "login" | "register" | "home";

export default function App() {
  const [page, setPage] = useState<PageType>("login");

  function navigate(to: string) {
    if (to === "login" || to === "register" || to === "home") {
      setPage(to as PageType);
    }
  }

  return (
    <div style={{ background: "#F5F6FA", minHeight: "100vh" }}>
      {page === "login" && <LoginPage onNavigate={navigate} />}
      {page === "register" && <RegisterPage onNavigate={navigate} />}
      {page === "home" && <HomePage onNavigate={navigate} />}
    </div>
  );
}
