import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Carga from '@/app/components/Carga';
import fetchData from '@/app/components/FetchData';

const ModalPatente = ({ isVisible, onClose }) => {
    // Colocamos los hooks fuera de cualquier condicional
    const { id } = useParams();
    const [objectSignatureError, setObjectSignatureError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // No afectamos el orden de los hooks, incluso si el modal no es visible
    useEffect(() => {
        const fetchPatentData = async () => {
            if (!id) return; // Aquí movemos la verificación de 'id' dentro de la función

            setIsLoading(true);
            try {
                const response = await fetchData(`/api/patentes/${id}`);
                console.log('Datos de patente recibidos:', response.data);
            } catch (error) {
                console.error('Error al cargar datos de patente:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchPatentData();
    }, [id]);

    // Retorna null si el modal no es visible
    if (!isVisible) return null;

    return (
      <>
        {isLoading && <Carga />}
        <div className="dialog-container ">
          <div className="modal rounded-4xl ">
            <div
              id="modal_declaration"
              className="max-w-lg  px-10 py-4 bg-opacity-60 border rounded-xl shadow-2xl text-center dark:border-bg-gray-700 relative"
            >
              <button
                className="absolute top-0 right-0 m-2 bg-transparent text-blue-900 font-bold py-1 px-3 round-modals focus:outline-none hover:bg-red-700 hover:text-white-fff"
                onClick={onClose}
              >
                X
              </button>
              <h5 className="mt-2 mb-2 text-2xl font-bold text-center tracking-tight dark:text-blue-900 text-blue-900">
                Cancelar Patente
              </h5>
              <div className="">
                <label className="dark:text-blue-900  text-blue-900 font-montserrat text-center text-2xl ">
                  Exposición de motivos
                </label>
                <textarea
                  className="flex p-2.5 text-2xl mb-8 mx-auto colorInput bg-opacity-30 bg-stone-400 mt-4 placeholder:text-gray-400 w-full   rounded-sm focus:outline-4 focus:outline-blue-900 font-medium text-blue-900"
                  maxLength={1000}
                  style={{
                    height: "20rem",
                    width: "26rem",
                    resize: "none",
                  }}
                  placeholder="Redacte aquí su exposición de motivos"
                ></textarea>
                {objectSignatureError && (
                  <p className="text-red-600  flex justify-center mb-2">
                    {objectSignatureError}
                  </p>
                )}

                <button
                  className="bg-red-500 text-xl hover:text-white-fff text-white font-bold py-2 px-4 rounded-3xl ml-0"
                  type="button"
                  onClick={() => {
                    if (!objectSignatureError) {
                      setObjectSignatureError(
                        "Debe Redacte una exposición de motivos."
                      );
                      return; // Evita que el usuario avance si hay errores
                    }
                    setObjectSignatureError("");
                  }}
                >
                  Enviar
                </button>
              </div>
            </div>
          </div>
        </div>
      </>
    );
}
export default ModalPatente;