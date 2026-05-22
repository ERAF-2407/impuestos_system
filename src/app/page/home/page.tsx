"use client";

import React from "react";
import Header from "@/app/components/Header/Header";
import OffPublications from "@/app/components/OfficialPublication/OffPublications";
import Instructives from "@/app/components/Instructive/Instructives";
import ContactUs from "../../components/ContactUs/ContactUS";
import { useDocumentTitle } from "@/app/hooks/useDocumentTitle";

function Home() {
  useDocumentTitle("Inicio")
  return (
    <>
      <Header />
      <OffPublications />
      <Instructives />
      <ContactUs />
    </>
  );
}

export default Home;
