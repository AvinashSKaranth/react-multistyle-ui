import "./input-styles.css";
import "./textarea-styles.css";
import "./inline-edit-styles.css";
import "./liquid-glass-field.css";
import { useDefaults } from "../config";
import { cn } from "../utils/cn";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";

export interface InlineEditProps {
  variant?: "single-line" | "multiline";
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onUpdate?: (value: string, previousValue: string) => void;
  "aria-label"?: string;
  rows?: number;
  disabled?: boolean;
  maxLength?: number;
  style?: string;
  theme?: string;
  className?: string;
}

interface EditSession {
  initial: string;
  draft: string;
}

export function InlineEdit({
  variant = "single-line",
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onUpdate,
  "aria-label": accessibleName = "text",
  rows = 3,
  disabled = false,
  maxLength,
  style: styleProp,
  theme: themeProp,
  className = "",
}: InlineEditProps) {
  const d = useDefaults();
  const st = styleProp ?? d.style;
  const th = themeProp ?? d.theme;

  const isControlled = valueProp !== undefined;
  const [internalValue, setInternalValue] = useState(defaultValue);
  const value = isControlled ? valueProp : internalValue;

  const multiline = variant === "multiline";
  const form = multiline ? "s-textarea" : "s-input";
  const formClasses = st === "liquid-glass" ? "" : `${form}-wrapper ${form}-${st} focused`;

  const [session, setSession] = useState<EditSession | null>(null);
  const editing = !!session && !disabled;

  const triggerRef = useRef<HTMLSpanElement | null>(null);
  const editorRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const shouldRestoreFocusRef = useRef(false);

  useEffect(() => {
    if (disabled && session) {
      setSession(null);
    }
  }, [disabled, session]);

  useEffect(() => {
    if (!editing) {
      if (shouldRestoreFocusRef.current) {
        shouldRestoreFocusRef.current = false;
        triggerRef.current?.focus({ preventScroll: true });
      }
      return;
    }
    const field = editorRef.current;
    if (!field) return;
    field.focus({ preventScroll: true });
    if (multiline) {
      field.setSelectionRange(field.value.length, field.value.length);
    } else {
      field.select();
    }
  }, [editing, multiline]);

  function begin() {
    if (disabled || session) return;
    setSession({ initial: value, draft: value });
  }

  function commit() {
    if (!session) return;
    const { initial, draft } = session;
    const previousValue = value;
    setSession(null);
    if (!disabled && draft !== initial && draft !== previousValue) {
      if (!isControlled) setInternalValue(draft);
      onValueChange?.(draft);
      onUpdate?.(draft, previousValue);
    }
  }

  function activate(event: KeyboardEvent<HTMLSpanElement>) {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    begin();
  }

  function handleKey(event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) {
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    const leave = event.key === "Enter" && (!multiline || event.ctrlKey || event.metaKey);
    if (event.key !== "Escape" && !leave) return;
    event.preventDefault();
    event.stopPropagation();
    shouldRestoreFocusRef.current = true;
    if (leave) {
      event.currentTarget.blur();
    } else {
      setSession(null);
    }
  }

  const inlineStyle = {
    "--inline-edit-rows": Math.max(1, rows),
  } as CSSProperties;

  return (
    <div
      className={cn("s-inline-edit", `s-inline-edit-${st}`, `theme-${th}`, multiline && "multiline", className)}
      style={inlineStyle}
    >
      <div className={cn("s-inline-edit-field", formClasses, editing && "editing")}>
        <p className="s-inline-edit-value" aria-hidden={editing ? "true" : undefined}>
          {editing || disabled ? (
            <span className="s-inline-edit-text">{session && !disabled ? session.draft : value}</span>
          ) : (
            <span
              ref={triggerRef}
              className={cn("s-inline-edit-text s-inline-edit-trigger", !value && "empty")}
              role="button"
              tabIndex={0}
              aria-label={value ? `Edit ${accessibleName}: ${value}` : `Edit ${accessibleName}`}
              onClick={begin}
              onKeyDown={activate}
            >
              {value}
            </span>
          )}
        </p>
        {session && !disabled ? (
          multiline ? (
            <textarea
              ref={(el) => {
                editorRef.current = el;
              }}
              className="s-inline-edit-control"
              value={session.draft}
              rows={rows}
              maxLength={maxLength}
              aria-label={accessibleName}
              onChange={(e) => setSession((prev) => (prev ? { ...prev, draft: e.target.value } : null))}
              onBlur={commit}
              onKeyDown={handleKey}
            />
          ) : (
            <input
              ref={(el) => {
                editorRef.current = el;
              }}
              type="text"
              className="s-inline-edit-control"
              value={session.draft}
              maxLength={maxLength}
              aria-label={accessibleName}
              onChange={(e) => setSession((prev) => (prev ? { ...prev, draft: e.target.value } : null))}
              onBlur={commit}
              onKeyDown={handleKey}
            />
          )
        ) : null}
      </div>
    </div>
  );
}
