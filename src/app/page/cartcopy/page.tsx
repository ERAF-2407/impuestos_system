import CardsCopy from "@/app/components/Cards/CardsCopy";
import Noti from "@/app/components/Cards/Noti";
import FooterIn from "@/app/components/Footer/FooterEn";
import React from "react";

export default function page() {
  return (
    <>
      <div className="flex justify-end mr-20">
        <CardsCopy />
        <Noti />
      </div>
      <FooterIn />
    </>
  );
}
