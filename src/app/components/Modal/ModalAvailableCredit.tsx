"use client";

import React, { useState } from "react";
import ModalCreditAlcadia from "./ModalCreditAlcadia";
import Carga from "../Carga";
import jwt from "jsonwebtoken";
import axios from "axios";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { set } from "mongoose";

interface ModalRegisterEconomicActivityProps {
  isVisible: boolean;
  onClose: () => void;
  availableCredit: string | number; // Crédito disponible actual
  acontInvoice: number | string; // ID de la factura
  amountUntaxed: number | string; // Monto sin impuestos de la factura
  amountResidual: number | string; // Monto adeudado de la factura
}

const ModalRegisterEconomicActivity: React.FC<
  ModalRegisterEconomicActivityProps
> = ({
  isVisible,
  onClose,
  availableCredit,
  acontInvoice,
  amountUntaxed,
  amountResidual,
}) => {
  const router = useRouter();

  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const formatNumber = (value: string) => {
    const numericValue = parseFloat(value.replace(/\./g, "").replace(",", "."));
    if (isNaN(numericValue)) return "";
    return new Intl.NumberFormat("es-VE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(numericValue);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAmount(e.target.value);
    if (error) setError("");
  };

  const handleBlur = () => {
    if (!amount) return;
    const formatted = formatNumber(amount);
    if (formatted) setAmount(formatted);
  };

  const parseCurrency = (value: string | number): number => {
    if (typeof value === "number") return value;
    const normalized = value.replace(/\./g, "").replace(",", ".");
    const num = parseFloat(normalized);
    return isNaN(num) ? NaN : num;
  };

  const handleSubmit = async () => {
    setIsLoading(true);

    // 🔹 Validación mejorada
    const cleanAmount = amount.replace(/\./g, "").replace(",", ".");
    const parsedAmount = parseFloat(cleanAmount);

    // Asegurar que el crédito esté en el formato correcto
    let creditValue;
    if (typeof availableCredit === "string") {
      const cleanCredit = availableCredit.replace(/\./g, "").replace(",", ".");
      creditValue = parseFloat(cleanCredit);
    } else {
      creditValue = availableCredit;
    }

    // Depuración
    console.log({
      amount,
      cleanAmount,
      parsedAmount,
      availableCredit,
      creditValue,
      isGreater: parsedAmount > creditValue,
    });

    // Validaciones
    if (isNaN(parsedAmount) || isNaN(creditValue)) {
      setError("Error en los valores numéricos");
      setIsLoading(false);
      return;
    }

    if (parsedAmount <= 0) {
      setError("El monto debe ser mayor a cero");
      setIsLoading(false);
      return;
    }

    if (parsedAmount > creditValue) {
      setError("Crédito insuficiente");
      setIsLoading(false);
      return;
    }

    // Si pasa todas las validaciones, continuar

    // // 🔹 Validación ligera adicional (opcional, por seguridad)
    // const parsedAmount = parseFloat(
    //   amount.replace(/\./g, "").replace(",", ".")
    // );
    // const credit =
    //   typeof availableCredit === "string"
    //     ? parseFloat(availableCredit)
    //     : availableCredit;

    // // if (parsedAmount > credit) {
    // //   setError("Crédito insuficiente.");
    // //   setIsLoading(false);
    // //   return;
    // // }
    try {
      const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
      const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;

      const data = {
        invoice_id: acontInvoice,
        amount_to_use_bs: amount,
      };
      const token = jwt.sign(data, `${secretKey}`);

      const response = await axios.post(
        `${url}/website/account/invoice/payment/available/credit`,
        { token },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const res = JSON.parse(response.data.result);

      if (res.status) {
        // ✅ Éxito: cerrar modales y redirigir
        setShowModal(false);
        onClose(); // Cierra el modal principal
        router.push("/page/payment/pendingPayment/record");
        window.location.reload();
      } else {
        setError(res.error || "Error al procesar el pago.");
      }
    } catch (error) {
      console.error("Error en la solicitud:", error);
      setError("No se pudo completar la operación. Intenta más tarde.");
    } finally {
      setIsLoading(false);
    }
  };
  if (!isVisible) return null;

  return (
    <>
      <div className="dialog-container fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        {isLoading && <Carga />}
        <div className="modal rounded-3xl">
          <div
            id="modal_declaration"
            className="max-w-lg p-6 bg-white border round-modal shadow-2xl dark:border-gray-700 relative"
          >
            <div className="flex justify-between items-center mb-4 border-b pb-2 border-gray-300">
              <h5 className="text-2xl font-bold text-slate-500 text-start dark:text-slate-500">
                Crédito disponible
              </h5>
              <button
                className="bg-gray-300 hover:bg-gray-400 text-gray-700 font-bold py-2 px-4 rounded-3xl"
                onClick={() => {
                  onClose();
                  setError("");
                }}
              >
                Cerrar
              </button>
            </div>

            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <label className="text-base font-medium text-slate-500">
                  Crédito disponible:
                </label>
                <span className="text-base text-gray-600">
                  {availableCredit.toLocaleString("es-VE", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{" "}
                  Bs
                </span>
              </div>

              <div className="flex justify-between items-center">
                <label className="text-base font-medium text-slate-500">
                  Cantidad a usar:
                </label>
                <input
                  type="text"
                  value={amount}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="0,00"
                  className="w-60 px-2 py-2 ml-20 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
                  required
                />
              </div>
            </div>
            <div className="border-b pb-2 border-gray-300 mt-6"></div>

            {error && (
              <p className="text-red-500 text-sm mt-4 text-center">{error}</p>
            )}

            <div className="flex justify-center mt-6">
              <button
                type="button"
                onClick={() => {
                  // 🔹 Validaciones antes de abrir el modal
                  const credit = parseCurrency(availableCredit);
                  const parsedAmount = parseCurrency(amount);
                  const invoiceMaxAmount = parseCurrency(amountUntaxed);
                  const amountresidualfloat = parseCurrency(amountResidual); //Nuevo valor para monto adeudado

                  if (isNaN(credit)) {
                    setError(
                      "Error al leer el crédito disponible. Recarga la página."
                    );
                    return;
                  }

                  if (isNaN(parsedAmount)) {
                    setError("Por favor, ingresa un número válido.");
                    return;
                  }

                  if (parsedAmount <= 0) {
                    setError("El monto debe ser mayor que 0.");
                    return;
                  }

                  if (parsedAmount > credit) {
                    setError("El monto excede el crédito disponible.");
                    return;
                  }

                  if (isNaN(invoiceMaxAmount)) {
                    setError("Error al leer el monto de la factura.");
                    return;
                  }

                  // if (parsedAmount > invoiceMaxAmount) {
                  //   setError(
                  //     "El monto no puede ser mayor al valor de la factura."
                  //   );
                  //   return;
                  // }
                  if (parsedAmount > amountresidualfloat) {
                    setError(
                      "La cantidad a usar no puede ser mayor a la cantidad adeudada."
                    );
                    return;
                  }

                  // ✅ Si todo está bien, abre el modal de confirmación
                  setError("");
                  setShowModal(true);
                }}
                className="bg-blue-400 opacity-80 hover:opacity-100 text-white text-xl font-bold py-2 px-8 rounded-3xl transition"
              >
                Enviar
              </button>
            </div>
          </div>
        </div>
      </div>
      <ModalCreditAlcadia
        isVisible={showModal}
        onClose={() => setShowModal(false)}
        onDeclare={handleSubmit}
        isLoading={isLoading}
      />
    </>
  );
};

export default ModalRegisterEconomicActivity;
