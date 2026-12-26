import styles from "./tabs.module.css";

type TabsProps<Name extends string> = {
  tabs: Record<Name, string>;
  chosen: Name;
  onChoose: (tab: Name) => void;
};

export function Tabs<Name extends string>({ tabs, chosen, onChoose }: TabsProps<Name>) {
  return (
    <div role="tablist" className={styles.tabs}>
      {(Object.keys(tabs) as Name[]).map((name) => (
        <button
          key={name}
          type="button"
          role="tab"
          aria-selected={name === chosen}
          className={styles.tab}
          onClick={() => onChoose(name)}
        >
          {tabs[name]}
        </button>
      ))}
    </div>
  );
}
