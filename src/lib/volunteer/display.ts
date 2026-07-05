export function volunteerDisplayName(user: {
  name: string | null;
  email: string;
  character?: { callsign: string | null } | null;
  forumProfile?: { displayName: string | null } | null;
}): string {
  return (
    user.forumProfile?.displayName ??
    user.character?.callsign ??
    user.name ??
    user.email.split("@")[0] ??
    "operative"
  );
}
