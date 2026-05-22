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

type Vehicle = {
  id: number;
  code: string;
  class: string;
  brand: string;
  model: string;
  license_plate: string;
  state: string;
};

export default function PatentVehicle() {
  useDocumentTitle("Vehículos");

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
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const columns = [
    { label: "CÓDIGO", key: "code" },
    { label: "CLASE", key: "class" },
    { label: "MARCA", key: "brand" },
    { label: "MODELO", key: "model" },
    { label: "PLACA", key: "license_plate" },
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
            const vehicles = await fetchData(
              `${url}/website/get/patent/vehicle`,
              { token }
            );
            if (vehicles) {
              setVehicles(vehicles.vehicles);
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
      <div className="ml-2 mt-2 sm:mt-1 sm:ml-3 md:ml-64 md:mt-10 flex justify-start text-slate-500">
        <NameTaxpayer data={taxpayerSession} />
      </div>

      <section className="isolate bg-white px-2 md:px-10 sm:px-5 py-4  sm:py-4 lg:px-8 flex flex-col items-center">
        <div
          className="flex-grow  
               sm:ml-8 md:ml-8 flex justify-start sm:text-2xl md:text-3xl text-xl text-slate-500"
        >
          <b>Vehículos</b>
        </div>
        <div className="container overflow-hidden ">
          <div className="w-full md:w-full lg:w-full">
            <div className="bg-slate-300 bg-opacity-60 text-white  px-2 sm:px-5 md:px-10 rounded-md mt-6 py-10">
              <TableComponent
                columns={columns}
                data={vehicles}
                route={"/page/patent/patentVehicle/record"}
                onRowClick={() => {
                  setIsLoading(true);
                  // Asegúrate de no llamar a más funciones que puedan afectar el estado aquí
                }}
              />
            </div>
            <div className="sm:-mt-20 md:-mt-20 -mt-20 ml-1 md: sm:ml-10 ">
              <Button
                type="button"
                onClick={() => {
                  setIsLoading(true);

                  router.push("/page/patent/patentVehicle/create");
                }}
                className="text-white  bg-red-500  rounded-lg  text-xs md:text-lg px-1 md:px-4 py-2 text-center mb-10 "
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
