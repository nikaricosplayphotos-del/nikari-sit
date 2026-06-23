import type { Metadata } from "next";
import { NotFoundPage } from "@/components/ui/NotFoundPage";

export const metadata: Metadata = {
  title: "Página não encontrada | NIKARI",
  description: "A página solicitada não está disponível na galeria NIKARI."
};

export default function NotFound() {
  return <NotFoundPage />;
}
