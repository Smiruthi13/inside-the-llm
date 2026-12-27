import type { NextConfig } from "next";

const config: NextConfig = {
  // The home folder may hold other lockfiles; pin the root to this project.
  turbopack: { root: __dirname },
};

export default config;
