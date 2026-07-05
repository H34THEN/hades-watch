import { redirect } from "next/navigation";

export default function ReviewAllPage() {
  redirect("/arcane-tools/circe/review?filter=all");
}
