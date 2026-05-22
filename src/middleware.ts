export { default } from "next-auth/middleware";

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(req: NextRequest) {
  const session = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  const requestedPage = req.nextUrl.pathname;

  if (
    !session &&
    !["/page/auth/login", "/page/auth/signup"].includes(requestedPage)
  ) {
    const url = req.nextUrl.clone();
    url.pathname = `/page/auth/login`;
    url.search = `p=${requestedPage}`;
    return NextResponse.redirect(url);
  }
  if (
    session &&
    ["/page/auth/login", "/page/auth/signup"].includes(requestedPage)
  ) {
    const url = req.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Session
    "/page/auth/login",
    "/page/auth/signup",
    // Gestion de Cuentas
    "/page/profile",
    "/page/profile/create",
    "/page/profile/record",
    "/page/accountManagement/personalSignature",
    "/page/accountManagement/personalSignature/create",
    "/page/accountManagement/personalSignature/record",
    "/page/accountManagement/legalAccount",
    "/page/accountManagement/legalAccount/create",
    "/page/accountManagement/legalAccount/record",
    // Tasas
    "/page/rates/requestRate",
    "/page/rates/requestRate/create",
    "/page/rates/requestRate/record",
    // Declaraciones
    "/page/declarations/notDeclarations",
    "/page/declarations/notDeclarations/create",
    "/page/declarations/declared",
    "/page/declarations/declared/record",
    // Pagos
    "/page/payment/paymentReceipts",
    "/page/payment/pendingPayment/record",
    "/page/payment/paymentReceipts",
    "/page/payment/paymentReceipts/record",
    "/page/payment/taxpayerPayments",
    "/page/payment/paymentData",
    "/page/payment/paymentHistory",
    "/page/payment/taxCredit",
    // Patentes
    "/page/patent/patentVehicle",
    "/page/patent/patentVehicle/create",
    "/page/patent/patentVehicle/record",
    "/page/patent/registerEconomicActivityLicense",
    "/page/patent/registerEconomicActivityLicense/create",
    "/page/patent/registerEconomicActivityLicense/record",
    "/page/patent/requestEconomicActivityLicense",
    "/page/patent/requestEconomicActivityLicense/create",
    "/page/patent/requestEconomicActivityLicense/record",
    "/page/patent/registerForeignLicense",
    "/page/patent/registerForeignLicense/create",
    "/page/patent/registerForeignLicense/record",
    "/page/patent/requestForeignLicense",
    "/page/patent/requestForeignLicense/create",
    "/page/patent/requestForeignLicense/record",
    // Solvencia
    "/page/solvency",
    "/page/solvency/create",
    "/page/solvency/record",
    // Publicidad y Propaganda
    "/page/publicityBlurb",
    "/page/publicityBlurb/create",
    "/page/publicityBlurb/record",
    // Permisos Temporales
    "/page/temporaryPermits",
    "/page/temporaryPermits/create",
    "/page/temporaryPermits/record",
    // Patente de Propiedad
    "/page/patent/patentProperty",
    "/page/patent/patentProperty/create",
    "/page/patent/patentProperty/record",
    // Retenciones
    "/page/retentions",
    "/page/retentions/paymentRetention",
    "/page/retentions/record",
  ],
};
