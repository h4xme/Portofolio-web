export default process.env.GITHUB_ACTIONS === "true"
  ? { output: "export", trailingSlash: true }
  : {};
