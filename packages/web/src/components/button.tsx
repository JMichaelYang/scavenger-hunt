import type { ComponentProps } from "react";
import styles from "./button.module.css";

type ButtonProps = Omit<ComponentProps<"button">, "className"> & {
  primary?: boolean;
  danger?: boolean;
  onDark?: boolean;
  quiet?: boolean;
};

export function Button({
  primary = false,
  danger = false,
  onDark = false,
  quiet = false,
  type = "button",
  ...props
}: ButtonProps) {
  const primaryStyle = onDark ? styles.primaryOnDark : styles.primary;
  const plainStyle = quiet ? styles.quiet : onDark ? styles.outlinedOnDark : styles.outlined;
  const style = danger ? styles.danger : primary ? primaryStyle : plainStyle;
  return <button {...props} type={type} className={style} />;
}
