export default {
  async redirects() {
    return [
      { source: "/technology", destination: "/technology/robot-arm", permanent: false },
      { source: "/simulation", destination: "/simulation/robot-arm", permanent: false },
      { source: "/future", destination: "/future/challenges", permanent: false },
      { source: "/resources", destination: "/resources/books", permanent: false },
    ];
  },
};
