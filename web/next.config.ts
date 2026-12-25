import type { NextConfig } from 'next';

const config: NextConfig = {
  // Copies only the files needed to run, which keeps the Docker image small.
  output: 'standalone',
};

export default config;
