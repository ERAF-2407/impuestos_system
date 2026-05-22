import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import jwt from "jsonwebtoken";
import fetchData from "../FetchData";
import Carga from "../Carga";

interface CreateTaxpayerModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  rifToCreate: string;
  onCreate: (name: string, rif: string, id: number) => void;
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
export default function CreateTaxpayerModal({
  open,
  setOpen,
  rifToCreate,
  onCreate,
}: CreateTaxpayerModalProps) {
  const [newTaxpayerName, setNewTaxpayerName] = useState("");
  const [rifValue, setRifValue] = useState(rifToCreate.toUpperCase());
  const [rifError, setRifError] = useState("");
  const [newTaxpayerNameError, setNewTaxpayerNameError] = useState("");
  const [identidad, setIdentidad] = useState("");
  const { data: session, status } = useSession() as {
    data: UserSession;
    status: string;
  };
  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
  const [isLoading, setIsLoading] = useState(false);
  useEffect(() => {
    setRifValue(rifToCreate.toUpperCase());
  }, [rifToCreate]);

  const validateRif = (rif: string) =>
    /^[VEJGC][0-9]{9}$/.test(rif.toUpperCase());

  const handleRifChange = (value: string) => {
    const rif = value.toUpperCase();
    setRifValue(rif);

    if (!rif) {
      setRifError("");
      return;
    }

    if (!validateRif(rif)) {
      setRifError(
        "Debe comenzar con V, E,G,C o J seguido de exactamente 9 números"
      );
    } else {
      setRifError("");
    }
  };

  const getOrigen = (rif: string) => {
    const letra = rif.charAt(0).toUpperCase();
    if (letra === "V") return "Venezolano";
    if (letra === "E") return "Extranjero";
    if (letra === "J") return "Jurídico";
    if (letra === "G") return "Gubernamental";
    if (letra === "C") return "Comunal";
    return "";
  };

  const hasIdentidad = (rif: string) => {
    if (!/^[VEJ]\d{9}$/.test(rif)) return false; // Valida el formato primero

    const letra = rif.charAt(0).toUpperCase();
    const numerosSinUltimoDigito = rif.slice(1, -1);

    return (
      (letra === "V" || letra === "E") && numerosSinUltimoDigito.length === 8
    );
  };
  const isDisabled = !newTaxpayerName || !rifValue || rifError;

  const handleCreateTaxpayer = async () => {
    setIsLoading(true);
    const rif = rifValue.trim().toUpperCase();
    const origin = getOrigen(rif);
    const identity =
      (rif.startsWith("V") || rif.startsWith("E")) && rif.length === 10
        ? rif.slice(1, -1)
        : "";
    // console.log("🟡 Enviando al backend:", {
    //   rif,
    //   name: newTaxpayerName,
    //   origin: "retention",
    //   identity: rif.substring(1),
    //   user_id: session.user.user_id,
    //   taxpayer_id: session.user.taxpayer_id,
    //   taxpayer_session: session.user.taxpayer_session,
    // });

    const data = {
      data: {
        taxpayer_id: session.user.taxpayer_id,
        taxpayer_session: session.user.taxpayer_session,
        rif,
        name: newTaxpayerName.trim(),
        origin,
        identity,
      },
    };

    const token = jwt.sign(data, `${secretKey}`);

    // console.log("📤 Enviando token al backend:", token);
    // console.log("🌐 Endpoint:", `${url}/website/retentions/create_taxpayer`);

    const result = await fetchData(
      `${url}/website/retentions/create_taxpayer`,
      { token }
    );

    // console.log("📥 Respuesta del backend:", result);

    if (result?.status === "success") {
      // console.log("📥 Respuesta del backend:", result.taxpayer.id);

      onCreate(newTaxpayerName, rif, result.taxpayer.id);
      setOpen(false);
      setNewTaxpayerName("");
      setRifValue("");
      setRifError("");
      setNewTaxpayerNameError("");
    } else {
      alert(result?.message || "Error al crear contribuyente");
      // console.error("❌ Backend error:", result);
    }
    setIsLoading(false);
  };

  if (!open) return null;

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
        <div className="modal">
          <div
            id="modal_declaration"
            className=" mx-2 md:w-[700px] max-w-4xl p-8 bg-opacity-60 border round-modal shadow-2xl dark:border-bg-gray-700 relative"
          >
            <h2 className="text-sm text-center md:text-start sm:text-start sm:text-xl md:text-xl font-bold mb-4 text-blue-900">
              Crear Contribuyente
            </h2>

            <div className="mb-2">
              <label className="block mb-1 font-semibold text-blue-900">
                Nombre
              </label>
              <input
                type="text"
                className="w-full border p-2 rounded"
                value={newTaxpayerName}
                onChange={(e) => {
                  setNewTaxpayerName(e.target.value);
                }}
                onBlur={() => {
                  if (!newTaxpayerName.trim()) {
                    setNewTaxpayerNameError("El nombre no puede estar vacío");
                  } else {
                    setNewTaxpayerNameError(""); // limpia si es válido
                  }
                }}
              />
            </div>

            <div className="mb-2">
              <label className="block mb-1 font-semibold text-blue-900">
                RIF
              </label>
              <input
                type="text"
                className={`w-full border p-2 rounded ${
                  rifError ? "border-red-500" : "border-gray-300"
                }`}
                value={rifValue}
                onChange={(e) => {
                  handleRifChange(e.target.value);
                }}
              />
              {rifError && (
                <p className="text-red-700 text-sm mt-1">{rifError}</p>
              )}
              {!rifError && (
                <p className="text-gray-400 text-sm">Ejemplo: V123456789</p>
              )}
            </div>

            {rifValue && (
              <div className="mb-2">
                <label className="block mb-1 font-semibold text-blue-900">
                  Origen
                </label>
                <input
                  type="text"
                  className="w-full border p-2 rounded bg-gray-100"
                  value={getOrigen(rifValue)}
                  disabled
                />
              </div>
            )}

            {rifValue && hasIdentidad(rifValue) && (
              <div className="mb-2">
                <label className="block mb-1 font-semibold text-blue-900">
                  Identidad
                </label>
                <input
                  type="text"
                  className="w-full border p-2 rounded bg-gray-100"
                  value={rifValue.slice(1, -1)} // <- Extrae solo los números intermedios
                  disabled
                />
              </div>
            )}

            <p className="text-red-700 text-xs md:text-base mb-4">
              El contribuyente no existe así que tiene la opción de crearlo.
            </p>

            <div className="flex justify-end space-x-2">
              <button
                className="px-4 py-2 bg-gray-300 text-blue-900 font-bold rounded-3xl text-xs sm:text-base md:text-base"
                onClick={() => {
                  setOpen(false);
                  setRifValue("");
                  setRifError("");
                  setNewTaxpayerName("");
                }}
              >
                Cerrar
              </button>
              <button
                className={`px-4 py-2 font-bold rounded-3xl text-xs sm:text-base md:text-base  ${
                  isDisabled
                    ? "bg-blue-300 text-white cursor-not-allowed"
                    : "bg-blue-600 text-white hover:bg-blue-700"
                }`}
                onClick={() => {
                  if (isDisabled) {
                    if (!newTaxpayerName)
                      setNewTaxpayerNameError("El nombre es obligatorio");
                    if (!rifValue) setRifError("El RIF es obligatorio");
                    return;
                  }

                  handleCreateTaxpayer(); // ✅ Solo se llama esto
                }}
                type="button"
              >
                Guardar
              </button>
            </div>
            {newTaxpayerNameError && (
              <p className="text-red-600 text-center mt-2 text-xs sm:text-base md:text-base">
                {newTaxpayerNameError}
              </p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
