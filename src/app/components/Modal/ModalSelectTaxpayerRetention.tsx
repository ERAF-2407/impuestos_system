import { showToast } from "nextjs-toast-notify";
import { useState, useEffect } from "react";
import { renderSelect } from "../RenderField";

interface Taxpayer {
  id: number; // ✅ ahora usa id único
  rif: string;
  name: string;
}

interface SelectTaxpayerModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  taxpayers: Taxpayer[];
  onSelect: (selected: Taxpayer) => void;
}

export default function SelectTaxpayerModal({
  open,
  setOpen,
  taxpayers,
  onSelect,
}: SelectTaxpayerModalProps) {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [passwordError, setPasswordError] = useState("");
  useEffect(() => {
    if (open) {
      setSelectedId(null);
    }
  }, [open]);

  if (!open) return null;

  const handleConfirm = () => {
    const selectedTaxpayer = taxpayers.find((t) => t.id === selectedId);
    if (selectedTaxpayer) {
      onSelect(selectedTaxpayer);
      setOpen(false);
    } else {
      setPasswordError("Por favor, seleccione un contribuyente válido.");
    }
  };

  return (
    <>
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
            className="max-w-lg p-8 bg-opacity-60 border round-modal shadow-2xl dark:border-bg-gray-700 relative"
          >
            <h2 className="mb-4 text-xl sm:text-2xl md:text-2xl font-bold text-center text-blue-900 tracking-tight">
              Contribuyentes Encontrados
            </h2>
            <div className="mb-4">
              <label className="block mb-1 font-semibold text-blue-900">
                Seleccione un contribuyente:
              </label>
              <select
                className="w-full border p-2 rounded-lg bg-white text-blue-900"
                value={selectedId ?? ""}
                onChange={(e) => setSelectedId(parseInt(e.target.value))}
              >
                <option value="">Seleccione</option>
                {taxpayers.map((taxpayer) => (
                  <option key={taxpayer.id} value={taxpayer.id}>
                    {taxpayer.name} - {taxpayer.rif}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end mx-2 sm:mx-24 md:mx-2 space-x-2  mt-10">
              <button
                className="bg-gray-300 text-xs sm:text-xl md:text-xl hover:bg-gray-400 text-blue-900 font-bold py-2 px-4 rounded-xl"
                onClick={() => {
                  setPasswordError("");
                  setOpen(false);
                }}
                type="button"
              >
                Cerrar
              </button>
              <button
                className="bg-red-500 opacity-80 hover:opacity-100 text-white text-xs sm:text-xl md:text-xl font-bold py-2 px-4 rounded-xl"
                onClick={handleConfirm}
                type="button"
              >
                Seleccionar
              </button>
            </div>
            {passwordError && (
              <p className="text-red-600 text-center mt-2">{passwordError}</p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
