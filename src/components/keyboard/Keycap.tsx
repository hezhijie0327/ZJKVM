import { cn } from "@hezhijie0327/zjdesign/styles";
import { MAC_LABELS_COMPACT, MODIFIER_LEGENDS, macModifierOrder, type VKey } from "@/components/keyboard/keyLayouts";
import { isModifier } from "@/lib/device/keymap";

/** The keyboard state + handlers every keycap shares (owned by
 *  VirtualKeyboard, passed down unchanged). */
export interface KeycapBoard {
  isMac: boolean;
  isMobile: boolean;
  pressed: Set<string>;
  capsOn: boolean;
  /** Shift latched or caps on — flips the printed case. */
  upperActive: boolean;
  onPress: (key: VKey) => void;
  onRelease: (key: VKey) => void;
}

interface KeycapProps {
  k: VKey;
  board: KeycapBoard;
  extraClass?: string;
  fullHeight?: boolean;
  skipWidth?: boolean;
  grow?: boolean;
}

/** One keycap. Four visual variants: MX dual-OS modifier legend, stacked
 *  shift pair, icon, plain (with the shifted glyph at the top-left corner). */
export function Keycap({ k: rawKey, board, extraClass, fullHeight, skipWidth, grow }: KeycapProps) {
  const { isMac, isMobile, pressed, capsOn, upperActive, onPress, onRelease } = board;
  const key = macModifierOrder(rawKey, isMac);
  // Legends key off the pre-swap code (the physical position) so each
  // keycap prints the MX Keys pair; the effective code drives the press.
  const legend = MODIFIER_LEGENDS[rawKey.code];
  let primary = key.label || key.code;
  let secondary: string | undefined;
  if (legend && !isMobile) {
    // Both flavors printed; the local machine's gets the bright legend.
    primary = isMac ? legend.mac : legend.win;
    secondary = isMac ? legend.win : legend.mac;
  } else if (legend && isMobile) {
    // Same dual-OS idea, mobile-stacked: the local flavor's glyph on top,
    // the other OS's short name dimmed under it.
    primary = isMac ? MAC_LABELS_COMPACT[rawKey.code]! : legend.win;
    secondary = isMac ? legend.win.split(" ")[0]! : legend.mac.split(" ")[0]!;
  }
  return (
    <button
      key={key.code}
      type="button"
      aria-label={secondary ? `${primary} (${secondary})` : primary}
      data-pressed={pressed.has(key.code) || (key.code === "CapsLock" && capsOn) || undefined}
      className={cn(
        "kvm-key select-none touch-none relative",
        (secondary || (!isMobile && key.shift)) && "kvm-key--stack",
        extraClass,
      )}
      style={{
        // inline (not a utility) on purpose: .kvm-key's unlayered min-width
        // would beat min-w-0 and force narrow mobile rows to overflow
        ...(skipWidth ? { minWidth: 0 } : key.width ? { minWidth: `${key.width * 2}rem` } : undefined),
        // grow rows: keys share a fixed-width row proportionally to their
        // width units, so every row's edges land flush regardless of how
        // many keys/gaps it has (rows differ by up to 3 gaps otherwise)
        ...(grow ? { flex: `${key.width ?? 1} 1 0%`, minWidth: 0 } : undefined),
        // kvm-key pins a fixed height; spanning keys must fill their grid area
        ...(fullHeight ? { height: "auto", minHeight: "100%" } : undefined),
      }}
      onPointerDown={(event) => {
        event.preventDefault();
        onPress(key);
      }}
      onPointerUp={() => onRelease(key)}
      onPointerLeave={() => {
        if (pressed.has(key.code) && !isModifier(key.code)) onRelease(key);
      }}
      onContextMenu={(event) => event.preventDefault()}
    >
      {!isMobile && legend ? (
        // MX dual legend: equal-sized flavors with a hairline between —
        // the local machine's flavor sits on top.
        <>
          <span>{primary}</span>
          <span aria-hidden="true" className="h-px w-2/3 bg-line" />
          <span className="text-ink-3">{secondary}</span>
        </>
      ) : !isMobile && key.shift ? (
        // MX stacked shift pair: both glyphs, equal size; a latched Shift
        // swaps which one reads bright — dim gray moves, no color change.
        <>
          <span className={cn(!upperActive && "text-ink-3")}>{key.shift}</span>
          <span className={cn(upperActive && "text-ink-3")}>{primary}</span>
        </>
      ) : key.icon ? (
        <key.icon aria-hidden="true" className="size-4" />
      ) : (
        <span>{upperActive && /^[a-z]$/.test(primary) ? primary.toUpperCase() : primary}</span>
      )}
      {secondary && isMobile && (
        <span aria-hidden="true" className="text-[9px] leading-none text-ink-3">
          {secondary}
        </span>
      )}
    </button>
  );
}
