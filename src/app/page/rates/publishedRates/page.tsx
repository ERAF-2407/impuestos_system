"use client";
import fetchData from "@/app/components/FetchData";
import { useState, useEffect } from "react";
import Footer from "@/app/components/Footer/Footer";
import LoadingOverlay from "@/app/components/Loader";
import { useSession } from "next-auth/react";
import FooterEn from "@/app/components/Footer/FooterEn";
import TableComponent from "@/app/components/Table/Table";
import { useDocumentTitle } from "@/app/hooks/useDocumentTitle";

type Townhall = {
  name: string;
};

type Rates = {
  name: string;
  id: number;
  amount: string;
  ucd: string;
};

// interface Rate {
//   id: string | number;
//   name: string;
//   type: string;
//   date: string;
// }

const columns = [
  { label: "NOMBRE", key: "name" },
  { label: "PRECIO", key: "amount" },
  { label: "PRECIO UCD", key: "ucd" },
];

export default function PublishedRates() {
  useDocumentTitle("Tasas Publicadas");

  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const [rates, setRates] = useState<Rates[]>([]); // Especifica que rates es un array de objetos Rate
  const [townhall, setTownhall] = useState<any>(); // Asegúrate de definir también un tipo para townhall si es necesario
  const { data: session } = useSession();

  useEffect(() => {
    const fetchTownhall = async () => {
      const result = await fetchData(`${url}/website/get/townhall`, {});
      if (result.status) {
        setTownhall(result.data);
      }
    };
    fetchTownhall();
  }, [url]);

  useEffect(() => {
    const fetchRates = async () => {
      const result = await fetchData(`${url}/website/get/rates`, {});
      if (result.status) {
        setRates(result.data);
      }
    };
    fetchRates();
  }, [url]);

  if (!rates || !townhall) {
    return <LoadingOverlay />;
  }

  return (
    <>
      <div className="flex flex-col min-h-screen ">
        <div className="flex-grow  ">
          <div className="container mx-auto overflow-y-hidden mt-20">
            <div className="flex justify-center">
              <div className="w-full md:w-11/12 -mt-1 sm:mt-4 md:mt-4 text-blue-900">
                <h1 className="text-center sm:md:text-5xl md:text-5xl text-2xl ">
                  Sistema de Tributos Municipales
                </h1>
                <h2 className="text-center text-xl sm:md:text-2xl md:text-2xl mt-4">
                  {townhall.name}
                </h2>
                <br />
                <h4 className="text-center font-bold text-3xl">
                  Tasas Publicadas
                </h4>
              </div>
            </div>
            <div className="container overflow-hidden">
              <div className="w-auto p-4 md:w-full lg:w-full">
                <div className="bg-slate-300 bg-opacity-60 text-white px-4 rounded-md mt-6 py-6">
                  <div className="overflow-x-auto">
                    <TableComponent
                      columns={columns}
                      data={rates}
                      route={""}
                      onRowClick={() => {}}
                    />
                  </div>
                </div>
              </div>
            </div>
            {/* <section
              className="isolate bg-white px-0 -py-20  -sm:py-20 lg:px-8 flex flex-col items-center"
              id="publicaciones-oficiales"
            >
              <div className="container:w-3/5">
                <div className="w-full md:w-full lg:w-full">
                  <div className="bg-slate-300 bg-opacity-60 text-white px-16 py-16 rounded-md mt-16  ">
                    <table className=" w-full text-sm text-left  rtl:text-center text-white-fff dark:text-white-fff">
                      <thead className="text-xs text-white-fff  bg-slate-500 ">
                        <tr>
                          <th scope="col" className="px-20 py-3">
                            Nombre
                          </th>
                          <th scope="col" className="px-20 py-3">
                            Precio
                          </th>
                          <th scope="col" className="px-20 py-3">
                            Precio UCD
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {Array.isArray(rates) &&
                          rates.map((rate) => (
                            <tr
                              key={rate.id}
                              className="bg-white border-b dark:bg-white hover:bg-gray-50"
                            >
                              <th
                                scope="row"
                                className="px-20 py-3 font-medium text-gray-900 whitespace-nowrap dark:text-slate-500"
                              >
                                {rate.name}
                              </th>
                              <td className="px-20 py-3 font-medium text-gray-900 whitespace-nowrap dark:text-slate-500">
                                {rate.amount}
                              </td>
                              <td className="px-20 py-3 font-medium text-gray-900 whitespace-nowrap dark:text-slate-500">
                                {rate.ucd}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </section> */}
          </div>
        </div>
        {!session && <Footer />}

        {session && <FooterEn />}
      </div>
    </>
  );
}
