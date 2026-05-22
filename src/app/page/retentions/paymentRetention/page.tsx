"use client";
import fetchData from "@/app/components/FetchData";
import { useState, useEffect } from "react";
import LoadingOverlay from "@/app/components/Loader";
import { useSession } from "next-auth/react";
import jwt from "jsonwebtoken";
import { useRouter } from "next/navigation";
import TableComponent from "@/app/components/Table/Table";
import Carga from "@/app/components/Carga";
import FooterEn from "@/app/components/Footer/FooterEn";
import NameTaxpayer from "@/app/components/NameTaxpayer";
import { useDocumentTitle } from "@/app/hooks/useDocumentTitle";
import ValidateRetentions from "@/app/components/ValidateRetentions";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFilePdf } from "@fortawesome/free-solid-svg-icons";

interface Retention {
  id: number;
  name: string;
  period: string;
  paymentDate: string;
  bankAccount: string;
  reference: string;
  amountTotal: number;
  taxpayerRetentionCount: number;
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
    params?: { [key: string]: any };
  };
}

export default function Retentions() {
  useDocumentTitle("Retenciones");

  const { data: session, status } = useSession() as {
    data: UserSession;
    status: string;
  };
  const [isLoading, setIsLoading] = useState(false);

  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
  const [retentions, setRetentions] = useState<Retention[]>([]); // Especifica que rates es un array de objetos Rate
  const [townhall, setTownhall] = useState<any>(); // Asegúrate de definir también un tipo para townhall si es necesario
  const [taxpayer, setTaxpayer] = useState<ITaxpayer | null>(null);
  const [taxpayerSession, setTaxpayerSession] = useState<ITaxpayer | null>(
    null
  );
  const router = useRouter();

  const handleDownloadPdf = () => {
    const data = {
      record_id: taxpayerSession,
    };

    const token = jwt.sign(data, `${secretKey}`);

    var downloadUrl = `${url}/website/retentions/pdf/${token}`;
    var link = document.createElement("a");
    link.href = downloadUrl;
    link.target = "_blank"; // Abre el enlace en una nueva pestaña
    document.body.appendChild(link);
    link.click();
    // Elimina el enlace del DOM después de la descarga
    document.body.removeChild(link);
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
            setTaxpayerSession(result.taxpayer_session);
            setTaxpayer(result.taxpayer);
            const resul = await fetchData(
              `${url}/website/paymet_retentions/list`,
              {
                token,
              }
            );
            if (resul.status) {
              setRetentions(resul.data);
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

  const columns = [
    { label: "RIF", key: "tax_partner_rif" },
    { label: "EMPRESA", key: "partner_id_name" },
    { label: "REFERENCIA", key: "payment_reference" },
    { label: "RETENCIÓN", key: "retention" },
    { label: "CANTIDAD", key: "payment_amount" },
    { label: "BANCO", key: "bank_account_name" },
    { label: "FECHA", key: "payment_date" },
    { label: "ESTADO", key: "state" },
  ];

  if (
    session &&
    session.user &&
    session.user.params &&
    session.user.params.is_retention === false
  ) {
    return <ValidateRetentions />;
  }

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
          <b>Pagos de retención</b>
        </div>
        <div className="container overflow-hidden ">
          <div className="w-auto p-1 md:w-full lg:w-full">
            <div className="bg-slate-300 bg-opacity-60 text-white  px-2 sm:px-10 md:px-10 rounded-md mt-6 py-8">
              <div className="flex justify-end mr-2">
                <button
                  type="button"
                  className="py-1 px-2 border-2 border-zinc-400 hover:bg-zinc-400 hover:text-white-fff text-zinc-400 font-montserrat rounded-lg"
                  onClick={() => {
                    handleDownloadPdf();
                  }}
                >
                  <p className="text-xs sm:text-base md:text-base">
                    <b> Certificado </b>
                    <FontAwesomeIcon icon={faFilePdf} />
                  </p>
                </button>
              </div>
              <TableComponent
                columns={columns}
                data={retentions}
                route={""}
                onRowClick={() => {
                  // Asegúrate de no llamar a más funciones que puedan afectar el estado aquí
                }}
              />
            </div>
          </div>
        </div>
        <FooterEn />
      </section>
    </>
  );
}
