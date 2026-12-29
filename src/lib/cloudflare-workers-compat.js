export const env = process.env;

export function waitUntil(promise) {
  Promise.resolve(promise).catch((error) => {
    console.error("Background error reporting failed:", error);
  });
}
