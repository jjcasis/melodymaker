import React from "react";
import { Link } from "react-router-dom";
import { useUser } from "../hooks/useUser"; // asumes hook de Fase1

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user } = useUser();
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="text-xl font-bold">GIFTMAGIC</Link>
          <nav className="flex items-center space-x-3">
            <Link to="/dashboard" className="text-sm text-gray-700">Dashboard</Link>
            <Link to="/receivers" className="text-sm text-gray-700">Receptores</Link>
            <Link to="/calendar" className="text-sm text-gray-700">Calendario</Link>
            {user ? <span className="text-sm text-gray-500">Hola, {user.email}</span> : <Link to="/login" className="text-sm text-blue-600">Entrar</Link>}
          </nav>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-4 py-6">{children}</main>
    </div>
  );
}
