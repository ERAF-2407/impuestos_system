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

type Legal = {
  id: number;
  name: string;
  rif: string;
  state: string;
  phone: string;
};

export default function LegalAccount() {
  useDocumentTitle("Cuenta Jurídica");

  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const [isLoading, setIsLoading] = useState(false);

  const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
  const router = useRouter();
  const { data: session, status } = useSession() as {
    data: UserSession;
    status: string;
  };
  const [taxpayer, setTaxpayer] = useState<ITaxpayer | null>(null);
  const [legalAccounts, setLegalAccounts] = useState<Legal[]>([]);

  const columns = [
    // {label: "ID", key: "id",},
    { label: "RIF", key: "rif" },
    { label: "CONTRIBUYENTE", key: "name" },
    { label: "ESTADO", key: "state" },
    { label: "TELÉFONO MÓVIL", key: "phone" },
  ];
  const manejarClick = () => {
    setIsLoading(true); // Inicia la carga
    router.push("/page/accountManagement/personalSignature/create");
  };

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
            const consult = {
              rif: result.taxpayer.rif,
              taxpayer_id: session.user.taxpayer_id,
            };
            const token = jwt.sign(consult, `${secretKey}`);
            const legalAccounts = await fetchData(
              `${url}/website/get/legal/account`,
              { token }
            );
            if (legalAccounts.status) {
              console.log(legalAccounts.legal_accounts);

              setLegalAccounts(legalAccounts.legal_accounts);
            }
          }
        };
        fetchTaxpayer();
      }
    }
  }, [session, secretKey, url, router]);

  if (!taxpayer) {
    return <LoadingOverlay />;
  }

  return (
    <>
      <section className="isolate bg-white px-2.5 sm:px-20 md:px-20 py-12  sm:py-32 md:py-32 lg:px-8 flex flex-col items-center">
        {isLoading && <Carga />}

        <div className="flex-grow ml-2 sm:ml-8 md:ml-8 flex justify-start text-2xl text-slate-500 sm:text-3xl md:text-3xl">
          <b>Cuenta Jurídica</b>
        </div>
        <div className="container overflow-hidden">
          <div className="w-full md:w-full lg:w-full">
            <div className="bg-slate-300 bg-opacity-60 text-white px-1 sm:px-16 md:px-16 rounded-md mt-6 py-14">
              <TableComponent
                columns={columns}
                data={legalAccounts}
                route={"/page/accountManagement/legalAccount/record"}
                onRowClick={() => {
                  setIsLoading(true);
                  // Asegúrate de no llamar a más funciones que puedan afectar el estado aquí
                }}
              />

              <div className="-mt-10">
                <Button
                  type="button"
                  onClick={() => {
                    setIsLoading(true);
                    router.push("/page/accountManagement/legalAccount/create");
                  }}
                  className="text-white  bg-red-500  rounded-lg text-xs sm:text-lg md:text-lg  px-2 ml-2 sm:ml-2 md:ml-2 sm:px-4 md:px-4 py-2 text-center mb-10 "
                >
                  Añadir Registro
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
      <FooterEn />
    </>
  );
}
