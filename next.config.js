/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: { ignoreDuringBuilds: true },
  // Mutualise o2switch : le nombre de coeurs detecte (os.cpus()) est celui de
  // la machine physique, pas le quota de process/threads alloue au compte
  // cPanel. Sans ca, Next lance un worker de build par coeur et plante avec
  // "pthread_create: Resource temporarily unavailable".
  experimental: {
    cpus: 1,
  },
};

module.exports = nextConfig;
