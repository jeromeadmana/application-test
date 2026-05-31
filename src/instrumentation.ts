export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { resetStore } = await import("./instrumentation-node");
  resetStore();
}
