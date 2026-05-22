"use client";
import FooterEn from "@/app/components/Footer/FooterEn";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import jwt from "jsonwebtoken";
import fetchData from "@/app/components/FetchData";
import LoadingOverlay from "@/app/components/Loader";
import TableComponent from "@/app/components/Table/Table";
import NameTaxpayer from "@/app/components/NameTaxpayer";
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

export default function PendingPayment() {
  useDocumentTitle("Histórico de Pago del Contribuyente");

  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
  const router = useRouter();
  const { data: session, status } = useSession() as {
    data: UserSession;
    status: string;
  };
  const [taxpayer, setTaxpayer] = useState<ITaxpayer | null>(null);
  const [dataRecord, setdataRecord] = useState([]);
  const [fullRecord, setFullRecord] = useState(false);
  const [taxpayerSession, setTaxpayerSession] = useState<ITaxpayer | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(false);

  const columns = [
    { label: "Número de recibo", key: "name" },
    { label: "Fecha del recibo", key: "date_invoice" },
    { label: "Total", key: "amount_total" },
    { label: "Referencia del pago", key: "payment_reference" },
    { label: "Fecha de pago", key: "payment_date" },
    { label: "Pago total", key: "payment_amount" },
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
            view_origin: "viewOpen",
          };
          const token = jwt.sign(data, `${secretKey}`);
          const result = await fetchData(`${url}/website/profile`, { token });
          if (result) {
            setTaxpayerSession(result.taxpayer_session);
            setTaxpayer(result.taxpayer);
            const record = await fetchData(
              `${url}/website/receipt/payment/taxpayer`,
              { token }
            );
            if (record) {
              setdataRecord(record.valuesRecord);
              setFullRecord(true);
            }
          }
        };
        fetchTaxpayer();
      }
    }
  }, [session, router, url, secretKey]);

  if (!taxpayer) {
    return <LoadingOverlay />;
  }
  if (!taxpayerSession) {
    return <LoadingOverlay />;
  }

  if (!fullRecord) {
    return <LoadingOverlay />;
  }

  return (
    <>
      {isLoading && <Carga />}

      <div className="ml-2 mt-2 sm:mt-10 sm:ml-32 md:ml-32 md:mt-10 flex justify-start text-slate-500">
        <NameTaxpayer data={taxpayerSession} />
      </div>
      <section className="isolate bg-white px-4 sm:px-20 md:px-20 py-4  sm:py-16 lg:px-8 flex flex-col items-center">
        <div
          className="flex-grow  text-xl
           sm:ml-8 md:ml-8 flex justify-start sm:text-3xl md:text-3xl text-slate-500"
        >
          <b>Histórico de pago del contribuyente</b>
        </div>
        <div className="container overflow-hidden">
          <div className="w-full md:w-full lg:w-full">
            <div
              className="bg-slate-300 bg-opacity-60 text-white  px-2 md:px-16 sm:px-16 rounded-md mt-6 sm:py-14
            py-4 md:py-14
            "
            >
              <div className="overflow-x-auto">
                <TableComponent
                  columns={columns}
                  data={dataRecord}
                  route={""}
                  onRowClick={() => {}}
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
