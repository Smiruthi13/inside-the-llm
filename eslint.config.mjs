import next from "eslint-config-next";

const config = [
  { ignores: [".next/**"] },
  ...next,
  {
    // React Three Fiber animates by mutating refs and uniforms inside useFrame,
    // outside React's render cycle, which these compiler rules cannot see.
    files: ["src/components/three/**"],
    rules: { "react-hooks/immutability": "off", "react-hooks/purity": "off", "react-hooks/refs": "off" },
  },
];
export default config;
