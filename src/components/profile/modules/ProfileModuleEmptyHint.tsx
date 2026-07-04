import styles from "@/components/profile/profile-pages.module.css";

interface ProfileModuleEmptyHintProps {
  showInPublic?: boolean;
}

export function ProfileModuleEmptyHint({ showInPublic = false }: ProfileModuleEmptyHintProps) {
  if (showInPublic) return null;
  return (
    <p className={styles.moduleStarterHint}>
      MODULE AWAITING SIGNAL — starter template shown until you edit this module.
    </p>
  );
}
