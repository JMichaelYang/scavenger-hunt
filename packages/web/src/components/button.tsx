import type { ComponentProps } from "react";
import styles from "./button.module.css";

type ButtonProps = Omit<ComponentProps<"button">, "className"> & { primary?: boolean; danger?: boolean };

export function Button({ primary = false, danger = false, type = "button", ...props }: ButtonProps) {
  const style = danger ? styles.danger : primary ? styles.primary : styles.outlined;
  return <button {...props} type={type} className={style} />;
}
