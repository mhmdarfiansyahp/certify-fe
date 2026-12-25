import { Navigate } from "react-router-dom";

interface Props {
  children: React.ReactNode;
  allowedRoles: string[];
}

export default function ProtectedRoute({
  children,
  allowedRoles,
}: Props) {
  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    const roleHome: Record<string, string> = {
      admin: "/dashboard",
      instruktur: "/dashboard",
      mahasiswa: "/status-kompetensi",
    };

    return <Navigate to={roleHome[user.role] ?? "/login"} replace />;
  }

  return children;
}