import React, { useState } from "react";
import { renderInput } from "@/app/components/RenderField";
import axios from "axios";
import Carga from "../Carga";

const ModalDocuments = ({ isVisible, onClose, onAddDocument }) => {
  const [filename, setFilename] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [filenameError, setFilenameError] = useState("");
  const [selectedFileError, setSelectedFileError] = useState(null);
  const [fileError, setFileError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const handleNameChange = (event) => {
    const valor = event.target.value;
    setFilename(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setFilenameError("");
    }
  };

  const handleFileChange = (event) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files?.[0]; // Asegurarse de que hay un archivo

      const validFileTypes = ["image/jpeg", "application/pdf", "image/png"];

      if (!file) {
        console.error("No file selected");
        return;
      }

      if (!validFileTypes.includes(file.type)) {
        setFileError("Debe subir una imagen jpeg, png o archivo PDF");
        setIsLoading(false);

        return;
      } else if (["image/jpeg", "image/png"].includes(file.type)) {
        if (file.size > 3000000) {
          setFileError("Las imagenes no pueden pesar mas de 3 MB");
          setIsLoading(false);
          return;
        }
      } else {
        if (file.size > 8000000) {
          setFileError("Los archivos PDF no pueden pesar mas de 8 MB");
          setIsLoading(false);
          return;
        }
      }

      setFileError("");
      setSelectedFile(file);
    }
  };
  const handleAddDocument = async () => {
    const url = process.env.NEXT_PUBLIC_URL_INSTANCE;

    try {
      setIsLoading(true); // Establece isLoading en true antes de comenzar la carga
      const formData = new FormData();
      formData.append("filename", selectedFile.name);
      formData.append("file", selectedFile);

      const response = await axios.post(
        `${url}/website/post/document`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      const res = response.data;
      if (res.status) {
        console.log(res.attachment_id);
        onAddDocument(res.attachment_id, filename, selectedFile.name);
        setSelectedFile("");
        setFilename("");
        setIsLoading(false); // Establece isLoading en false una vez que la carga ha finalizado
      } else {
        console.error(res.error);
        setIsLoading(false); // No olvides establecer isLoading en false incluso si hay un error
      }
    } catch (error) {
      console.error(error);
      setIsLoading(false); // Y aquí también
    }
    setSelectedFile("");
    setFilename("");
    onClose();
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
        <div className="modal rounded-3xl">
          <div
            id="modal_documents"
            className=" p-6 bg-opacity-60 modal_declaration border round-modal shadow-2xl dark:border-bg-gray-900 relative"
          >
            <button
              className="absolute top-0 right-0 m-4  bg-transparent text-blue-900 font-bold md:py-2 md:px-4 sm:py-2 sm:px-4 py-1 px-2 rounded hover:bg-red-500 hover:text-white *: hover:rounded-full text-xs md:text-base
                sm:text-base  "
              onClick={() => {
                setSelectedFile("");
                setFilename("");
                onClose();
              }}
            >
              X
            </button>
            <div>
              <h5 className="mb-10 text-xs sm:text-2xl md:text-2xl font-bold text-center tracking-tight dark:text-blue-900  text-blue-900">
                Registro de Documento
              </h5>
              <div className="mx-2 sm:mx-20 md:mx-20 ">
                {renderInput({
                  label: "Nombre",
                  name: "filename",
                  value: filename,
                  onChange: handleNameChange,
                  readOnly: false,
                  type: "text",
                  uppercase: false,
                  required: true,
                })}
                {filenameError && (
                  <p className="text-red-600 flex justify-center text-xs sm:text-xl md:text-xl sm:ml-4 md:ml-44">
                    {filenameError}
                  </p>
                )}
              </div>
              <div className="flex flex-col items-center p-4 mx-16 ml-20">
                <input
                  type="file"
                  onChange={handleFileChange}
                  className="block mr-32 ml-2 w-full text-xs md:text-sm sm:text-sm  dark:text-blue-900  text-blue-900
                            file:mr-20 file:py-2 file:px-2
                            file:rounded-full file:border-0
                            file:text-xs sm:file:text-sm md:file:text-sm file:font-semibold
                            file:bg-blue-50 file:text-blue-900
                            hover:file:bg-blue-100"
                />
                {selectedFile && (
                  <div className="mt-4 text-center -mx-20 sm:mx-0 md:mx-0">
                    <p className="text-xs sm:text-lg md:text-lg font-medium   dark:text-blue-900  text-blue-900">
                      Archivo seleccionado:
                    </p>
                    <p className="text-xs sm:text-sm md:text-sm text-blue-900">
                      {selectedFile.name}
                    </p>
                  </div>
                )}
              </div>
              {selectedFileError && (
                <p className="text-red-600 flex justify-center text-xs sm:text-xl md:text-xl sm:ml-20 md:ml-20">
                  {selectedFileError}
                </p>
              )}
              {fileError && (
                <p className="text-red-600 flex justify-center  text-xs sm:text-xl md:text-xl sm:ml-20 md:ml-20">
                  {fileError}
                </p>
              )}
              <div className="flex justify-between mx-2 sm:mx-24 md:mx-24 mt-10">
                <button
                  type="button"
                  className="bg-red-500 opacity-80 hover:opacity-100 text-white text-xs sm:text-xl md:text-xl font-bold py-2 px-4 rounded-3xl"
                  onClick={() => {
                    if (typeof filename !== "string" || !filename.trim()) {
                      setFilenameError("Debe llenar el campo del Nombre.");
                      return; // Evita que el usuario avance si hay errores
                    }
                    setFilenameError("");
                    if (selectedFile == null) {
                      setSelectedFileError(
                        "Debe llenar el campo del Documento."
                      );
                      return; // Evita que el usuario avance si hay errores
                    }
                    setSelectedFileError("");

                    handleAddDocument();
                  }}
                >
                  Añadir
                </button>
                <button
                  className="bg-gray-300 text-xs sm:text-xl md:text-xl hover:bg-gray-400 dark:text-blue-900 text-gray-700 font-bold py-2 px-4 rounded-3xl ml-0"
                  onClick={() => {
                    setSelectedFile("");
                    setFilename("");
                    onClose();
                  }}
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ModalDocuments;
