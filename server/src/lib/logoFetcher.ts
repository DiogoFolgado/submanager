export async function fetchLogoUrl(websiteUrl: string): Promise<string | null> {
  try {
    const domain = new URL(websiteUrl).hostname
    return `https://logo.clearbit.com/${domain}`
  } catch {
    return null
  }
}
