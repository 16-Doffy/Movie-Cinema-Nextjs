export const slugify = (text: string): string =>
  text.toLowerCase().trim().replace(/ /g, "-").replace(/[^\w-]+/g, "");
