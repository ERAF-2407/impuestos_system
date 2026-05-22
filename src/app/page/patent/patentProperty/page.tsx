"use client";
import FooterEn from "@/app/components/Footer/FooterEn";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import jwt from "jsonwebtoken";
import fetchData from "@/app/components/FetchData";
import LoadingOverlay from "@/app/components/Loader";
import TableComponent from "@/app/components/Table/Table";
import { Button } from "@nextui-org/react";
import Carga from "@/app/components/Carga";
import NameTaxpayer from "@/app/components/NameTaxpayer";
import { useDocumentTitle } from "@/app/hooks/useDocumentTitle";

interface UserSession {
  user: {
    email?: string;
    fullname?: string;
    user_id?: number;
    taxpayer_id?: string;
    session_id?: string;
    csrf_token?: string;
    check?: string;
    taxpayer_session?: string;
  };
}

interface ITaxpayer {
  name: string;
  taxpayer_id: string;
  user_id: number;
  rif: string;
  state: string;
  municipality: string;
  parish: string;
  sector: string;
  local_phone: string;
  cellphone: string;
  profile: boolean;
}

type Property = {
  id: number;
  code: string;
  class: string;
  brand: string;
  model: string;
  license_plate: string;
  state: string;
};

export default function PatentProperty() {
  useDocumentTitle("Inmuebles Urbanos y Peri Urbanos");

  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
  const router = useRouter();
  const { data: session, status } = useSession() as {
    data: UserSession;
    status: string;
  };
  const [taxpayer, setTaxpayer] = useState<ITaxpayer | null>(null);
  const [taxpayerSession, setTaxpayerSession] = useState<ITaxpayer | null>(
    null
  );
  const [properties, setProperties] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const columns = [
    { label: "CÓDIGO", key: "code" },
    { label: "FICHA CATASTRAL", key: "cadastral_card" },
    { label: "TIPO DE PROPIEDAD", key: "property_type" },
    { label: "USO DE PROPIEDAD", key: "use_property" },
    { label: "PARROQUIA", key: "parish" },
    { label: "ESTADO", key: "state" },
  ];

  useEffect(() => {
    if (session) {
      if (session.user.taxpayer_id === "false") {
        router.push("/page/profile/create");
      } else {
        const fetchTaxpayer = async () => {
          const data = {
            taxpayer_id: session.user.taxpayer_id,
            taxpayer_session: session.user.taxpayer_session,
          };
          const token = jwt.sign(data, `${secretKey}`);
          const result = await fetchData(`${url}/website/profile`, { token });
          if (result) {
            setTaxpayer(result.taxpayer);
            setTaxpayerSession(result.taxpayer_session);
            const request = await fetchData(
              `${url}/website/get/patent/property`,
              { token }
            );
            if (request) {
              setProperties(request.properties);
            }
          }
        };
        fetchTaxpayer();
      }
    }
  }, [session, router, secretKey, url]);

  if (!taxpayer) {
    return <LoadingOverlay />;
  }

  if (!taxpayerSession) {
    return <LoadingOverlay />;
  }
  return (
    <>
      {isLoading && <Carga />}
      <div className="ml-2 mt-2 sm:mt-1 sm:ml-3 md:ml-32 md:mt-10 flex justify-start text-slate-500">
        <NameTaxpayer data={taxpayerSession} />
      </div>

      <section className="isolate bg-white px-2 md:px-10 sm:px-5 py-4  sm:py-4 lg:px-8 flex flex-col items-center">
        <div
          className="flex-grow  
             sm:ml-8 md:ml-8 flex justify-start sm:text-2xl md:text-3xl text-xl text-slate-500"
        >
          <b>Inmuebles Urbanos y Peri Urbanos</b>
        </div>
        <div className="container max-w-full   sm:px-6 md:px-8 lg:px-12 xl:px-20 2xl:px-24 overflow-x-hidden">
          <div className="bg-slate-300 bg-opacity-60 text-white  px-2 sm:px-5 md:px-10 rounded-md mt-6 py-10">
            <div className="overflow-x-auto">
              <TableComponent
                columns={columns}
                data={properties}
                route={"/page/patent/patentProperty/record"}
                onRowClick={() => {
                  setIsLoading(true);
                  // Asegúrate de no llamar a más funciones que puedan afectar el estado aquí
                }}
              />
            </div>
            <div className="-mt-10">
              <Button
                type="button"
                onClick={() => {
                  setIsLoading(true);

                  router.push("/page/patent/patentProperty/create");
                }}
                className="text-white  bg-red-500  rounded-lg  sm:text-sm text-xs md:text-lg px-1 md:px-4 py-2 text-center mb-10"
              >
                Añadir Registro
              </Button>
            </div>
          </div>
        </div>
      </section>
      <FooterEn />
    </>
  );
}
