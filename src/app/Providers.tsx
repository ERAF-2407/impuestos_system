"use client";

import { SessionProvider } from "next-auth/react";
import { useState, useEffect } from "react";
import LoadingOverlay from "./components/Loader";
import "../app/globals.css"; // Asegúrate de ajustar la ruta según tu estructura de archivos

interface Props {
  children: React.ReactNode;
}

export default function Providers({ children }: Props) {
  return (
    <>
      <SessionProvider>{children}</SessionProvider>;
    </>
  );
}
