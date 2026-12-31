import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  // A trailing slash gives Render stable index.html targets for rewrite rules.
  trailingSlash: true,
}; 

export default nextConfig;
