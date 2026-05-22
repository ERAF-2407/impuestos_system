"use client";
import fetchData from "@/app/components/FetchData";
import { useState, useEffect } from "react";
import FooterEn from "@/app/components/Footer/FooterEn";
import LoadingOverlay from "@/app/components/Loader";
import Link from "next/link";
import { useSession } from "next-auth/react";
import jwt from "jsonwebtoken";
import { useRouter } from "next/navigation";
import TableComponent from "@/app/components/Table/Table";
import Carga from "@/app/components/Carga";
import NameTaxpayer from "@/app/components/NameTaxpayer";
import { useDocumentTitle } from "@/app/hooks/useDocumentTitle";

interface DataPublicityBlurb {
  id: number;
  taxpayer: string;
  code: string;
  date: string;
  state: string;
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
    params?: { [key: string]: any },
  };
}

export default function PublicityBlurb() {
  useDocumentTitle("Solicitud de Publicidad y Propaganda")

  const { data: session, status } = useSession() as {
    data: UserSession;
    status: string;
  };
  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
  const [publicityBlurb, setPublicityBlurb] = useState<DataPublicityBlurb[]>(
    []
  ); // Especifica que rates es un array de objetos Rate
  const [townhall, setTownhall] = useState<any>(); // Asegúrate de definir también un tipo para townhall si es necesario
  const [taxpayer, setTaxpayer] = useState<ITaxpayer | null>(null);
  const [taxpayerSession, setTaxpayerSession] = useState<ITaxpayer | null>(
    null
  );
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const columns = [
    { label: "CÓDIGO", key: "code" },
    { label: "CONTRIBUYENTE ASOCIADO", key: "taxpayer" },
    { label: "FECHA", key: "date" },
    { label: "ESTADO", key: "state" },
  ];
  useEffect(() => {
    if (session) {
      if (session.user.taxpayer_id === "false") {
        router.push("/page/profile/create");
      } else {
        if (!session?.user?.params?.tax_customer_2) {
          router.push("/");
          return;
        }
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
            const resul = await fetchData(
              `${url}/website/get/request/publicity/blurb`,
              {
                token,
              }
            );
            if (resul.status) {
              setPublicityBlurb(resul.data);
            }
          }
        };
        fetchTaxpayer();
      }
    }
  }, [secretKey, url, session, router]);

  useEffect(() => {
    const fetchTownhall = async () => {
      const result = await fetchData(`${url}/website/get/townhall`, {});
      if (result.status) {
        setTownhall(result.data);
      }
    };
    fetchTownhall();
  }, [url]);

  if (!taxpayerSession) {
    return <LoadingOverlay />;
  }

  if (!townhall) {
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
          <b>Solicitud de publicidad y propaganda</b>
        </div>
        <div className="container overflow-hidden ">
          <div className="w-full md:w-full lg:w-full">
            <div className="bg-slate-300 bg-opacity-60 text-white  px-2 sm:px-5 md:px-10 rounded-md mt-6 py-10  ">
              <TableComponent
                columns={columns}
                data={publicityBlurb}
                route={"/page/publicityBlurb/record"}
                onRowClick={() => {
                  setIsLoading(true);
                  // Aquí puedes agregar más lógica si lo necesitas
                }}
              />
              <div className="-mt-10">
                <button
                  type="button"
                  onClick={() => {
                    setIsLoading(true);
                    router.push("/page/publicityBlurb/create/");
                  }}
                  className="text-white  bg-red-500  rounded-lg  text-xs md:text-lg px-1 md:px-4 py-2 text-center mb-10 "
                >
                  Añadir Registro
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
      <FooterEn />
    </>
  );
}
