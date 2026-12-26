import buttonStyles from "./button.module.css";
import styles from "./file-button.module.css";
import { CameraIcon } from "./icons";

export function FileButton({ label, onFiles }: { label: string; onFiles: (files: File[]) => void }) {
  return (
    <label className={buttonStyles.outlined}>
      <CameraIcon />
      {label}
      <input
        type="file"
        className={styles.input}
        accept="image/*,video/*"
        multiple
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          event.target.value = "";
          if (files.length > 0) onFiles(files);
        }}
      />
    </label>
  );
}
