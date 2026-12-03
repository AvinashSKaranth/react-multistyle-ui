import "./filterbar-styles.css";
import { useDefaults } from "../config";
import { cn } from "../utils/cn";
import { getOperatorsForType, isUnaryOperator, filterItems } from "../utils/filter.js";
import { normalizeDiscovery } from "../utils/dbmr.js";
import { useEffect, useMemo, useRef, useState } from "react";
import type { HTMLAttributes, MouseEvent, ReactNode } from "react";

export interface FilterFieldOption {
  value: string | number;
  label?: string;
}

export interface FilterField {
  key: string;
  label?: string;
  type?: "text" | "select" | "tags" | "number" | "date" | "boolean";
  options?: Array<string | number | FilterFieldOption>;
  mode?: "fixed" | "searchable";
  searchable?: boolean;
  minSearchChars?: number;
  onsearch?: (fieldKey: string, query: string, field: FilterField) => Promise<Array<string | FilterFieldOption>> | Array<string | FilterFieldOption>;
  sortable?: boolean;
  primary?: boolean;
  width?: string;
}

export interface FilterRule {
  id?: string;
  field: string;
  operator: string;
  value: unknown;
}

export interface SavedFilterView {
  id: string;
  label: string;
  filters?: FilterRule[];
  conjunction?: "and" | "or";
  search?: string;
  custom?: boolean;
}

export interface FilterChangePayload {
  filters: FilterRule[];
  conjunction: "and" | "or";
  search: string;
  activeView: string | null;
}

export interface FilterBarProps extends Omit<HTMLAttributes<HTMLDivElement>, "style"> {
  style?: string;
  theme?: string;
  fields?: FilterField[];
  discovery?: unknown;
  filters?: FilterRule[];
  defaultFilters?: FilterRule[];
  onFiltersChange?: (filters: FilterRule[]) => void;
  conjunction?: "and" | "or";
  defaultConjunction?: "and" | "or";
  onConjunctionChange?: (conjunction: "and" | "or") => void;
  search?: string;
  defaultSearch?: string;
  onSearchChange?: (search: string) => void;
  searchPlaceholder?: string;
  showSearch?: boolean;
  views?: SavedFilterView[];
  defaultViews?: SavedFilterView[];
  onViewsChange?: (views: SavedFilterView[]) => void;
  activeView?: string | null;
  defaultActiveView?: string | null;
  onActiveViewChange?: (viewId: string | null) => void;
  enableSavedViews?: boolean;
  allowAddView?: boolean;
  data?: Record<string, unknown>[] | null;
  onFilteredDataChange?: (filtered: Record<string, unknown>[]) => void;
  debounceMs?: number;
  onSearch?: (search: string) => void;
  onFilter?: (payload: FilterChangePayload) => void;
  onFilterSearch?: (fieldKey: string, query: string, field: FilterField) => Promise<Array<string | FilterFieldOption>> | Array<string | FilterFieldOption>;
  onSaveView?: (view: SavedFilterView) => void;
  onDeleteView?: (viewId: string) => void;
  actions?: ReactNode;
}

function uid() {
  return "f_" + Math.random().toString(36).slice(2, 9);
}

