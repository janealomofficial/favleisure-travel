export async function triggerRevalidate(): Promise<void> {
  try {
    await fetch("/api/revalidate", { method: "POST" });
  } catch {
    // non-fatal
  }
}
