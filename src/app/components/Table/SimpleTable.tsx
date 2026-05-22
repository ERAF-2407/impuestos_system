import { GlobalContext } from "@/app/context/GlobalContext";
import { useRouter } from "next/navigation";
import React, { useContext, useState } from "react";

interface SimpleTableProps {
  columns: Array<{ key: string; label: string }>;
  data: Array<{ [key: string]: any }>;
  rowsPerPage?: number;
  route?: string;
}

const SimpleTable: React.FC<SimpleTableProps> = ({
  columns,
  data = [],
  route = "",
}) => {
  const { dispatch } = useContext(GlobalContext);

  const updateValue = (newValue: any) => {
    dispatch({ type: "UPDATE_VALUE", payload: newValue });
  };
  const router = useRouter();

  //   const [currentPage, setCurrentPage] = useState(1);
  //   const [searchQuery, setSearchQuery] = useState("");
  //   const [rowsPerPage, setRowsPerPage] = React.useState(5);

  if (!data) {
    data = [];
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left rtl:text-center text-white-fff rounded-md dark:text-white-fff">
          <thead className="text-sm text-white-fff bg-slate-500">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className="border-b border-gray-300 px-4 py-2"
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.length > 0 ? (
              data.map((item, index) => (
                <tr
                  key={index}
                  className="bg-white border-b dark:bg-white hover:bg-gray-50 dark:hover:bg-gray-300 cursor-pointer"
                  onClick={() => {
                    if (route) {
                      updateValue({ id: item.id });
                      // onRowClick(`${route}`)
                      router.push(`${route}`);
                    }
                  }}
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className="px-0.5 py-4 font-medium text-slate-500 dark:text-slate-500"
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
                  className="text-center text-slate-500 text-2xl py-4"
                >
                  No hay datos disponibles
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default SimpleTable;
