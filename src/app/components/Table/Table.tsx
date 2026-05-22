import React, { useContext, useState, useEffect } from "react";
import { faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useRouter } from "next/navigation";
import { GlobalContext } from "@/app/context/GlobalContext";
import { Button, SortDescriptor } from "@nextui-org/react";

interface DataTableProps {
  columns: Array<{ key: string; label: string }>;
  data: Array<{ [key: string]: any }>;
  rowsPerPage?: number;
  route: string;
  onRowClick: any;
  sortByDate?: boolean;
  dateField?: string;
}

const DataTable: React.FC<DataTableProps> = ({
  columns,
  data,
  route,
  onRowClick,
  sortByDate = false,
  dateField = "createdAt",
}) => {
  const { dispatch } = useContext(GlobalContext);

  const updateValue = (newValue: any) => {
    dispatch({ type: "UPDATE_VALUE", payload: newValue });
  };

  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = React.useState(1);
  const [rowsPerPage, setRowsPerPage] = React.useState(5);
  const router = useRouter();

  if (!data) {
    data = [];
  }

  // Función para convertir diferentes formatos de fecha a timestamp
  const parseDate = (dateString:any) => {
    if (!dateString) return 0;

    // Caso: formato "dd/mm/yyyy" como "22/05/2025"
    if (
      typeof dateString === "string" &&
      dateString.match(/^\d{2}\/\d{2}\/\d{4}$/)
    ) {
      const [day, month, year] = dateString.split("/").map(Number);
      return new Date(year, month - 1, day).getTime();
    }

    // Caso: formato "dd-mm-yyyy" como "01-4-2025"
    if (
      typeof dateString === "string" &&
      dateString.match(/\d{1,2}-\d{1,2}-\d{4}/)
    ) {
      const datePart = dateString.split(" al ")[0]; // Tomar solo la primera fecha del rango
      const [day, month, year] = datePart.split("-").map(Number);
      return new Date(year, month - 1, day).getTime();
    }

    // Intentar como fecha normal
    const date = new Date(dateString);
    return isNaN(date.getTime()) ? 0 : date.getTime();
  };

  // Ordenar los datos de menor a mayor por fecha (más antigua primero)
  const sortedData = React.useMemo(() => {
    if (sortByDate && data.length > 0) {
      return [...data].sort((a, b) => {
        // Buscar la fecha en el campo especificado o en campos comunes
        const getDateValue = (item:any) => {
          if (item[dateField]) return parseDate(item[dateField]);
          if (item.created_at) return parseDate(item.created_at);
          if (item.createdAt) return parseDate(item.createdAt);
          if (item.date) return parseDate(item.date);

          // Buscar en todas las columnas si alguna contiene una fecha
          for (const column of columns) {
            if (
              column.key.toLowerCase().includes("date") ||
              column.key.toLowerCase().includes("fecha") ||
              column.label.toLowerCase().includes("date") ||
              column.label.toLowerCase().includes("fecha")
            ) {
              return parseDate(item[column.key]);
            }
          }
          return 0;
        };

        const dateA = getDateValue(a);
        const dateB = getDateValue(b);

        return dateA - dateB; // Orden ascendente: más antigua -> más reciente
      });
    }
    return data;
  }, [data, sortByDate, dateField, columns]);

  // Filtrar datos por búsqueda
  const filteredData = sortedData.filter((row) =>
    columns.some((column) =>
      String(row[column.key]).toLowerCase().includes(searchQuery.toLowerCase())
    )
  );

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

  const onRowsPerPageChange = React.useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      setRowsPerPage(Number(e.target.value));
      setCurrentPage(1);
    },
    []
  );

  // Resetear a la primera página cuando cambia el ordenamiento
  useEffect(() => {
    setCurrentPage(1);
  }, [sortByDate]);

  return (
    <>
      <div className="flex justify-between gap-3 items-end">
        <div className="relative flex items-center w-80 mb-2">
          <FontAwesomeIcon
            icon={faMagnifyingGlass}
            className="absolute left-5 text-gray-500"
          />
          <input
            placeholder="Buscar..."
            onChange={handleSearchChange}
            className="pl-10 w-44 md:w-full  h-12 text-blue-900 bg-white dark:bg-white rounded-full focus:outline-slate-500 my-4  ml-1  focus:ring-0 focus:border-none"
          />
        </div>
        <span className="text-gray-600 text-sm mb-4 mr-4">
          <div className="flex justify-between items-center my-4">
            <label className="flex  items-center text-default-400 md:text-lg text-xs text-slate-500">
              Filas por página:
              <select
                className="bg-transparent outline-none text-default-400 text-small"
                onChange={onRowsPerPageChange}
              >
                <option value="5">5</option>
                <option value="10">10</option>
                <option value="25">25</option>
                <option value="50">50</option>
              </select>
            </label>
          </div>
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left rtl:text-center text-white-fff rounded-md dark:text-white-fff">
          <thead className="text-xs md:text-sm text-white-fff bg-slate-500">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className="border-b border-gray-300 px-1 sm:px-4 md:px-4 py-2"
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {currentData.length > 0 ? (
              currentData.map((item, index) => (
                <tr
                  key={index}
                  className=" bg-white border-b dark:bg-white hover:bg-gray-50 dark:hover:bg-gray-300 cursor-pointer"
                  onClick={() => {
                    updateValue({ id: item.id });
                    onRowClick(`${route}`);
                    router.push(`${route}`);
                  }}
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className="px-2 sm:px-6 md:px-6 py-2 sm:py-4 md:py-4 font-medium text-slate-500 dark:text-slate-500"
                    >
                      {item[column.key]}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={columns.length}
                  className="text-center text-slate-500 text-sm md:text-2xl py-4"
                >
                  No hay datos disponibles
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex justify-center mt-5">
        <nav aria-label="Page navigation example">
          <ul className="flex items-center -space-x-px h-10 text-base">
            <li>
              <button
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 1}
                className={`flex items-center justify-center px-4 h-10 leading-tight text-gray-500 bg-white border border-e-0 border-gray-100 rounded-s-lg ${
                  currentPage === 1
                    ? "cursor-not-allowed opacity-50"
                    : "hover:bg-gray-100 hover:text-gray-700"
                }`}
              >
                <span className="sr-only">Previous</span>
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
            {Array.from({ length: Math.min(totalPages, 10) }, (_, index) => (
              <li key={index}>
                <button
                  onClick={() => setCurrentPage(index + 1)}
                  className={`flex items-center justify-center px-4 h-10 leading-tight border border-gray-300 ${
                    currentPage === index + 1
                      ? "text-blue-900 border-slate-500 bg-blue-50 hover:bg-blue-100 hover:text-blue-800"
                      : "text-slate-500 bg-white hover:bg-gray-100 hover:text-gray-700"
                  }`}
                >
                  {index + 1}
                </button>
              </li>
            ))}
            <li>
              <button
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className={`flex items-center justify-center px-4 h-10 leading-tight text-gray-500 bg-white border border-gray-300 rounded-e-lg ${
                  currentPage === totalPages
                    ? "cursor-not-allowed opacity-50"
                    : "hover:bg-gray-100 hover:text-gray-700"
                }`}
              >
                <span className="sr-only">Next</span>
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
      </div>

      <div className="mt-4">
        <div className="flex justify-end items-center mt-4">
          <Button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="py-2 text-xs md:text-lg px-1 md:px-4 bg-red-500 text-white rounded-lg disabled:bg-gray-300 mr-2"
          >
            Atrás
          </Button>
          <Button
            onClick={() =>
              setCurrentPage((prev) => Math.min(prev + 1, totalPages))
            }
            disabled={currentPage === totalPages}
            className="py-2 bg-red-500 text-white rounded-lg text-xs md:text-lg px-1 md:px-4 disabled:bg-gray-300"
          >
            Siguiente
          </Button>
        </div>
      </div>
    </>
  );
};

export default DataTable;
