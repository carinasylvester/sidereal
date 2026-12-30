import { useId, useRef, useState, useEffect } from "react";
import { Check, ChevronDown } from "lucide-react";
type Props = {
  label: string;
  options: string[];
  value: number;
  change: (i: number) => void;
};
export function Choice({ label, options, value, change }: Props) {
  const uid = useId(),
    trigger = useRef<HTMLButtonElement>(null);
  const [active, set] = useState(-1),
    [above, flip] = useState(false);
  const shown = active >= 0;
  const buffer = useRef({ text: "", time: 0 });
  function show() {
    const rect = trigger.current!.getBoundingClientRect();
    const box = trigger.current!.closest("dialog")!.getBoundingClientRect();
    const available = box.bottom - rect.bottom;
    flip(
      available < Math.min(240, options.length * 46 + 25) &&
        rect.top - box.top > available,
    );
    set(value);
  }
  function commit(i: number) {
    change(i);
    set(-1);
  }
  useEffect(() => {
    if (shown)
      document
        .getElementById(uid + active)
        ?.scrollIntoView({ block: "nearest" });
  }, [active]);
  return (
    <div className="choice">
      <span id={uid + "label"}>{label}</span>
      <button
        type="button"
        ref={trigger}
        role="combobox"
        aria-expanded={shown}
        aria-controls={uid}
        aria-labelledby={uid + "label"}
        aria-activedescendant={shown ? uid + active : undefined}
        onBlur={() => set(-1)}
        onClick={() => (shown ? set(-1) : show())}
        onKeyDown={(e) => {
          const key = e.key;
          if (key === "Tab") {
            set(-1);
            return;
          }
          if (key === "Escape" && shown) {
            e.preventDefault();
            e.stopPropagation();
            set(-1);
            return;
          }
          if (
            ["Enter", " ", "ArrowDown", "ArrowUp", "Home", "End"].includes(key)
          ) {
            e.preventDefault();
            if (!shown) show();
            else if (key === "Enter" || key === " ") commit(active);
            else if (key === "Home") set(0);
            else if (key === "End") set(options.length - 1);
            else
              set(
                Math.max(
                  0,
                  Math.min(
                    options.length - 1,
                    active + (key === "ArrowDown" ? 1 : -1),
                  ),
                ),
              );
          } else if (key.length === 1 && !e.metaKey && !e.ctrlKey) {
            const now = performance.now();
            const text =
              (now - buffer.current.time < 650 ? buffer.current.text : "") +
              key.toLowerCase();
            buffer.current = { text, time: now };
            const i = options.findIndex((o) =>
              o.toLowerCase().startsWith(text),
            );
            if (i !== -1) {
              if (!shown) show();
              set(i);
            }
          }
        }}
      >
        <span>{options[value]}</span>
        <ChevronDown size={16} />
      </button>
      <div
        id={uid}
        className={"choices" + (above ? " above" : "")}
        hidden={!shown}
        role="listbox"
        aria-label={label}
        onMouseDown={(e) => e.preventDefault()}
      >
        {options.map((v, i) => (
          <div
            role="option"
            key={v}
            id={uid + i}
            aria-selected={value === i}
            className={active === i ? "highlight" : ""}
            onClick={() => commit(i)}
          >
            {v}
            {value === i && <Check size={15} />}
          </div>
        ))}
      </div>
    </div>
  );
}
