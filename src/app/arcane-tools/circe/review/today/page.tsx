import { redirect } from "next/navigation";

export default function ReviewTodayPage() {
  redirect("/arcane-tools/circe/review?filter=today");
}
