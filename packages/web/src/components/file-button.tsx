import type { ReactNode } from "react";
import buttonStyles from "./button.module.css";
import styles from "./file-button.module.css";
import { CameraIcon, PictureIcon, VideoIcon } from "./icons";

type FileButtonProps = { onFiles: (files: File[]) => void };

export function TakePhotoButton({ onFiles }: FileButtonProps) {
  return (
    <FileButton accept="image/*" fromCamera onFiles={onFiles}>
      <CameraIcon />
      Take photo
    </FileButton>
  );
}

export function TakeVideoButton({ onFiles }: FileButtonProps) {
  return (
    <FileButton accept="video/*" fromCamera onFiles={onFiles}>
      <VideoIcon />
      Take video
    </FileButton>
  );
}

export function ChooseFilesButton({ onFiles }: FileButtonProps) {
  return (
    <FileButton accept="image/*,video/*" onFiles={onFiles}>
      <PictureIcon />
      Choose from your phone
    </FileButton>
  );
}

type BaseProps = FileButtonProps & { accept: string; fromCamera?: boolean; children: ReactNode };

function FileButton({ accept, fromCamera = false, onFiles, children }: BaseProps) {
  return (
    <label className={`${buttonStyles.outlined} ${styles.button}`}>
      {children}
      <input
        type="file"
        className={styles.input}
        accept={accept}
        capture={fromCamera ? "environment" : undefined}
        multiple={!fromCamera}
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          event.target.value = "";
          if (files.length > 0) onFiles(files);
        }}
      />
    </label>
  );
}
