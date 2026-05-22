"use client";
import { useState, useEffect } from "react";
import fetchData from "@/app/components/FetchData";
import LoadingOverlay from "@/app/components/Loader";
import { faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Button } from "@nextui-org/react";

interface Ordinance {
  id: number;
  name: string;
  type: string;
  date: string;
}

const OffPublications = () => {
  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const [ordinances, setOrdinances] = useState<Ordinance[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [rowsPerPage, setRowsPerPage] = useState(5);

  useEffect(() => {
    const fetchOrdinances = async () => {
      try {
        setIsLoading(true);
        const result = await fetchData(`${url}/website/get/ordinance`, {});
        if (result.status) {
          setOrdinances(result.data);
        }
      } catch (error) {
        console.error("Error fetching ordinances:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrdinances();
  }, [url]);

  // Filtrar datos basados en la búsqueda
  const filteredData = ordinances.filter((ordinance) =>
    ["name", "type", "date"].some((key) =>
      String(ordinance[key as keyof Ordinance])
        .toLowerCase()
        .includes(searchQuery.toLowerCase())
    )
  );

  // Calcular total de páginas
  const totalPages = Math.ceil(filteredData.length / rowsPerPage);

  // Obtener datos para la página actual
  const currentData = filteredData.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  const onRowsPerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setRowsPerPage(Number(e.target.value));
    setCurrentPage(1);
  };

  if (isLoading) {
    return <LoadingOverlay />;
  }

  return (
    <>
      <section
        className="isolate bg-white px-4 pt-12 sm:py-24 lg:px-8 flex flex-col items-center"
        id="publicaciones-oficiales"
      >
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="text-3xl font-bold tracking-tight text-red-500 sm:text-4xl mb-10">
            Publicaciones Oficiales
          </h1>
        </div>

        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="bg-slate-300 bg-opacity-60 text-white p-4 sm:p-6 lg:p-8 rounded-md mt-8 sm:mt-12 lg:mt-16 overflow-auto">
            {/* Barra de búsqueda y paginación */}
            <div className="flex flex-col sm:flex-row justify-between gap-4 items-end mb-4">
              <div className="relative flex items-center w-full sm:w-80">
                <FontAwesomeIcon
                  icon={faMagnifyingGlass}
                  className="absolute left-3 sm:left-4 text-gray-500"
                />
                <input
                  placeholder="Buscar publicación..."
                  onChange={handleSearchChange}
                  className="pl-8 sm:pl-10 w-full h-10 sm:h-12 text-blue-900 bg-white rounded-full focus:outline-slate-500 focus:ring-0 focus:border-none text-sm sm:text-base"
                />
              </div>

              <div className="flex items-center text-gray-600 w-full sm:w-auto justify-end sm:justify-start">
                <label className="flex items-center text-slate-500 text-sm sm:text-base mr-2">
                  Filas por página:
                  <select
                    className="ml-2 bg-transparent outline-none text-slate-500 text-sm sm:text-base border rounded p-1"
                    onChange={onRowsPerPageChange}
                    value={rowsPerPage}
                  >
                    <option value="5">5</option>
                    <option value="10">10</option>
                    <option value="25">25</option>
                    <option value="50">50</option>
                  </select>
                </label>
              </div>
            </div>

            {/* Contenedor responsivo para la tabla */}
            <div className="overflow-x-auto">
              {/* Tabla de ordenanzas - versión desktop */}
              <table className="hidden md:table min-w-full text-sm text-left rtl:text-center text-white-fff">
                <thead className="text-xs text-white-fff bg-slate-500">
                  <tr>
                    <th scope="col" className="px-4 py-3 sm:px-6 sm:py-3">
                      Título
                    </th>
                    <th scope="col" className="px-4 py-3 sm:px-6 sm:py-3">
                      Tipo
                    </th>
                    <th scope="col" className="px-4 py-3 sm:px-6 sm:py-3">
                      Fecha
                    </th>
                    <th scope="col" className="px-4 py-3 sm:px-6 sm:py-3">
                      Acción
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {currentData.length > 0 ? (
                    currentData.map((ordinance) => (
                      <tr
                        key={ordinance.id}
                        className="bg-white border-b hover:bg-gray-50"
                      >
                        <td className="px-4 py-4 sm:px-6 font-medium text-slate-500 whitespace-nowrap">
                          {ordinance.name}
                        </td>
                        <td className="px-4 py-4 sm:px-6 text-slate-500 whitespace-nowrap">
                          {ordinance.type}
                        </td>
                        <td className="px-4 py-4 sm:px-6 text-slate-500 whitespace-nowrap">
                          {ordinance.date}
                        </td>
                        <td className="px-4 py-4 sm:px-6">
                          <a
                            href={`${url}/web/content/tc.ordinance/${ordinance.id}/attachment`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-blue-600 hover:text-blue-800"
                          >
                            Descargar
                          </a>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={4}
                        className="text-center py-4 text-slate-500"
                      >
                        No se encontró la publicación
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              {/* Versión móvil - Cards */}
              <div className="md:hidden space-y-4">
                {currentData.length > 0 ? (
                  currentData.map((ordinance) => (
                    <div
                      key={ordinance.id}
                      className="bg-white p-4 rounded-lg shadow"
                    >
                      <div className="flex justify-between items-start">
                        <h3 className="text-lg font-medium text-slate-500">
                          {ordinance.name}
                        </h3>
                        <span className="text-sm text-slate-500 bg-slate-100 px-2 py-1 rounded">
                          {ordinance.type}
                        </span>
                      </div>
                      <div className="mt-2 flex justify-between items-center">
                        <span className="text-sm text-slate-500">
                          {ordinance.date}
                        </span>
                        <a
                          href={`${url}/web/content/tc.ordinance/${ordinance.id}/attachment`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm font-medium text-blue-600 hover:text-blue-800"
                        >
                          Descargar
                        </a>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-4 text-slate-500">
                    No se encontró la publicación
                  </div>
                )}
              </div>
            </div>

            {/* Paginación */}
            <div className="flex flex-col sm:flex-row justify-between items-center mt-4 gap-4">
              <div className="text-sm text-gray-600">
                Mostrando publicaciones
              </div>

              <nav aria-label="Page navigation">
                <ul className="flex items-center -space-x-px h-8 sm:h-10 text-sm sm:text-base">
                  <li>
                    <button
                      onClick={() => setCurrentPage(currentPage - 1)}
                      disabled={currentPage === 1}
                      className={`flex items-center justify-center px-3 sm:px-4 h-8 sm:h-10 leading-tight text-gray-500 bg-white border border-e-0 border-gray-300 rounded-s-lg ${
                        currentPage === 1
                          ? "cursor-not-allowed opacity-50"
                          : "hover:bg-gray-100 hover:text-gray-700"
                      }`}
                    >
                      <span className="sr-only">Anterior</span>
                      <svg
                        className="w-3 h-3 rtl:rotate-180"
                        aria-hidden="true"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 6 10"
                      >
                        <path
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M5 1 1 5l4 4"
                        />
                      </svg>
                    </button>
                  </li>

                  {Array.from({ length: Math.min(totalPages, 3) }).map(
                    (_, index) => {
                      let pageNum;
                      if (totalPages <= 3) {
                        pageNum = index + 1;
                      } else if (currentPage <= 2) {
                        pageNum = index + 1;
                      } else if (currentPage >= totalPages - 1) {
                        pageNum = totalPages - 2 + index;
                      } else {
                        pageNum = currentPage - 1 + index;
                      }

                      return (
                        <li key={index}>
                          <button
                            onClick={() => setCurrentPage(pageNum)}
                            className={`flex items-center justify-center px-3 sm:px-4 h-8 sm:h-10 leading-tight border border-gray-300 ${
                              currentPage === pageNum
                                ? "text-blue-600 border-slate-500 bg-blue-50 hover:bg-blue-100 hover:text-blue-800"
                                : "text-slate-500 bg-white hover:bg-gray-100 hover:text-gray-700"
                            }`}
                          >
                            {pageNum}
                          </button>
                        </li>
                      );
                    }
                  )}

                  <li>
                    <button
                      onClick={() => setCurrentPage(currentPage + 1)}
                      disabled={currentPage === totalPages || totalPages === 0}
                      className={`flex items-center justify-center px-3 sm:px-4 h-8 sm:h-10 leading-tight text-gray-500 bg-white border border-gray-300 rounded-e-lg ${
                        currentPage === totalPages || totalPages === 0
                          ? "cursor-not-allowed opacity-50"
                          : "hover:bg-gray-100 hover:text-gray-700"
                      }`}
                    >
                      <span className="sr-only">Siguiente</span>
                      <svg
                        className="w-3 h-3 rtl:rotate-180"
                        aria-hidden="true"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 6 10"
                      >
                        <path
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="m1 9 4-4-4-4"
                        />
                      </svg>
                    </button>
                  </li>
                </ul>
              </nav>

              <div className="flex gap-2">
                <Button
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                  disabled={currentPage === 1}
                  className="px-3 sm:px-4 py-1 sm:py-2 bg-blue-600 text-white rounded-lg disabled:bg-gray-300 text-sm sm:text-base"
                >
                  Anterior
                </Button>
                <Button
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                  }
                  disabled={currentPage === totalPages || totalPages === 0}
                  className="px-3 sm:px-4 py-1 sm:py-2 bg-blue-600 text-white rounded-lg disabled:bg-gray-300 text-sm sm:text-base"
                >
                  Siguiente
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        className="mt-8 isolate bg-white px-6 py-32 sm:py-32 lg:px-8 flex flex-col items-center"
        id="ver-mas"
      >
        <div className="flex flex-col md:flex-row items-center gap-8 w-full max-w-6xl">
          <div className="w-full md:w-1/2">
            <video className="w-full h-auto rounded-xl shadow-lg" controls>
              <source src="/Video/REGISTRO.mp4" type="video/mp4" />
              Tu navegador no soporta el elemento de video.
            </video>
          </div>
          <div className="w-full md:w-1/2 flex flex-col">
            <h2 className="text-3xl md:text-4xl font-bold text-blue-900 mb-4">
              Conoce cómo funciona nuestro Sistema de Tributos Municipales
            </h2>
            <p className="text-slate-600 text-lg leading-relaxed">
              El sistema de tributos municipales Güirirí le ofrece al
              contribuyente una nueva forma de gestionar sus compromisos ante la
              administración tributaria municipal, poniendo a su servicio una
              plataforma tecnológica que le facilitará cumplir con sus
              obligaciones tributarias de una manera rápida, transparente y
              efectiva, pudiendo a la vez realizar solicitudes y trámites como
              registros, solvencias, permisos, entre otros, todo esto de manera
              automatizada y en línea desde cualquier lugar que se encuentre,
              sin necesidad de trasladarse a las oficinas municipales.
            </p>
          </div>
        </div>
      </section>
    </>
  );
};

export default OffPublications;
