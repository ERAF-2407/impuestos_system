import React, { useState } from "react";
import Carga from "../Carga";
import { useRouter } from "next/navigation";
import jwt from "jsonwebtoken";
import fetchData from "@/app/components/FetchData";
import Image from "next/image";
import ModalTransferMethods from "@/app/components/Modal/PaymentsModals/modalTransfer";
import ModalMethodsBdvIPG from "@/app/components/Modal/PaymentsModals/modalBotonPagoIPG";
import ModalMethodsBancoActivo from "@/app/components/Modal/PaymentsModals/modalBancoActivo";
import ModalMethodsBancoBancaribe from "@/app/components/Modal/PaymentsModals/modalBancoBancaribe";
import ModalMethodsBancoBancamiga from "@/app/components/Modal/PaymentsModals/modalBancoBancamiga";

interface ModalPaymentsMethodsProps {
  isVisible: boolean;
  onClose: () => void;
  data: any;
}
interface RecordDataReceipt {
  [key: string]: any;
}

const ModalPaymentsMethods: React.FC<ModalPaymentsMethodsProps> = ({
  isVisible,
  onClose,
  data,
}) => {
  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;

  // Hooks deben estar fuera de condiciones
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(false);

  const [showModalMethodsTransfer, setShowModalMethodsTransfer] =
    useState(false);
  const [showModalMethodsBdvIPG, setShowModalMethodsBdvIPG] = useState(false);
  const [showModalMethodsBancoActivo, setShowModalMethodsBancoActivo] =
    useState(false);
  const [showModalMethodsBancoBancaribe, sethowModalMethodsBancoBancaribe] =
    useState(false);
  const [showModalMethodsBancoBancamiga, sethowModalMethodsBancoBancamiga] =
    useState(false);
  const [recordDataReceipt, setRecordDataReceipt] = useState<
    RecordDataReceipt[]
  >([]);

  function getModalMethodsTransfer() {
    setShowModalMethodsTransfer(true);
  }

  function getModalMethodsBdvIPG() {
    setShowModalMethodsBdvIPG(true);
  }
  function getModalMethodsBancoActivo() {
    setShowModalMethodsBancoActivo(true);
  }
  function getModalMethodsBancoBancaribe() {
    sethowModalMethodsBancoBancaribe(true);
  }

  function getModalMethodsBancoBancamiga() {
    sethowModalMethodsBancoBancamiga(true);
  }

  const getMethodsPaymentSelected = async (index: number) => {
    const dataRow = data.recordDataPaymentMethods[index];
    
    if (dataRow.provider == "transfer") {
      //   router.push("/page/declarations/notDeclarations");
      setRecordDataReceipt(dataRow);
      getModalMethodsTransfer();
    }

    if (dataRow.provider == "bdv_ipg") {
      //   router.push("/page/declarations/notDeclarations");
      setRecordDataReceipt(dataRow);
      getModalMethodsBdvIPG();
    }

    if (dataRow.provider == "BAC2P") {
      //   router.push("/page/declarations/notDeclarations");
      setRecordDataReceipt(dataRow);
      getModalMethodsBancoActivo();
    }

    if (dataRow.provider == "BAC") {
      //   router.push("/page/declarations/notDeclarations");
      setRecordDataReceipt(dataRow);
      getModalMethodsBancoBancaribe();
    }

    if (dataRow.provider == "BAMI") {
      //   router.push("/page/declarations/notDeclarations");
      setRecordDataReceipt(dataRow);
      getModalMethodsBancoBancamiga();
    }

    // setIsLoading(true);

    // const token = jwt.sign(data, `${secretKey}`);
    // const result = await fetchData(
    //   `${url}/website/declarations/economic/activities/write`,
    //   { token }
    // );
    // if (result) {
    //   router.push("/page/declarations/notDeclarations");
    //   setIsLoading(false);
    // }
  };

  if (!isVisible) return null;

  return (
    <>
      {isLoading && <Carga />}
      <div
        className="
  flex justify-center items-center
  h-screen fixed top-0 left-0 w-full
  bg-gray-100 bg-opacity-30 backdrop-blur-sm
  z-[1000]
  px-4 py-8
"
      >
        <div
          className="
    w-full max-w-lg sm:max-w-md md:max-w-7xl /* Tamaños responsivos */
   
    p-2 sm:p-6
  "
        >
          <div className="modal rounded-xl">
            <div
              id="modal_methods"
              className="p-6 bg-opacity-60 modal_declaration   border round-modal shadow-2xl dark:border-bg-gray-900 relative"
            >
              <button
                className="absolute top-0 right-0 m-4  bg-transparent text-blue-900 font-bold md:py-2 md:px-4 sm:py-2 sm:px-4 py-1 px-2 rounded hover:bg-red-500 hover:text-white *: hover:rounded-full text-xs md:text-base
                sm:text-base  "
                onClick={() => onClose()}
              >
                X
              </button>

              <div className="container min-h-[200px] min-w-[300px] ">
                <h4 className="mb-1 md:text-2xl sm:text-2xl font-bold text-center tracking-tight dark:text-slate-500 text-blue-900 text-sm">
                  Metodos de Pago
                  <div className="border-t border-gray-300 mt-2 pt-2 mx-10"></div>
                </h4>

                <div className="mb-3 p-2 font-semibold font-montserrat text-center text-gray-700 dark:text-blue-900">
                  <div className="flex flex-wrap mx-auto justify-center ">
                    {data.recordDataPaymentMethods.map(
                      (dataItem: any, index: number) => (
                        <button
                          key={index}
                          type="button"
                          className="bg-gray-500 md:min-h-[100px] md:min-w-[80px] sm:min-h-[1px] sm:min-w-[0px] min-h-[10px] min-w-[1px] opacity-80 hover:opacity-100 text-white md:text-xl text-xs font-bold py-2 px-2  rounded-3xl mr-4 mb-3 flex flex-col items-center justify-center"
                          onClick={() => getMethodsPaymentSelected(index)}
                          style={{
                            flexBasis: "calc(33.33% - 1rem)",
                            maxWidth: "calc(33.33% - 1rem)",
                          }}
                        >
                          <div className="flex flex-col items-center  justify-center py-2">
                            {dataItem.img && (
                              <Image
                                src={`data:image/png;base64,${dataItem.img}`}
                                className="mb-2 rounded-full w-16 h-16  sm:w-20 sm:h-20  md:w-32 md:h-32 "
                                width={30}
                                height={30}
                                alt="Payment Image"
                              />
                            )}
                            <div className="text-center w-50 text-xs  sm:text-base md:text-xl ">
                              {dataItem.name}
                            </div>
                          </div>
                        </button>
                      )
                    )}
                  </div>
                </div>

                <div className="border-t border-gray-300 mt-2 pt-2 mx-10"></div>
                <ModalTransferMethods
                  isVisible={showModalMethodsTransfer}
                  onClose={() => setShowModalMethodsTransfer(false)}
                  data={{ recordDataReceipt: recordDataReceipt }}
                />
                <ModalMethodsBdvIPG
                  isVisible={showModalMethodsBdvIPG}
                  onClose={() => setShowModalMethodsBdvIPG(false)}
                  data={{ recordDataReceipt: recordDataReceipt }}
                />
                <ModalMethodsBancoActivo
                  isVisible={showModalMethodsBancoActivo}
                  onClose={() => setShowModalMethodsBancoActivo(false)}
                  data={{ recordDataReceipt: recordDataReceipt }}
                />
                <ModalMethodsBancoBancaribe
                  isVisible={showModalMethodsBancoBancaribe}
                  onClose={() => sethowModalMethodsBancoBancaribe(false)}
                  data={{ recordDataReceipt: recordDataReceipt }}
                />
                <ModalMethodsBancoBancamiga
                  isVisible={showModalMethodsBancoBancamiga}
                  onClose={() => sethowModalMethodsBancoBancamiga(false)}
                  data={{ recordDataReceipt: recordDataReceipt }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ModalPaymentsMethods;
