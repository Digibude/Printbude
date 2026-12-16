import { LegalPlaceholder, TextPage } from "@/components/TextPage";
export const metadata = { title: "Widerrufsbelehrung" };
export default function P() {
  return <TextPage title="Widerrufsbelehrung"><LegalPlaceholder what="Widerrufsbelehrung inkl. Ausnahme § 312g Abs. 2 Nr. 1 BGB" /></TextPage>;
}
