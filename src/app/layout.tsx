// "use client";
import "./globals.css";
import { signOut } from "next-auth/react";
import Navbar from "./components/Navbar/Navbar";
import NavbarSon from "./components/Navbar/NavbarSon";
import Providers from "./context/Providers";
import SystemDisabled from "./components/disabledSystem";
import fetchData from "./components/FetchData";
import fetchDataNoCache from "./components/FetchDataNoCache";
import { Toaster } from "sonner";
// import Carga from "./components/Carga"; // Asegúrate de importar tu componente de carga
// import React, { useEffect, useState } from "react";
// import axios from "axios";

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // const [isLoading, setIsLoading] = useState(false);
  const isSystemDisabled = await checkSystemStatus();

  // useEffect(() => {
  //   const handleRouteChangeStart = () => setIsLoading(true);
  //   const handleRouteChangeComplete = () => setIsLoading(false);
  //   const handleRouteChangeError = () => setIsLoading(false);

  //   // Funciones para manejar los cambios de ruta
  //   const onRouteChangeStart = () => handleRouteChangeStart();
  //   const onRouteChangeComplete = () => handleRouteChangeComplete();
  //   const onRouteChangeError = () => handleRouteChangeError();

  //   // Aquí puedes usar 'window' para capturar eventos de navegación

  //   window.addEventListener("beforeunload", onRouteChangeStart);
  //   window.addEventListener("load", onRouteChangeComplete);

  //   // Cleanup
  //   return () => {
  //     window.removeEventListener("beforeunload", onRouteChangeStart);
  //     window.removeEventListener("load", onRouteChangeComplete);
  //   };
  // }, []);

  // Si el sistema está deshabilitado, muestra el template
  if (isSystemDisabled) {
    signOut();
    return (
      <>
        <html lang="en">
          <head>
            <title>Sistema de Tributos Municipales</title>
          </head>
          <body>
            <SystemDisabled />;
          </body>
        </html>
      </>
    );
  }

  return (
    <>
      <html lang="en">
        <head>
          <title>Sistema de Tributos Municipale</title>
        </head>
        {/* {isLoading && <Carga />} */}
        <body>
          <Providers>
            <Navbar />
            <NavbarSon />
            <main>{children}</main>
            <Toaster
              position="top-right"
              closeButton
              className="mt-9"
              richColors
            />
          </Providers>
        </body>
      </html>
    </>
  );
}

// Función para verificar el estado del sistema usando Axios
async function checkSystemStatus(): Promise<boolean> {
  try {
    // Hacemos la consulta a la URL usando Axios
    const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
    // const response = await fetchData(`${url}/website/validate/system`, {});
    const response = await fetchDataNoCache(`${url}/website/validate/system`, {});
    return response.disabled; // Devuelve el valor de `disabled` desde la API
  } catch (error) {
    console.error("Error verificando el estado del sistema:", error);
    return false; // En caso de error, asume que el sistema está habilitado
  }
}