export function FilterBar({
  style: styleProp,
  theme: themeProp,
  fields = [],
  discovery = null,
  filters: filtersProp,
  defaultFilters = [],
  onFiltersChange,
  conjunction: conjunctionProp,
  defaultConjunction = "and",
  onConjunctionChange,
  search: searchProp,
  defaultSearch = "",
  onSearchChange,
  searchPlaceholder = "Search by name...",
  showSearch = true,
  views: viewsProp,
  defaultViews = [],
  onViewsChange,
  activeView: activeViewProp,
  defaultActiveView = null,
  onActiveViewChange,
  enableSavedViews = true,
  allowAddView = true,
  data = null,
  onFilteredDataChange,
  debounceMs = 300,
  onSearch,
  onFilter,
  onFilterSearch,
  onSaveView,
  onDeleteView,
  actions,
  className = "",
  ...rest
}: FilterBarProps) {
  const d = useDefaults();
  const st = styleProp ?? d.style;
  const th = themeProp ?? d.theme;

  const [internalFilters, setInternalFilters] = useState<FilterRule[]>(defaultFilters);
  const filters = filtersProp !== undefined ? filtersProp : internalFilters;
  const setFilters = (next: FilterRule[]) => {
    if (filtersProp === undefined) setInternalFilters(next);
    onFiltersChange?.(next);
  };

  const [internalConjunction, setInternalConjunction] = useState<"and" | "or">(defaultConjunction);
  const conjunction = conjunctionProp !== undefined ? conjunctionProp : internalConjunction;
  const setConjunction = (next: "and" | "or") => {
    if (conjunctionProp === undefined) setInternalConjunction(next);
    onConjunctionChange?.(next);
  };

  const [internalSearch, setInternalSearch] = useState(defaultSearch);
  const search = searchProp !== undefined ? searchProp : internalSearch;
  const setSearch = (next: string) => {
    if (searchProp === undefined) setInternalSearch(next);
    onSearchChange?.(next);
  };

  const [internalViews, setInternalViews] = useState<SavedFilterView[]>(defaultViews);
  const views = viewsProp !== undefined ? viewsProp : internalViews;
  const setViews = (next: SavedFilterView[]) => {
    if (viewsProp === undefined) setInternalViews(next);
    onViewsChange?.(next);
  };

  const [internalActiveView, setInternalActiveView] = useState<string | null>(defaultActiveView);
  const activeView = activeViewProp !== undefined ? activeViewProp : internalActiveView;
  const setActiveView = (next: string | null) => {
    if (activeViewProp === undefined) setInternalActiveView(next);
    onActiveViewChange?.(next);
  };

  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const [editingFilterId, setEditingFilterId] = useState<string | null>(null);
  const [saveViewOpen, setSaveViewOpen] = useState(false);
  const [newViewName, setNewViewName] = useState("");
  const [searchDraft, setSearchDraft] = useState(search);

  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const addMenuRef = useRef<HTMLDivElement | null>(null);
  const addBtnRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const saveViewRef = useRef<HTMLDivElement | null>(null);
  const saveViewBtnRef = useRef<HTMLButtonElement | null>(null);

  const [remoteOptionsByRule, setRemoteOptionsByRule] = useState<Record<string, Array<string | FilterFieldOption>>>({});
  const [remoteLoadingByRule, setRemoteLoadingByRule] = useState<Record<string, boolean>>({});
  const remoteSearchTimersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const remoteSearchTokensRef = useRef<Record<string, number>>({});

  useEffect(() => {
    if (search !== searchDraft && !searchDebounceRef.current) {
      setSearchDraft(search);
    }
  }, [search, searchDraft]);

  const effectiveFields = useMemo<FilterField[]>(() => {
    const discovered = normalizeDiscovery(discovery as any) as FilterField[];
    if (!fields || fields.length === 0) return discovered;
    if (discovered.length === 0) return fields;

    const discMap = new Map(discovered.map((item) => [item.key, item]));
    const merged = fields.map((f) => {
      const match = discMap.get(f.key);
      return match ? { ...match, ...f, options: f.options ?? match.options, mode: f.mode ?? match.mode } : f;
    });
    const existingKeys = new Set(fields.map((f) => f.key));
    for (const item of discovered) {
      if (!existingKeys.has(item.key)) merged.push(item);
    }
    return merged;
  }, [fields, discovery]);

  const fieldMap = useMemo(() => new Map(effectiveFields.map((f) => [f.key, f])), [effectiveFields]);

  const lastNotifiedRef = useRef<string>("");
  const mountedRef = useRef(false);

  function notifyChange(next: Partial<FilterChangePayload> = {}) {
    const payload: FilterChangePayload = {
      filters: next.filters ?? filters,
      conjunction: next.conjunction ?? conjunction,
      search: next.search ?? search,
      activeView: next.activeView !== undefined ? next.activeView : activeView,
    };
    const sig = JSON.stringify(payload);
    if (sig === lastNotifiedRef.current) return;
    lastNotifiedRef.current = sig;
    onFilter?.(payload);
  }

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      lastNotifiedRef.current = JSON.stringify({ filters, conjunction, search, activeView });
      return;
    }
    notifyChange();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, conjunction, activeView, filters]);

  useEffect(() => {
    if (data !== null && Array.isArray(data)) {
      const next = filterItems(data, {
        filters,
        conjunction,
        search,
        fields: effectiveFields,
      }) as Record<string, unknown>[];
      onFilteredDataChange?.(next);
    }
  }, [data, filters, conjunction, search, effectiveFields, onFilteredDataChange]);

  useEffect(() => {
    if (!addMenuOpen && !editingFilterId && !saveViewOpen) return;

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (
        addMenuOpen &&
        addMenuRef.current &&
        !addMenuRef.current.contains(target) &&
        addBtnRef.current &&
        !addBtnRef.current.contains(target)
      ) {
        setAddMenuOpen(false);
      }

      if (editingFilterId && popoverRef.current && !popoverRef.current.contains(target)) {
        if (!target.closest(".s-filter-chip")) {
          setEditingFilterId(null);
        }
      }

      if (
        saveViewOpen &&
        saveViewRef.current &&
        !saveViewRef.current.contains(target) &&
        saveViewBtnRef.current &&
        !saveViewBtnRef.current.contains(target)
      ) {
        setSaveViewOpen(false);
      }
    };

    const handleKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        setAddMenuOpen(false);
        setEditingFilterId(null);
        setSaveViewOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [addMenuOpen, editingFilterId, saveViewOpen]);

  function isFieldSearchable(field?: FilterField) {
    return Boolean(
      field && (field.mode === "searchable" || field.searchable === true || typeof field.onsearch === "function")
    );
  }

  function handleRemoteOptionSearch(key: string, field: FilterField, rawQuery: string) {
    const loader = field.onsearch || onFilterSearch;
    if (!loader || !isFieldSearchable(field)) return;

    const minChars = field.minSearchChars ?? 3;
    const query = String(rawQuery ?? "").trim();
    const token = (remoteSearchTokensRef.current[key] || 0) + 1;
    remoteSearchTokensRef.current[key] = token;

    if (remoteSearchTimersRef.current[key]) {
      clearTimeout(remoteSearchTimersRef.current[key]);
    }

    if (query.length < minChars) {
      setRemoteOptionsByRule((prev) => ({ ...prev, [key]: [] }));
      setRemoteLoadingByRule((prev) => ({ ...prev, [key]: false }));
      return;
    }

    setRemoteLoadingByRule((prev) => ({ ...prev, [key]: true }));
    remoteSearchTimersRef.current[key] = setTimeout(async () => {
      try {
        const results = await loader(field.key, query, field);
        if (remoteSearchTokensRef.current[key] !== token) return;
        setRemoteOptionsByRule((prev) => ({
          ...prev,
          [key]: Array.isArray(results) ? results : [],
        }));
      } catch {
        if (remoteSearchTokensRef.current[key] !== token) return;
        setRemoteOptionsByRule((prev) => ({ ...prev, [key]: [] }));
      } finally {
        if (remoteSearchTokensRef.current[key] === token) {
          setRemoteLoadingByRule((prev) => ({ ...prev, [key]: false }));
        }
      }
    }, Math.min(debounceMs, 250));
  }

  function handleSearchInput(val: string) {
    setSearchDraft(val);
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    searchDebounceRef.current = setTimeout(() => {
      searchDebounceRef.current = null;
      setSearch(val);
      onSearch?.(val);
      notifyChange({ search: val });
    }, debounceMs);
  }

  function handleClearSearch() {
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    searchDebounceRef.current = null;
    setSearchDraft("");
    setSearch("");
    onSearch?.("");
    notifyChange({ search: "" });
  }

  function addFilterForField(fieldKey: string) {
    const field = fieldMap.get(fieldKey);
    if (!field) return;
    const type = field.type || "text";
    const ops = getOperatorsForType(type);
    const defaultOp = ops[0]?.key || "contains";
    let defaultVal: unknown = "";

    if (type === "select" && field.options && field.options.length > 0) {
      const first = field.options[0];
      defaultVal = typeof first === "object" ? first.value : first;
    } else if (type === "number") {
      defaultVal = 0;
    } else if (type === "boolean") {
      defaultVal = true;
    }

    const newFilter: FilterRule = {
      id: uid(),
      field: fieldKey,
      operator: defaultOp,
      value: defaultVal,
    };
    const next = [...filters, newFilter];
    setFilters(next);
    setAddMenuOpen(false);
    setEditingFilterId(newFilter.id!);
    notifyChange({ filters: next });
  }

  function updateRule(idx: number, patch: Partial<FilterRule>) {
    const next = filters.map((r, i) => (i === idx ? { ...r, ...patch } : r));
    setFilters(next);
  }

  function removeFilter(filterKey: string, e?: MouseEvent) {
    e?.stopPropagation();
    const next = filters.filter((f, i) => (f.id ?? `idx-${i}`) !== filterKey);
    setFilters(next);
    if (editingFilterId === filterKey) {
      setEditingFilterId(null);
    }
    notifyChange({ filters: next });
  }

  function clearAll() {
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    searchDebounceRef.current = null;
    setSearchDraft("");
    setFilters([]);
    setSearch("");
    setActiveView(null);
    setEditingFilterId(null);
    onSearch?.("");
    notifyChange({ filters: [], search: "", activeView: null });
  }

  function selectView(view: SavedFilterView) {
    const nextFilters = (view.filters || []).map((f) => ({ ...f, id: f.id || uid() }));
    const nextConjunction = view.conjunction || "and";
    const nextSearch = view.search !== undefined ? view.search : search;
    setActiveView(view.id);
    setFilters(nextFilters);
    setConjunction(nextConjunction);
    if (view.search !== undefined) {
      setSearch(view.search);
      setSearchDraft(view.search);
    }
    setEditingFilterId(null);
    notifyChange({
      filters: nextFilters,
      conjunction: nextConjunction,
      search: nextSearch,
      activeView: view.id,
    });
  }

  function handleSaveView() {
    if (!newViewName.trim()) return;
    const newView: SavedFilterView = {
      id: "view_" + Math.random().toString(36).slice(2, 9),
      label: newViewName.trim(),
      filters: filters.map((f) => ({ ...f })),
      conjunction,
      search,
      custom: true,
    };
    const nextViews = [...views, newView];
    setViews(nextViews);
    setActiveView(newView.id);
    setNewViewName("");
    setSaveViewOpen(false);
    onSaveView?.(newView);
    notifyChange({ activeView: newView.id });
  }

  function handleDeleteView(viewId: string, e: MouseEvent) {
    e.stopPropagation();
    const nextViews = views.filter((v) => v.id !== viewId);
    setViews(nextViews);
    const nextActive = activeView === viewId ? null : activeView;
    if (activeView === viewId) {
      setActiveView(null);
    }
    onDeleteView?.(viewId);
    notifyChange({ activeView: nextActive });
  }

  function getFieldLabel(key: string) {
    const f = fieldMap.get(key);
    return f ? f.label || f.key : key;
  }

  function getOperatorLabel(fieldKey: string, opKey: string) {
    const f = fieldMap.get(fieldKey);
    const type = f?.type || "text";
    const ops = getOperatorsForType(type) as Array<{ key: string; label: string }>;
    const op = ops.find((o) => o.key === opKey);
    return op ? op.label : opKey;
  }

  function getFilterDisplayValue(rule: FilterRule) {
    const f = fieldMap.get(rule.field);
    const type = f?.type || "text";
    if (isUnaryOperator(rule.operator, type)) return "";
    if (rule.value === null || rule.value === undefined || rule.value === "") return "(empty)";
    if (Array.isArray(rule.value)) {
      if (rule.value.length === 0) return "(empty)";
      return rule.value.join(", ");
    }
    if (type === "select" && f?.options) {
      const match = f.options.find((o) => (typeof o === "object" ? o.value === rule.value : o === rule.value));
      if (match && typeof match === "object") return match.label || String(match.value);
    }
    return String(rule.value);
  }

  return (
    <div className={cn("s-filter-bar", `s-filter-bar-${st}`, `theme-${th}`, className)} {...rest}>
      {enableSavedViews && views && views.length > 0 ? (
        <div className="s-filter-views">
          {views.map((view) => (
            <div
              key={view.id}
              className={cn("s-filter-view-tab", activeView === view.id && "active")}
              role="button"
              tabIndex={0}
              onClick={() => selectView(view)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") selectView(view);
              }}
            >
              <span>{view.label}</span>
              {view.custom ? (
                <button
                  type="button"
                  className="s-filter-view-delete"
                  onClick={(e) => handleDeleteView(view.id, e)}
                  title="Delete view"
                  aria-label="Delete view"
                >
                  &times;
                </button>
              ) : null}
            </div>
          ))}

          {allowAddView && (filters.length > 0 || search) ? (
            <div style={{ position: "relative", display: "inline-block" }}>
              <button
                type="button"
                ref={saveViewBtnRef}
                className="s-filter-save-view-btn"
                onClick={() => setSaveViewOpen((v) => !v)}
              >
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                  <polyline points="17 21 17 13 7 13 7 21" />
                  <polyline points="7 3 7 8 15 8" />
                </svg>
                Save as view
              </button>

              {saveViewOpen ? (
                <div ref={saveViewRef} className="s-filter-save-view-popover">
                  <span className="s-filter-editor-label">View name</span>
                  <input
                    type="text"
                    className="s-filter-editor-input"
                    placeholder="e.g. Active Flows"
                    value={newViewName}
                    onChange={(e) => setNewViewName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSaveView();
                    }}
                  />
                  <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                    <button
                      type="button"
                      className="s-filter-editor-del-btn"
                      onClick={() => setSaveViewOpen(false)}
                    >
                      Cancel
                    </button>
                    <button type="button" className="s-filter-editor-done-btn" onClick={handleSaveView}>
                      Save
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="s-filter-main">
        {showSearch ? (
          <div className="s-filter-search">
            <span className="s-filter-search-icon">
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </span>
            <input
              type="text"
              className="s-filter-search-input"
              placeholder={searchPlaceholder}
              value={searchDraft}
              onChange={(e) => handleSearchInput(e.target.value)}
              aria-label={searchPlaceholder}
            />
            {searchDraft ? (
              <button
                type="button"
                className="s-filter-search-clear"
                onClick={handleClearSearch}
                aria-label="Clear search"
              >
                &times;
              </button>
            ) : null}
          </div>
        ) : null}

        {effectiveFields.length > 0 ? (
          <div className="s-filter-add-wrapper">
            <button
              type="button"
              ref={addBtnRef}
              className={cn("s-filter-add-btn", addMenuOpen && "active")}
              onClick={() => setAddMenuOpen((v) => !v)}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              <span>Add filter</span>
            </button>

            {addMenuOpen ? (
              <div ref={addMenuRef} className="s-filter-dropdown-menu">
                <div className="s-filter-menu-header">Filter by</div>
                {effectiveFields.map((field) => (
                  <button
                    key={field.key}
                    type="button"
                    className="s-filter-field-option"
                    onClick={() => addFilterForField(field.key)}
                  >
                    <span>{field.label || field.key}</span>
                    <span className="s-filter-field-type">{field.type || "text"}</span>
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}

        {filters.length > 0 || search ? (
          <button type="button" className="s-filter-clear-btn" onClick={clearAll}>
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </svg>
            <span>Clear filters</span>
            {filters.length > 0 ? <span className="s-filter-count-badge">{filters.length}</span> : null}
          </button>
        ) : null}

        {actions ? <div className="s-filter-toolbar-actions">{actions}</div> : null}
      </div>

      {filters.length > 0 ? (
        <div className="s-filter-chips">
          {filters.map((rule, idx) => {
            const ruleKey = rule.id ?? `idx-${idx}`;
            const field = fieldMap.get(rule.field);
            const type = field?.type || "text";
            const isUnary = isUnaryOperator(rule.operator, type);
            const isEditing = editingFilterId === ruleKey;

            return (
              <div key={ruleKey} className="s-filter-chip-wrapper">
                <div
                  className={cn("s-filter-chip", isEditing && "active")}
                  role="button"
                  tabIndex={0}
                  onClick={() => setEditingFilterId(isEditing ? null : ruleKey)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") setEditingFilterId(isEditing ? null : ruleKey);
                  }}
                >
                  <span className="s-filter-chip-field">{getFieldLabel(rule.field)}</span>
                  <span className="s-filter-chip-operator">{getOperatorLabel(rule.field, rule.operator)}</span>
                  {!isUnary ? <span className="s-filter-chip-value">{getFilterDisplayValue(rule)}</span> : null}
                  <button
                    type="button"
                    className="s-filter-chip-remove"
                    onClick={(e) => removeFilter(ruleKey, e)}
                    aria-label="Remove filter"
                  >
                    &times;
                  </button>
                </div>

                {isEditing ? (
                  <div ref={popoverRef} className="s-filter-editor-popover">
                    <div className="s-filter-editor-row">
                      <span className="s-filter-editor-label">Field</span>
                      <select
                        className="s-filter-editor-select"
                        value={rule.field}
                        onChange={(e) => {
                          const nextFieldKey = e.target.value;
                          const newField = fieldMap.get(nextFieldKey);
                          const newType = newField?.type || "text";
                          const nextOp = getOperatorsForType(newType)[0]?.key || "contains";
                          let nextVal: unknown = "";
                          if (newType === "select" && newField?.options?.[0]) {
                            const first = newField.options[0];
                            nextVal = typeof first === "object" ? first.value : first;
                          } else if (newType === "number") {
                            nextVal = 0;
                          } else if (newType === "boolean") {
                            nextVal = true;
                          }
                          updateRule(idx, { field: nextFieldKey, operator: nextOp, value: nextVal });
                        }}
                      >
                        {effectiveFields.map((f) => (
                          <option key={f.key} value={f.key}>
                            {f.label || f.key}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="s-filter-editor-row">
                      <span className="s-filter-editor-label">Condition</span>
                      <select
                        className="s-filter-editor-select"
                        value={rule.operator}
                        onChange={(e) => {
                          const nextOp = e.target.value;
                          const isMultiOp = ["in", "not_in", "any", "all"].includes(nextOp);
                          let nextVal = rule.value;
                          if (isMultiOp && !Array.isArray(nextVal)) {
                            nextVal = nextVal ? [nextVal] : [];
                          } else if (!isMultiOp && Array.isArray(nextVal)) {
                            nextVal = nextVal[0] ?? "";
                          }
                          updateRule(idx, { operator: nextOp, value: nextVal });
                        }}
                      >
                        {getOperatorsForType(type).map((op: { key: string; label: string }) => (
                          <option key={op.key} value={op.key}>
                            {op.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {!isUnary ? (
                      <div className="s-filter-editor-row">
                        <span className="s-filter-editor-label">Value</span>

                        {type === "select" && field?.options && ["in", "not_in", "any", "all"].includes(rule.operator) ? (
                          <div className="s-filter-suggestions" style={{ maxHeight: 140 }}>
                            {field.options.map((opt) => {
                              const val = typeof opt === "object" ? opt.value : opt;
                              const lbl = typeof opt === "object" ? opt.label || opt.value : opt;
                              const arr = Array.isArray(rule.value)
                                ? rule.value
                                : rule.value
                                  ? [rule.value]
                                  : [];
                              const checked = arr.includes(val);
                              return (
                                <label
                                  key={String(val)}
                                  className="s-filter-suggestion-item"
                                  style={{ display: "flex", alignItems: "center", gap: 8 }}
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={(e) => {
                                      const nextVal = e.target.checked
                                        ? [...arr, val]
                                        : arr.filter((v) => v !== val);
                                      updateRule(idx, { value: nextVal });
                                    }}
                                  />
                                  <span>{String(lbl)}</span>
                                </label>
                              );
                            })}
                          </div>
                        ) : type === "select" && field?.options ? (
                          <select
                            className="s-filter-editor-select"
                            value={String(rule.value ?? "")}
                            onChange={(e) => updateRule(idx, { value: e.target.value })}
                          >
                            {field.options.map((opt) => {
                              const val = typeof opt === "object" ? opt.value : opt;
                              const lbl = typeof opt === "object" ? opt.label || opt.value : opt;
                              return (
                                <option key={String(val)} value={String(val)}>
                                  {String(lbl)}
                                </option>
                              );
                            })}
                          </select>
                        ) : type === "number" ? (
                          <input
                            type="number"
                            className="s-filter-editor-input"
                            value={rule.value === undefined || rule.value === null ? "" : String(rule.value)}
                            onChange={(e) =>
                              updateRule(idx, { value: e.target.value === "" ? "" : Number(e.target.value) })
                            }
                          />
                        ) : type === "date" ? (
                          <input
                            type="date"
                            className="s-filter-editor-input"
                            value={String(rule.value ?? "")}
                            onChange={(e) => updateRule(idx, { value: e.target.value })}
                          />
                        ) : isFieldSearchable(field) && (field?.onsearch || onFilterSearch) ? (
                          (() => {
                            const minChars = field?.minSearchChars ?? 3;
                            const queryLen = String(rule.value ?? "").trim().length;
                            const suggestions = remoteOptionsByRule[ruleKey] || [];
                            const isSearching = remoteLoadingByRule[ruleKey];
                            return (
                              <>
                                <input
                                  type="text"
                                  className="s-filter-editor-input"
                                  placeholder={`Search (${minChars}+ chars)...`}
                                  value={String(rule.value ?? "")}
                                  onChange={(e) => {
                                    const nextVal = e.target.value;
                                    updateRule(idx, { value: nextVal });
                                    handleRemoteOptionSearch(ruleKey, field!, nextVal);
                                  }}
                                />
                                {queryLen < minChars ? (
                                  <span className="s-filter-search-hint">
                                    Type at least {minChars} characters to search
                                  </span>
                                ) : isSearching ? (
                                  <span className="s-filter-search-hint">Searching...</span>
                                ) : suggestions.length > 0 ? (
                                  <div className="s-filter-suggestions">
                                    {suggestions.map((opt) => {
                                      const val = typeof opt === "object" ? opt.value : opt;
                                      const lbl = typeof opt === "object" ? opt.label || opt.value : opt;
                                      return (
                                        <button
                                          key={String(val)}
                                          type="button"
                                          className="s-filter-suggestion-item"
                                          onClick={() => {
                                            updateRule(idx, { value: val });
                                            setRemoteOptionsByRule((prev) => ({ ...prev, [ruleKey]: [] }));
                                          }}
                                        >
                                          {String(lbl)}
                                        </button>
                                      );
                                    })}
                                  </div>
                                ) : null}
                              </>
                            );
                          })()
                        ) : (
                          <input
                            type="text"
                            className="s-filter-editor-input"
                            placeholder="Enter value..."
                            value={String(rule.value ?? "")}
                            onChange={(e) => updateRule(idx, { value: e.target.value })}
                          />
                        )}
                      </div>
                    ) : null}

                    <div className="s-filter-editor-footer">
                      <button
                        type="button"
                        className="s-filter-editor-del-btn"
                        onClick={(e) => removeFilter(ruleKey, e)}
                      >
                        Remove filter
                      </button>
                      <button
                        type="button"
                        className="s-filter-editor-done-btn"
                        onClick={() => {
                          setEditingFilterId(null);
                          notifyChange();
                        }}
                      >
                        Apply
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
