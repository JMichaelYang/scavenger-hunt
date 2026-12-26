import type { MediaDto } from "@scavenger-hunt/sdk";
import { MediaPreview } from "../../components/media-preview";
import { useMediaUrl } from "../../state/use-media-url";
import type { GetMediaUrl } from "../../state/use-media-url";
import styles from "./thumbnail.module.css";

type ThumbnailProps = { media: MediaDto; teamId: string; getMediaUrl: GetMediaUrl };

export function Thumbnail({ media, teamId, getMediaUrl }: ThumbnailProps) {
  const { ref, url, broken, handleFileError } = useMediaUrl(getMediaUrl, teamId, media.id);

  return (
    <div ref={ref} className={styles.thumbnail}>
      <MediaPreview kind={media.kind} src={url} broken={broken} onError={handleFileError} />
    </div>
  );
}
