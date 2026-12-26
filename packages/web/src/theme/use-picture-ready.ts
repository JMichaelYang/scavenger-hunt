import { useEffect, useState } from "react";

export function usePictureReady(src: string | undefined): boolean {
  const [readySrc, setReadySrc] = useState<string>();

  useEffect(() => {
    if (src === undefined) return;
    let current = true;
    const picture = new Image();
    picture.src = src;
    picture
      .decode()
      .catch((error: unknown) => console.warn("The picture didn’t load", error))
      .then(() => {
        if (current) setReadySrc(src);
      });
    return () => {
      current = false;
    };
  }, [src]);

  return src !== undefined && src === readySrc;
}
