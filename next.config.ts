import type { NextConfig } from "next";

// There is no server: everything runs in the visitor's browser.
const nextConfig: NextConfig = { output: "export" };

export default nextConfig;
