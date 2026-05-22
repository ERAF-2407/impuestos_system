"use client";
import FooterEn from "@/app/components/Footer/FooterEn";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useContext, useEffect, useState } from "react";
import jwt from "jsonwebtoken";
import fetchData from "@/app/components/FetchData";
import LoadingOverlay from "@/app/components/Loader";
import TableComponent from "@/app/components/Table/Table";
import ValidatePatent from "@/app/components/ValidatePatent";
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
    profile?: string;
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
type Activity = {
  id: number;
  code: string;
  license_number: string;
  license_type: string;
  last_payment: string;
  state: string;
  condition: string;
};

export default function EconomicActivity() {
  useDocumentTitle("Licencia de Actividades Económicas");

  const [isLoading, setIsLoading] = useState(false);

  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
  const router = useRouter();
  const { data: session, status } = useSession() as {
    data: UserSession;
    status: string;
  };
  const [taxpayer, setTaxpayer] = useState<ITaxpayer | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [taxpayerSession, setTaxpayerSession] = useState<ITaxpayer | null>(
    null
  );
  const columns = [
    // {label: "ID", key: "id",},
    { label: "CÓDIGO", key: "code" },
    { label: "NÚMERO DE LICENCIA", key: "license_number" },
    { label: "TIPO DE LICENCIA ", key: "license_type" },
    { label: " FECHA DE ÚLTIMO PAGO", key: "last_payment" },
    { label: "ESTADO", key: "state" },
  ];
  useEffect(() => {
    if (session) {
      if (session.user.taxpayer_id === "false") {
        router.push("/page/profile/create");
      } else if (session.user.profile === "true") {
        return;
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
            const activities = await fetchData(
              `${url}/website/get/patent/economic/activity`,
              { token }
            );
            if (activities) {
              setActivities(activities.activities);
            }
          }
        };
        fetchTaxpayer();
      }
    }
  }, [session, router, secretKey, url]);

  if (session && session.user.profile === "true") {
    return <ValidatePatent />;
  }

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
          className="flex-grow  text-xl
                sm:ml-8 md:ml-8 flex justify-start sm:text-2xl md:text-3xl text-slate-500"
        >
          <b>Registro de Licencia de Actividades Económicas</b>
        </div>
        <div className="container overflow-hidden">
          <div className="w-full md:w-full lg:w-full">
            <div
              className="bg-slate-300 bg-opacity-60 text-white  px-2 md:px-10 sm:px-5 rounded-md mt-6 sm:py-14
            py-4 md:py-14 sm:mb-10
            "
            >
              <div className="overflow-x-auto">
                <TableComponent
                  columns={columns}
                  data={activities}
                  route={"/page/patent/registerEconomicActivityLicense/record"}
                  onRowClick={() => {
                    setIsLoading(true);
                    // Asegúrate de no llamar a más funciones que puedan afectar el estado aquí
                  }}
                />
              </div>
              <div className="-mt-20 sm:-mt-20 md:-mt-9"></div>

              <button
                type="button"
                onClick={() => {
                  setIsLoading(true);

                  router.push(
                    "/page/patent/registerEconomicActivityLicense/create/"
                  );
                }}
                className="text-white  bg-red-500  rounded-lg sm:text-sm md:text-lg text-xs px-4 py-2 text-center mb-10 "
              >
                Añadir Registro
              </button>
            </div>
          </div>
        </div>
      </section>
      <FooterEn />
    </>
  );
}
