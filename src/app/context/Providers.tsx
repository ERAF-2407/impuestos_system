// Providers.tsx o en un componente principal
"use client";
import { AppProps } from "next/app";
import { AppProgressBar as ProgressBar } from "next-nprogress-bar";
import { SessionProvider } from "next-auth/react";
import { GlobalProvider } from "./GlobalContext";
import { LoadingProvider } from "./LoadingContext";

const Providers = ({ children }: { children: React.ReactNode }) => {
  return (
    <LoadingProvider>
      <GlobalProvider>
        <SessionProvider>
          {children}
          <ProgressBar
            height="4px"
            color="#ef6b48"
            options={{ showSpinner: false }}
            shallowRouting
          />
        </SessionProvider>
      </GlobalProvider>
    </LoadingProvider>
  );
};

export default Providers;
