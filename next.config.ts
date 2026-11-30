import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: { globalNotFound: true },
  async redirects() {
    return [
      { source: "/presupuesto", destination: "/calculadora", permanent: true },
      { source: "/articulos/estocolmo-vs-gotemburgo", destination: "/articulos/gotemburgo-vs-estocolmo", permanent: true },
      { source: "/en/articulos/estocolmo-vs-gotemburgo", destination: "/en/articulos/gotemburgo-vs-estocolmo", permanent: true },
    ];
  },
};

export default nextConfig;
