import React, { useEffect, useState, FC } from "react";
import { Suspense } from "react";
// Renombra la función importada para evitar el conflicto de nombres
import fetchDataFromAppComponents from "@/app/components/FetchData";
import FooterEn from "@/app/components/Footer/FooterEn";

interface LoadingOverlayProps {
  children?: React.ReactNode;
}

// Asumiendo que fetchDataFromAppComponents es una función que acepta una URL y devuelve una promesa
// Asegúrate de que FetchData.ts esté correctamente tipificado
async function fetchData(url: string): Promise<any> {
  // Implementación de fetchData
  // Por ejemplo, una llamada a fetch API
  return fetch(url).then((response) => response.json());
}

const LoadingOverlay: FC<LoadingOverlayProps> = ({ children }) => {
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [showError, setShowError] = useState<boolean>(false);
  const [data, setData] = useState<any>(null); // Ajusta el tipo según tus necesidades
  const url = process.env.NEXT_PUBLIC_URL_INSTANCE || "";

  useEffect(() => {
    let isCancelled = false;

    const loadData = async () => {
      try {
        // Usa la función renombrada aquí
        const fetchedData = await fetchDataFromAppComponents(url, fetchData);
        if (!isCancelled) {
          setData(fetchedData);
          setIsLoading(false);
        }
      } catch (error) {
        if (!isCancelled) {
          setShowError(true);
          setIsLoading(false);
        }
      }
    };

    loadData();

    const timeoutId = setTimeout(() => {
      if (isLoading && isCancelled) {
        setShowError(true);
        setIsLoading(false);
      }
    }, 5000); // Tiempo de espera antes de mostrar el error

    return () => {
      isCancelled = true;
      clearTimeout(timeoutId);
    };
  }, [url, isLoading]);

  const content = <>{children}</>;

  return (
    <Suspense fallback={<div className="loading-overlay "></div>}>
      {showError ? (
        <div className="flex items-center justify-center min-h-full bg-white py-44">
          <div className="flex flex-col">
            <div className="flex flex-col items-center">
              <div className="text-blue-900 font-bold text-9xl">404</div>

              <div className="font-bold text-3xl xl:text-7xl lg:text-6xl md:text-5xl mt-10">
                Esta página no existe
              </div>

              <div className="text-gray-400 font-medium text-sm md:text-xl lg:text-2xl mt-8">
                No se pudo encontrar la página que estás buscando.
              </div>

              <a
                href="/page/home#inicio"
                className="flex items-center space-x-2 bg-blue-900 hover:bg-blue-800 text-gray-100 px-4 py-2 mt-6 rounded transition duration-150"
                title="Return Home"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M9.707 14.707a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 1.414L7.414 9H15a1 1 0 110 2H7.414l2.293 2.293a1 1 0 010 1.414z"
                    clipRule="evenodd"
                  ></path>
                </svg>
                <span>Inicio</span>
              </a>
            </div>
          </div>
          <FooterEn />
        </div>
      ) : isLoading ? (
        <div className="loading-overlay">
          <div id="page">
            <div id="container">
              <div id="ring"></div>
              <div id="ring"></div>
              <div id="ring"></div>
              <div id="ring"></div>
              <div id="wifi-loader">
                <div
                  id="imgs"
                  className="flex items-center justify-center h-screen"
                ></div>

                <div className="text" data-text="CARGANDO"></div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        content
        // <div className="flex items-center justify-center min-h-full bg-white py-44 ">
        //   <div className="flex flex-col">
        //     <div className="flex flex-col items-center">
        //       <div className="text-blue-900 font-bold text-9xl">500</div>

        //       <div className="font-bold text-3xl xl:text-7xl lg:text-6xl md:text-5xl mt-10">
        //         Esta página no existe
        //       </div>

        //       <div className="text-gray-400 font-medium text-sm md:text-xl lg:text-2xl mt-8">
        //         Hubo un problema en el servidor.
        //       </div>

        //       <a
        //         href="/page/home#inicio"
        //         className="flex items-center space-x-2 bg-blue-900 hover:bg-blue-800 text-gray-100 px-4 py-2 mt-6 rounded transition duration-150"
        //         title="Return Home"
        //       >
        //         <svg
        //           xmlns="http://www.w3.org/2000/svg"
        //           className="h-5 w-5"
        //           viewBox="0 0 20 20"
        //           fill="currentColor"
        //         >
        //           <path
        //             fill-rule="evenodd"
        //             d="M9.707 14.707a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 1.414L7.414 9H15a1 1 0 110 2H7.414l2.293 2.293a1 1 0 010 1.414z"
        //             clip-rule="evenodd"
        //           ></path>
        //         </svg>
        //         <span>Inicio</span>
        //       </a>
        //     </div>
        //   </div>
        //   <FooterEn />
        // </div>
      )}
    </Suspense>
  );
};

export default LoadingOverlay;
