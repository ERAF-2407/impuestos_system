/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "impuestosroscio.guiriri.com.ve",
        port: "",
        pathname: "/**",
      },
    ],
  },
  
};

export default nextConfig;

// images: {
//   domains: ["impuestosroscio.guiriri.com.ve"], // Agrega aquí el dominio de tu imagen
// },
