"use client";
import React, { useState, useEffect, use } from "react";
import { Map, Marker } from "pigeon-maps";
import fetchData from "@/app/components/FetchData";
import LoadingOverlay from "../Loader";

type Townhall = {
  lat: number;
  lng: number;
  newLat: number;
  newLon: number;
};

export default function MyMap(props: {
  onLocationChange: (lat: number, lon: number) => void;
  initialLat: number;
  initialLon: number;
  active?: boolean;
  // onAddMap: (lat: number, lon: number) => void;
}) {
  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;

  const [townhallData, setTownhall] = useState<Townhall | null>(null);

  const [hue, setHue] = useState(0);
  const [latitude, setLatitude] = useState(props.initialLat);
  const [longitude, setLongitude] = useState(props.initialLon);
  // const [mapActive, setActiveMap] = useState(props.active);
  const color = `hsl(${hue % 360}deg 39% 70%)`;

  useEffect(() => {
    if (!latitude && !longitude) {
      if (!townhallData) {
        const fetchTownhall = async () => {
          const result = await fetchData(`${url}/website/get/townhall`, {});
          if (result) {
            setTownhall(result.data);
            setLatitude(result.data.lat);
            setLongitude(result.data.lng);
          }
        };
        fetchTownhall();
      }
    }
  }, [url, townhallData, latitude, longitude]);

  const handleMapClick = (event: any) => {
    setLatitude(event.latLng[0]);
    setLongitude(event.latLng[1]);
    props.onLocationChange(event.latLng[0], event.latLng[1]);
  };

  // Actualiza latitud y longitud cuando cambian las props
  useEffect(() => {
    setLatitude(props.initialLat);
    setLongitude(props.initialLon);
  }, [props.initialLat, props.initialLon]);

  if (!latitude && !longitude) {
    return <LoadingOverlay />;
  }

  return (
    <div className="mx-1">
      <div className="flex flex-col md:flex-row md:space-x-4 space-y-4 md:space-y-0">
        {/* Contenedor para Latitud */}
        <div className="flex flex-col flex-1">
          <label
            className="font-normal ml-20 text-xs sm:text-base md:text-base text-blue-900 mb-1"
            htmlFor="lat_input"
          >
            Coordenadas de Latitud:
          </label>
          <input
            name="lat_input"
            className="text-xs sm:text-2xl md:text-2xl ml-8 colorInput mb-5 bg-opacity-30 input_map bg-stone-400 placeholder:text-blue-900 pl-1 sm:pl-1 md:pl-1 pt-3 pb-3 -px-8 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium text-blue-900"
            type="number"
            disabled={true}
            value={latitude}
            onChange={(e) => setLatitude(parseFloat(e.target.value))}
          />
        </div>

        {/* Contenedor para Longitud */}
        <div className="flex flex-col flex-1  items-end justify-items-end">
          <label
            className="font-normal mr-20  text-xs sm:text-base md:text-base text-blue-900 mb-1"
            htmlFor="lon_input"
          >
            Coordenadas de Longitud:
          </label>
          <input
            name="lon_input"
            className="text-xs sm:text-2xl md:text-2xl mr-4 colorInput mb-5 bg-opacity-30 input_map bg-stone-400 placeholder:text-blue-900 pl-1 sm:pl-1 md:pl-1 pt-3 pb-3 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium text-blue-900"
            type="number"
            disabled={true}
            value={longitude}
            onChange={(e) => setLongitude(parseFloat(e.target.value))}
          />
        </div>
      </div>
      <div
        id="card_map"
        className="flex justify-center items-center mb-5 rounded-3xl px-4 py-2 mt-2"
      >
        <svg
          className="w-6 h-6 text-blue-900 mr-2"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
          />
        </svg>
        <span className="  text-blue-900 font-medium text-xs sm:text-base md:text-base ">
          Haga click donde está la ubicación de la Licencia.
        </span>
      </div>
      <Map
        height={300}
        defaultCenter={[latitude, longitude]}
        defaultZoom={14}
        onClick={
          props.active
            ? handleMapClick
            : townhallData
            ? handleMapClick
            : undefined
        }
      >
        <Marker
          width={50}
          anchor={[latitude, longitude]}
          color={color}
          onClick={() => setHue(hue + 20)}
        />
      </Map>
    </div>
  );
}
