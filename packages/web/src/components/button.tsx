import type { ComponentProps } from "react";
import styles from "./button.module.css";

type ButtonProps = Omit<ComponentProps<"button">, "className"> & { primary?: boolean };

export function Button({ primary = false, type = "button", ...props }: ButtonProps) {
  return <button {...props} type={type} className={primary ? styles.primary : styles.outlined} />;
}
