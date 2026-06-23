import { redirect } from "next/navigation";
import { COSPLAY_OWNER_SLUG } from "@/lib/cosplay/constants";

export default function GerenciadorIndexPage() {
  redirect(`/cosplayer/${COSPLAY_OWNER_SLUG}/cosplay`);
}
