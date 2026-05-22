"use client";

import Link from "next/link";

const Register = () => {
  return (
    <>
      <a href="/page/auth/signup">
        <div>
          <button className="text-white bg-red-500 hover:bg-red-500 focus:outline-none focus:ring-2 focus:ring-white-fff font-montserrat rounded-full text-xs sm:text-sm md:text-sm px-2 py-1.5 text-center me-1 mb-1 dark:bg-red-500 dark:hover:bg-red-500 dark:focus:ring-white-fff">
            REGISTRARSE
          </button>
        </div>
      </a>
    </>
  );
};

export default Register;
