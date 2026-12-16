import { CITIES } from "@/lib/catalog";

type T = (key: string) => string;

/** Cities are stored by Latin name; show the localized label when we know it. */
export function cityLabel(cat: T, city: string) {
  return (CITIES as readonly string[]).includes(city) ? cat(`cities.${city}`) : city;
}
