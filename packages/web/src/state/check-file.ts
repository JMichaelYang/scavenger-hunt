const MAX_BYTES = 100_000_000;

export function findFileProblem({ name, type, size }: File): string | undefined {
  if (!type) return `We can’t tell what kind of file “${name}” is. Choose another photo or video.`;
  if (!/^(image|video)\//.test(type)) return `“${name}” isn’t a photo or video we can take. Choose another one.`;
  if (size > MAX_BYTES) return `“${name}” is over 100 MB. Try a shorter clip.`;
  return undefined;
}
