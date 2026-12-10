/** Check the browser capability before React Three Fiber mounts a renderer. */
export function canUseWebGL(): boolean {
  if (typeof document === "undefined") return false;

  const canvas = document.createElement("canvas");
  try {
    const attributes: WebGLContextAttributes = {
      alpha: true,
      failIfMajorPerformanceCaveat: false,
      powerPreference: "default",
    };
    return Boolean(
      canvas.getContext("webgl2", attributes) || canvas.getContext("webgl", attributes),
    );
  } catch {
    return false;
  }
}
