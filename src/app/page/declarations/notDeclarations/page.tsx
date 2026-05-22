"use client";
import FooterEn from "@/app/components/Footer/FooterEn";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import jwt from "jsonwebtoken";
import fetchData from "@/app/components/FetchData";
import LoadingOverlay from "@/app/components/Loader";
import TableComponent from "@/app/components/Table/Table";
import Carga from "@/app/components/Carga";
import NameTaxpayer from "@/app/components/NameTaxpayer";
import { useDocumentTitle } from "@/app/hooks/useDocumentTitle";
import ValidateDeclaration from "@/app/components/ValidateDeclaration";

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

export default function NotDeclaration() {
  useDocumentTitle("Declararaciones Sin Declarar");

  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
  const router = useRouter();
  const { data: session, status } = useSession() as {
    data: UserSession;
    status: string;
  };
  const [taxpayerSession, setTaxpayerSession] = useState<ITaxpayer | null>(
    null
  );
  const [taxpayer, setTaxpayer] = useState<ITaxpayer | null>(null);
  const [declarations, setDeclarations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const columns = [
    { label: "FECHA DE CREACIÓN", key: "create_date" },
    { label: "PERÍODO", key: "time_declaration" },
    { label: "LICENCIA DECLARADA", key: "code" },
    // { label: "MONTO DECLARADO", key: "total_amount" },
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
            setTaxpayerSession(result.taxpayer_session);
            setTaxpayer(result.taxpayer);

            const record = await fetchData(
              `${url}/website/get/declarations/undeclared`,
              { token }
            );
            if (record) {
              setDeclarations(record.declarations);
            }
          }
        };
        fetchTaxpayer();
      }
    }
  }, [session, router, secretKey, url]);

  if (session && session.user.profile === "true") {
    return <ValidateDeclaration />;
  }
  if (!taxpayer) {
    return <LoadingOverlay />;
  }
  if (!declarations) {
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
          <h2>Declararaciones</h2>
        </div>
        <div className="flex-grow  ml-8 flex justify-start md:text-3xl sm:text-2xl text-lg text-slate-500">
          <b>Sin Declarar</b>
        </div>
        <div className="container overflow-hidden">
          <div className="w-full md:w-full lg:w-full">
            <div className="bg-slate-300 bg-opacity-60 text-white  px-2 sm:px-5 md:px-10 rounded-md mt-6 py-10">
              <div className="overflow-x-auto">
                <TableComponent
                  columns={columns}
                  data={declarations}
                  sortByDate={true}
                  route={"/page/declarations/notDeclarations/create/"}
                  onRowClick={() => {
                    setIsLoading(true);
                    // Aquí puedes agregar más lógica si lo necesitas
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>
      <FooterEn />
    </>
  );
}
