import type { ComponentProps } from "react";
import styles from "./button.module.css";

type ButtonProps = Omit<ComponentProps<"button">, "className"> & {
  primary?: boolean;
  danger?: boolean;
  onDark?: boolean;
};

export function Button({ primary = false, danger = false, onDark = false, type = "button", ...props }: ButtonProps) {
  const primaryStyle = onDark ? styles.primaryOnDark : styles.primary;
  const style = danger ? styles.danger : primary ? primaryStyle : styles.outlined;
  return <button {...props} type={type} className={style} />;
}
