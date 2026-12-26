import type { ReactNode } from "react";

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="26"
      height="26"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="square"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function CameraIcon() {
  return (
    <Icon>
      <path d="M3 7h4l2-3h6l2 3h4v13H3Z" />
      <circle cx="12" cy="13" r="3.6" />
    </Icon>
  );
}

export function VideoIcon() {
  return (
    <Icon>
      <path d="M2 6h13v12H2Z" />
      <path d="M15 11l7-4v10l-7-4" />
    </Icon>
  );
}

export function PictureIcon() {
  return (
    <Icon>
      <path d="M3 4h18v16H3Z" />
      <path d="M4 17l5-6l4 4l3-3l4 4" />
    </Icon>
  );
}

export function PencilIcon() {
  return (
    <Icon>
      <path d="M4 20l1-5L16 4l4 4L9 19Z" />
      <path d="M13 7l4 4" />
    </Icon>
  );
}

export function CheckIcon() {
  return (
    <Icon>
      <path d="M4 13l5 5L20 6" />
    </Icon>
  );
}

export function NextIcon() {
  return (
    <Icon>
      <path d="M9 4l8 8l-8 8" />
    </Icon>
  );
}

export function BackIcon() {
  return (
    <Icon>
      <path d="M15 4l-8 8l8 8" />
    </Icon>
  );
}
