import type { MediaDto } from "@scavenger-hunt/sdk";
import { PhotoTile } from "../components/photo-tile";
import type { PhotoStatus } from "../components/photo-tile";
import { useMediaUrl } from "../state/use-media-url";
import type { GetMediaUrl } from "../state/use-media-url";

type SentTileProps = {
  media: MediaDto;
  teamId: string;
  status?: PhotoStatus;
  getMediaUrl: GetMediaUrl;
};

export function SentTile({ media, teamId, status, getMediaUrl }: SentTileProps) {
  const { ref, url, broken, handleFileError } = useMediaUrl(getMediaUrl, teamId, media.id);

  return (
    <div ref={ref}>
      <PhotoTile kind={media.kind} src={url} broken={broken} status={status} onError={handleFileError} />
    </div>
  );
}
