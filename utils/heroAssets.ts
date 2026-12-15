export function hasSupportedHeroImageFormat(url: string) {
  try {
    return /\.(png|webp)$/i.test(new URL(url, "https://hero.invalid").pathname);
  } catch {
    return false;
  }
}
