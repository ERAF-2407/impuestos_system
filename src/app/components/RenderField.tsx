import React, { useState } from "react";
interface Option {
  id: string | number;
  name: string;
}
interface OptionActivity {
  id: string | number;
  name: string;
  code: string | number;
}

interface RenderSelectProps {
  label: string;
  name: string;
  value: string | number | readonly string[] | undefined;
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  options: Option[];
  disabled?: boolean;
  required?: boolean;
  readOnly?: boolean;
  pattern?: string;
  error?: string; // Nueva prop para manejar el error
}
interface RenderSelectPropsActivity {
  label: string;
  name: string;
  value: string | number | readonly string[] | undefined;
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  options: OptionActivity[];
  disabled?: boolean;
  required?: boolean;
  error?: string; // Nueva prop para manejar el error
}

interface RenderInputProps {
  label: string;
  name: string;
  value: string | number;
  pattern?: string | undefined;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  readOnly?: boolean;
  type?: string;
  uppercase?: boolean;
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
  max?: number | undefined;
  error?: string | null; // Nueva prop para manejar el error
}

export function renderInput({
  label,
  name,
  value,
  onChange,
  onBlur,
  onKeyDown,
  readOnly,
  type,
  uppercase,
  required,
  placeholder,
  pattern,
  disabled,
  max,
  error, // Recibe la prop de error
}: RenderInputProps) {
  return (
    <div className="flex items-center mb-5">
      <div className="w-1/3 text-left pr-5">
        <label
          className={`text-sm md:text-xl sm:text-xl font-montserrat ${
            error ? "text-red-700 dark:text-red-500 " : "text-blue-900"
          }`}
        >
          {label}
        </label>
      </div>
      <div className="w-2/3">
        <input
          disabled={disabled}
          className={`w-full text-xs sm:text-xl mx-1 md:text-2xl colorInput placeholder:text-gray-400 pl-2 sm:pl-2 md:pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium  
          ${uppercase ? "uppercase" : ""} ${
            disabled
              ? "bg-stone-300 bg-opacity-30 text-blue-900 text-opacity-45"
              : error
              ? "bg-red-50 border border-red-500 text-red-900 placeholder-red-700 text-xs"
              : "bg-stone-400 bg-opacity-40 text-blue-900 text-xs"
          }`}
          type={type}
          name={name}
          value={value}
          onChange={readOnly ? undefined : onChange}
          onBlur={onBlur}
          onKeyDown={onKeyDown} // Añadido aquí
          readOnly={readOnly}
          required={required}
          placeholder={placeholder}
          pattern={pattern} // Agrega el patrón para verificar que no esté vacío
          maxLength={max ? max : 260}
        />
        {error && (
          <p className="mt-2  text-red-600 dark:text-red-500 justify-center ml-4 text-xs md:text-xl sm:text-xl">
            <span className="font-medium justify-center ml-auto text-xs sm:text-base md:text-base"></span>{" "}
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

export function renderSelect({
  label,
  name,
  value,
  onChange,
  options,
  disabled,
  required,
  error,
}: // readOnly,
RenderSelectProps) {
  return (
    <div className="flex items-center mb-5">
      <div className="w-1/3 text-left pr-5">
        <label
          className={`text-sm sm:text-xl md:text-xl  font-montserrat ${
            error ? "text-red-700 dark:text-red-500" : "text-blue-900"
          }`}
        >
          {label}
        </label>
      </div>
      <div className="w-2/3">
        <select
          className={`w-full text-xs sm:text-xl  md:text-2xl mx-1 colorInput bg-opacity-30  ${
            disabled
              ? "bg-stone-300 bg-opacity-30 text-blue-900 text-opacity-45 sm:"
              : error
              ? "bg-red-50 border border-red-500 text-blue-900 placeholder-red-700 "
              : "bg-stone-400 bg-opacity-40 text-blue-900 "
          } placeholder:text-gray-400   pl-2 sm:pl-2 md:pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium text-blue-900`}
          name={name}
          value={value}
          onChange={onChange}
          // onBlur={readOnly}
          // () => {
          //   const errorParagraph = document.getElementById(
          //     `${name}-error-paragraph`
          //   );
          //   if (
          //     errorParagraph !== null &&
          //     required &&
          //     typeof value === "string" &&
          //     value.trim() === ""
          //   ) {
          //     errorParagraph.textContent = "Este campo es obligatorio";
          //   } else if (errorParagraph !== null) {
          //     errorParagraph.textContent = ""; // Limpiar el mensaje de error si no es necesario
          //   }
          // }
          required={required}
          disabled={disabled}
        >
          <option value="" disabled>
            Seleccione
          </option>
          {options.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ))}
        </select>
        {error && (
          <p className="mt-2 text-xs sm:text-base md:text-base text-red-600 dark:text-red-500 justify-center sm:ml-20 md:ml-20">
            <span className="font-medium justify-center mx-auto text-xs sm:text-base md:text-base "></span>{" "}
            {error}
          </p>
        )}
        {/* <p
          id={`${name}-error-paragraph`}
          className="text-red-700 text-sm mt-2 flex justify-start"
        ></p> */}
      </div>
    </div>
  );
}

export function renderSelectActivity({
  label,
  name,
  value,
  onChange,
  options,
  disabled,
  required,
}: RenderSelectPropsActivity) {
  return (
    <div className="flex items-center mb-5">
      <div className="w-1/3 text-left pr-5">
        <label className="text-blue-900 sm:text-xl md:text-xl text-xs font-montserrat">
          {label}
        </label>
      </div>
      <div className="w-2/3">
        <select
          className="w-full md:text-2xl sm:text-xl text-xs colorInput bg-opacity-30 bg-stone-400 placeholder:text-blue-900 sm:pl-5 md:pl-10 pl-1 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium text-blue-900"
          name={name}
          value={value}
          onChange={onChange}
          disabled={disabled}
          required={required}
        >
          <option value="" disabled>
            Seleccione
          </option>
          {options.map((option) => (
            <option
              key={option.id}
              value={option.id}
              data-code={option.code}
              data-name={option.name}
            >
              {option.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

interface RenderInputPhoneProps {
  label: string;
  name: string;
  value: string | number;
  pattern?: string | undefined;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
  readOnly?: boolean;
  type?: string;
  uppercase?: boolean;
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
  max?: number | undefined;
  error?: string | null; // Nueva prop para manejar el error
  providerCodes?: string[]; // Nueva prop para los códigos de proveedores
  providerValue?: string;
  onProviderCodeChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void; // Nueva prop para manejar el cambio de código de proveedor
}

export function renderInputPhone({
  label,
  name,
  value,
  onChange,
  onBlur,
  readOnly,
  type,
  uppercase,
  required,
  placeholder,
  pattern,
  disabled,
  max,
  error, // Recibe la prop de error
  providerCodes = [], // Lista de códigos de proveedores
  providerValue, // Lista de códigos de proveedores
  onProviderCodeChange, // Función para manejar el cambio de código de proveedor
}: RenderInputPhoneProps) {
  return (
    <div className="flex items-center mb-5">
      <div className="w-1/3 text-left pr-5">
        <label
          className={`text-xl font-montserrat ${
            error ? "text-red-700 dark:text-red-500" : "text-blue-900"
          }`}
        >
          {label}
        </label>
      </div>
      <div className="w-2/3">
        <div className="flex">
          {providerCodes.length > 0 && (
            <select
              className={`text-2xl colorInput pl-2 pt-1 pb-1 px-2 rounded-l-3xl focus:outline-none focus:border-indigo-500 font-medium ${
                disabled
                  ? "bg-stone-300 bg-opacity-30 text-blue-900 text-opacity-45"
                  : error
                  ? "bg-red-50 border border-red-500 text-red-900 placeholder-red-700"
                  : "bg-stone-400 bg-opacity-40 text-blue-900"
              }`}
              value={providerValue}
              disabled={disabled}
              onChange={readOnly ? undefined : onProviderCodeChange}
            >
              {providerCodes.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
          )}
          <input
            disabled={disabled}
            className={`w-full text-2xl colorInput placeholder:text-gray-400 pl-2 pt-1 pb-1 px-4 py-2 rounded-r-3xl focus:outline-none focus:border-indigo-500 font-medium  
            ${uppercase ? "uppercase" : ""} ${
              disabled
                ? "bg-stone-300 bg-opacity-30 text-blue-900 text-opacity-45"
                : error
                ? "bg-red-50 border border-red-500 text-red-900 placeholder-red-700"
                : "bg-stone-400 bg-opacity-40 text-blue-900"
            }`}
            type={type}
            name={name}
            value={value}
            onChange={readOnly ? undefined : onChange}
            onBlur={onBlur}
            readOnly={readOnly}
            required={required}
            placeholder={placeholder}
            pattern={pattern} // Agrega el patrón para verificar que no esté vacío
            maxLength={max ? max : 260}
          />
        </div>
        {error && (
          <p className="mt-2 text-xs sm:text-sm md:text-sm text-red-600 dark:text-red-500 justify-center sm:ml-20 md:ml-20 ">
            <span className="font-medium justify-center ml-auto"></span> {error}
          </p>
        )}
      </div>
    </div>
  );
}
