import { redirect } from "next/navigation";

export default function ReviewWeekPage() {
  redirect("/arcane-tools/circe/review?filter=week");
}
