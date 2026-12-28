import "./crudview-styles.css";
import { FilterBar } from "./FilterBar";
import type { FilterField, FilterRule, SavedFilterView } from "./FilterBar";
import { Input } from "./Input";
import { InlineEdit } from "./InlineEdit";
import { Textarea } from "./Textarea";
import { TextEditor } from "./TextEditor";
import { FileUpload } from "./FileUpload";
import { Select } from "./Select";
import type { SelectOption } from "./Select";
import { Drawer } from "./Drawer";
import { Modal } from "./Modal";
import { useDefaults, iconClass as defaultIconClass } from "../config";
import { cn } from "../utils/cn";
import { singularize } from "../utils/sanitize";
import { filterItems } from "../utils/filter.js";
import { normalizeDiscovery } from "../utils/dbmr.js";
import { Portal } from "../actions/portal";
import { Presence } from "../transitions";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { HTMLAttributes, ReactNode } from "react";

export type CrudColumnOption = string | number | { value: string | number; label?: string };

export interface CrudColumn {
  key: string;
  label?: string;
  type?: "text" | "number" | "date" | "select" | "badge" | "tags" | "textarea" | "multiline" | "richtext" | "editor" | "file" | "dropzone";
  options?: CrudColumnOption[] | (() => CrudColumnOption[]);
  relationLabel?: string | ((value: unknown, row: Record<string, unknown>) => ReactNode) | Map<unknown, ReactNode> | Record<string, ReactNode>;
  inlineEdit?: boolean;
  primary?: boolean;
  sortable?: boolean;
  filterable?: boolean;
  hiddenInForm?: boolean;
  hiddenOnCreate?: boolean;
  hiddenOnEdit?: boolean;
  immutableOnEdit?: boolean;
  readOnlyOnEdit?: boolean;
  readOnly?: boolean;
  accept?: string;
  multiple?: boolean;
  width?: string;
  rows?: number;
  mode?: "fixed" | "searchable";
  minSearchChars?: number;
  onsearch?: FilterField["onsearch"];
  render?: (value: unknown, row: Record<string, unknown>) => ReactNode;
}

export interface CrudRowAction {
  label: string;
  action?: "edit" | "view" | "child" | "archive" | "delete" | string;
  onClick?: (row: Record<string, unknown>, payload?: Record<string, unknown>) => void | Promise<void>;
  icon?: string;
  danger?: boolean;
  disabled?: boolean;
  visible?: boolean;
  requireReason?: boolean;
  promptReason?: boolean;
  reasonTitle?: string;
  reasonLabel?: string;
  reasonPlaceholder?: string;
  reasonKey?: string;
  reasonRequired?: boolean;
  reasonError?: string;
  reasonSubmitLabel?: string;
  child?: CrudChildResource;
}

export interface CrudGlobalAction {
  id?: string;
  icon?: string;
  title?: string;
  label?: string;
  onClick?: () => void;
  primary?: boolean;
  disabled?: boolean;
  visible?: boolean;
}

export interface CrudBreadcrumb {
  label: string;
  level?: number;
  data?: unknown;
  href?: string;
}

export interface CrudChildResource {
  name: string;
  label?: string;
  icon?: string;
  titleField?: string;
  columns?: CrudColumn[];
  getItems?: (item: Record<string, unknown>) => Record<string, unknown>[];
  count?: (item: Record<string, unknown>) => number | null | undefined;
  route?: (item: Record<string, unknown>) => string;
  allowAdd?: boolean;
  onAdd?: (item: Record<string, unknown>) => void;
}

export interface CrudParams {
  page: number;
  perPage: number;
  sortKey: string;
  sortDirection: "asc" | "desc";
  filters: FilterRule[];
  search: string;
  conjunction: "and" | "or";
  activeView: string | null;
}

export interface CrudViewProps extends Omit<HTMLAttributes<HTMLDivElement>, "style" | "onChange"> {
  style?: string;
  theme?: string;
  title?: string;
  subtitle?: string;
  data?: Record<string, unknown>[] | null;
  defaultData?: Record<string, unknown>[];
  onDataChange?: (data: Record<string, unknown>[]) => void;
  items?: Record<string, unknown>[] | null;
  onItemsChange?: (items: Record<string, unknown>[]) => void;
  columns?: CrudColumn[];
  idField?: string;
  primaryKey?: string;
  titleAction?: "edit" | "view";
  filterFields?: FilterField[];
  discovery?: unknown;
  filters?: FilterRule[];
  onFiltersChange?: (filters: FilterRule[]) => void;
  search?: string;
  onSearchChange?: (search: string) => void;
  searchPlaceholder?: string;
  conjunction?: "and" | "or";
  onConjunctionChange?: (conjunction: "and" | "or") => void;
  views?: SavedFilterView[];
  onViewsChange?: (views: SavedFilterView[]) => void;
  activeView?: string | null;
  onActiveViewChange?: (viewId: string | null) => void;
  showHeader?: boolean;
  showCountBadge?: boolean;
  showFilterBar?: boolean;
  showSearch?: boolean;
  enableSavedViews?: boolean;
  allowAddView?: boolean;
  searchKeys?: string[];
  selectable?: boolean;
  selected?: Record<string, unknown>[];
  onSelectedChange?: (selected: Record<string, unknown>[]) => void;
  pagination?: boolean;
  perPage?: number;
  onPerPageChange?: (perPage: number) => void;
  perPageOptions?: number[];
  currentPage?: number;
  onCurrentPageChange?: (page: number) => void;
  totalCount?: number | null;
  sortKey?: string;
  onSortKeyChange?: (key: string) => void;
  sortDirection?: "asc" | "desc";
  onSortDirectionChange?: (dir: "asc" | "desc") => void;
  loading?: boolean;
  serverSide?: boolean;
  detailMode?: "page" | "drawer" | "modal";
  drawerPosition?: "left" | "right" | "top" | "bottom";
  modalSize?: "small" | "medium" | "large" | "full";
  mode?: "list" | "view" | "edit";
  onModeChange?: (mode: "list" | "view" | "edit") => void;
  activeItem?: Record<string, unknown> | null;
  onActiveItemChange?: (item: Record<string, unknown> | null) => void;
  iconClass?: string;
  icons?: Record<string, string>;
  labels?: Record<string, string>;
  actions?: CrudRowAction[] | ((row: Record<string, unknown>) => CrudRowAction[]) | null;
  allowCreate?: boolean;
  singularLabel?: string;
  hideIdColumns?: boolean;
  allowView?: boolean;
  allowEdit?: boolean;
  allowArchive?: boolean;
  allowDelete?: boolean;
  deleteConfirmTitle?: string;
  deleteConfirmMessage?: string | ((target: unknown) => string);
  allowAdd?: boolean;
  allowExport?: boolean;
  allowImport?: boolean;
  globalActions?: CrudGlobalAction[] | null;
  onAdd?: () => void;
  onExport?: (filtered: Record<string, unknown>[]) => void;
  onImport?: () => void;
  breadcrumbs?: CrudBreadcrumb[];
  onBreadcrumbsChange?: (crumbs: CrudBreadcrumb[]) => void;
  activeTab?: string;
  onActiveTabChange?: (tab: string) => void;
  childResource?: CrudChildResource | null;
  childResources?: CrudChildResource[];
  onChildNavigate?: (item: Record<string, unknown>, child?: CrudChildResource, route?: string) => void;
  onBreadcrumb?: (crumb: CrudBreadcrumb, index: number) => void;
  debounceMs?: number;
  onSearch?: (search: string) => void;
  onFilterSearch?: FilterField["onsearch"];
  onCreate?: () => void;
  onView?: (item: Record<string, unknown>) => void;
  onEdit?: (item: Record<string, unknown>) => void;
  onValidate?: (
    draft: Record<string, unknown>,
    initial: Record<string, unknown>,
    meta: { isNew: boolean }
  ) =>
    | Promise<string | Record<string, string> | null | undefined | void>
    | string
    | Record<string, string>
    | null
    | undefined
    | void;
  onSave?: (
    draft: Record<string, unknown>,
    initial: Record<string, unknown>,
    meta: { isNew: boolean; forceOverwrite?: boolean; inlineField?: string }
  ) => Promise<Record<string, unknown> | boolean | void> | Record<string, unknown> | boolean | void;
  onReload?: (item: Record<string, unknown>) => Promise<Record<string, unknown> | void> | Record<string, unknown> | void;
  onDelete?: (item: Record<string, unknown>) => Promise<boolean | void> | boolean | void;
  onArchive?: (item: Record<string, unknown>) => void;
  onBulkDelete?: (selected: Record<string, unknown>[]) => Promise<boolean | void> | boolean | void;
  onChange?: (params: CrudParams) => void;
  renderHeader?: () => ReactNode;
  renderHeaderActions?: () => ReactNode;
  renderFilterBar?: () => ReactNode;
  renderBulkActions?: (ctx: { selectedItems: Record<string, unknown>[]; clearSelection: () => void }) => ReactNode;
  renderCell?: (ctx: { item: Record<string, unknown>; column: CrudColumn; value: unknown }) => ReactNode;
  renderRowActions?: (ctx: {
    item: Record<string, unknown>;
    view: () => void;
    edit: () => void;
    archive: () => void;
    remove: () => void;
  }) => ReactNode;
  renderEmpty?: () => ReactNode;
  renderViewPage?: (ctx: {
    item: Record<string, unknown> | null;
    back: () => void;
    edit: () => void;
    remove: () => void;
  }) => ReactNode;
  renderEditPage?: (ctx: {
    item: Record<string, unknown>;
    isDirty: boolean;
    back: () => void;
    save: () => void;
    cancel: () => void;
  }) => ReactNode;
  renderDeleteModal?: (ctx: {
    item: Record<string, unknown> | null;
    isBulk: boolean;
    count: number;
    confirm: () => void;
    cancel: () => void;
  }) => ReactNode;
}

const DEFAULT_ICONS: Record<string, string> = {
  add: "add",
  export: "download",
  import: "upload",
  back: "arrow_back",
  save: "check",
  edit: "edit",
  view: "visibility",
  child: "tab",
  archive: "archive",
  delete: "delete",
  more: "more_vert",
  empty: "search_off",
  warning: "warning",
  details: "description",
  childTab: "menu_book",
  sortAsc: "arrow_upward",
  sortDesc: "arrow_downward",
  prev: "chevron_left",
  next: "chevron_right",
};

const DEFAULT_LABELS: Record<string, string> = {
  edit: "Edit",
  view: "View Details",
  archive: "Archive",
  delete: "Delete",
  add: "Add New",
  export: "Export",
  import: "Import",
  back: "Back",
  save: "Save Changes",
  saving: "Saving...",
  cancel: "Cancel",
  deleteSelected: "Delete Selected",
  deselectAll: "Deselect all",
  emptyTitle: "No items found",
  emptyDesc: "",
  emptyFilteredDesc: "No results match your active filters or search. Try clearing filters to see more results.",
  loading: "Loading...",
  rows: "Rows:",
  unsavedChanges: "Unsaved changes",
  actions: "Actions",
  previousPage: "Previous page",
  nextPage: "Next page",
};

export function CrudView({
  style: styleProp,
  theme: themeProp,
  title = "Items",
  subtitle = "",
  data: dataProp,
  defaultData,
  onDataChange,
  items: itemsProp,
  onItemsChange,
  columns = [],
  idField = "id",
  primaryKey = "",
  titleAction = "edit",
  filterFields = [],
  discovery = null,
  filters: filtersProp,
  onFiltersChange,
  search: searchProp,
  onSearchChange,
  searchPlaceholder = "Search by name...",
  conjunction: conjunctionProp,
  onConjunctionChange,
  views: viewsProp,
  onViewsChange,
  activeView: activeViewProp,
  onActiveViewChange,
  showHeader = true,
  showCountBadge = true,
  showFilterBar = true,
  showSearch = true,
  enableSavedViews = true,
  allowAddView = true,
  searchKeys = [],
  selectable = true,
  selected: selectedProp,
  onSelectedChange,
  pagination = true,
  perPage: perPageProp,
  onPerPageChange,
  perPageOptions = [5, 10, 25, 50],
  currentPage: currentPageProp,
  onCurrentPageChange,
  totalCount = null,
  sortKey: sortKeyProp,
  onSortKeyChange,
  sortDirection: sortDirectionProp,
  onSortDirectionChange,
  loading = false,
  serverSide = false,
  detailMode = "page",
  drawerPosition = "right",
  modalSize = "medium",
  mode: modeProp,
  onModeChange,
  activeItem: activeItemProp,
  onActiveItemChange,
  iconClass: iconClassProp,
  icons,
  labels,
  actions = null,
  allowCreate = true,
  singularLabel = "",
  hideIdColumns = true,
  allowView = true,
  allowEdit = true,
  allowArchive = true,
  allowDelete = true,
  deleteConfirmTitle = "Delete item",
  deleteConfirmMessage,
  allowAdd = true,
  allowExport = true,
  allowImport = true,
  globalActions = null,
  onAdd,
  onExport,
  onImport,
  breadcrumbs: breadcrumbsProp,
  onBreadcrumbsChange,
  activeTab: activeTabProp,
  onActiveTabChange,
  childResource = null,
  childResources = [],
  onChildNavigate,
  onBreadcrumb,
  debounceMs = 300,
  onSearch,
  onFilterSearch,
  onCreate,
  onView,
  onEdit,
  onValidate,
  onSave,
  onReload,
  onDelete,
  onArchive,
  onBulkDelete,
  onChange,
  renderHeader,
  renderHeaderActions,
  renderFilterBar,
  renderBulkActions,
  renderCell,
  renderRowActions,
  renderEmpty,
  renderViewPage,
  renderEditPage,
  renderDeleteModal,
  className = "",
  ...rest
}: CrudViewProps) {
  const d = useDefaults();
  const st = styleProp ?? d.style;
  const th = themeProp ?? d.theme;
  const iconClassName = iconClassProp ?? defaultIconClass;
  const resolvedIcons = useMemo(() => ({ ...DEFAULT_ICONS, ...(icons || {}) }), [icons]);
  const resolvedLabels = useMemo(() => ({ ...DEFAULT_LABELS, ...(labels || {}) }), [labels]);

  const [internalData, setInternalData] = useState<Record<string, unknown>[]>(defaultData ?? []);
  const rawDataset = dataProp ?? itemsProp ?? internalData;
  const updateDataset = (next: Record<string, unknown>[]) => {
    if (dataProp !== undefined) {
      onDataChange?.(next);
    } else if (itemsProp !== undefined) {
      onItemsChange?.(next);
    } else {
      setInternalData(next);
      onDataChange?.(next);
      onItemsChange?.(next);
    }
  };

  const [internalFilters, setInternalFilters] = useState<FilterRule[]>([]);
  const filters = filtersProp !== undefined ? filtersProp : internalFilters;
  const setFilters = (next: FilterRule[]) => {
    if (filtersProp === undefined) setInternalFilters(next);
    onFiltersChange?.(next);
  };

  const [internalSearch, setInternalSearch] = useState("");
  const search = searchProp !== undefined ? searchProp : internalSearch;
  const setSearch = (next: string) => {
    if (searchProp === undefined) setInternalSearch(next);
    onSearchChange?.(next);
  };

  const [internalConjunction, setInternalConjunction] = useState<"and" | "or">("and");
  const conjunction = conjunctionProp !== undefined ? conjunctionProp : internalConjunction;
  const setConjunction = (next: "and" | "or") => {
    if (conjunctionProp === undefined) setInternalConjunction(next);
    onConjunctionChange?.(next);
  };

  const [internalViews, setInternalViews] = useState<SavedFilterView[]>([]);
  const views = viewsProp !== undefined ? viewsProp : internalViews;
  const setViews = (next: SavedFilterView[]) => {
    if (viewsProp === undefined) setInternalViews(next);
    onViewsChange?.(next);
  };

  const [internalActiveView, setInternalActiveView] = useState<string | null>(null);
  const activeView = activeViewProp !== undefined ? activeViewProp : internalActiveView;
  const setActiveView = (next: string | null) => {
    if (activeViewProp === undefined) setInternalActiveView(next);
    onActiveViewChange?.(next);
  };

  const [internalSelected, setInternalSelected] = useState<Record<string, unknown>[]>([]);
  const selected = selectedProp !== undefined ? selectedProp : internalSelected;
  const setSelected = (next: Record<string, unknown>[]) => {
    if (selectedProp === undefined) setInternalSelected(next);
    onSelectedChange?.(next);
  };

  const [internalPerPage, setInternalPerPage] = useState(10);
  const perPage = perPageProp !== undefined ? perPageProp : internalPerPage;
  const setPerPage = (next: number) => {
    if (perPageProp === undefined) setInternalPerPage(next);
    onPerPageChange?.(next);
  };

  const [internalPage, setInternalPage] = useState(1);
  const currentPage = currentPageProp !== undefined ? currentPageProp : internalPage;
  const setCurrentPage = (next: number) => {
    if (currentPageProp === undefined) setInternalPage(next);
    onCurrentPageChange?.(next);
  };

  const [internalSortKey, setInternalSortKey] = useState("");
  const sortKey = sortKeyProp !== undefined ? sortKeyProp : internalSortKey;
  const setSortKey = (next: string) => {
    if (sortKeyProp === undefined) setInternalSortKey(next);
    onSortKeyChange?.(next);
  };

  const [internalSortDir, setInternalSortDir] = useState<"asc" | "desc">("asc");
  const sortDirection = sortDirectionProp !== undefined ? sortDirectionProp : internalSortDir;
  const setSortDirection = (next: "asc" | "desc") => {
    if (sortDirectionProp === undefined) setInternalSortDir(next);
    onSortDirectionChange?.(next);
  };

  const [internalMode, setInternalMode] = useState<"list" | "view" | "edit">("list");
  const mode = modeProp !== undefined ? modeProp : internalMode;
  const setMode = (next: "list" | "view" | "edit") => {
    if (modeProp === undefined) setInternalMode(next);
    onModeChange?.(next);
  };

  const [internalActiveItem, setInternalActiveItem] = useState<Record<string, unknown> | null>(null);
  const activeItem = activeItemProp !== undefined ? activeItemProp : internalActiveItem;
  const setActiveItem = (next: Record<string, unknown> | null) => {
    if (activeItemProp === undefined) setInternalActiveItem(next);
    onActiveItemChange?.(next);
  };

  const [internalBreadcrumbs, setInternalBreadcrumbs] = useState<CrudBreadcrumb[]>([]);
  const breadcrumbs = breadcrumbsProp !== undefined ? breadcrumbsProp : internalBreadcrumbs;
  const setBreadcrumbs = (next: CrudBreadcrumb[]) => {
    if (breadcrumbsProp === undefined) setInternalBreadcrumbs(next);
    onBreadcrumbsChange?.(next);
  };

  const [openMenuIndex, setOpenMenuIndex] = useState<number | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<Record<string, unknown> | null>(null);
  const [isBulkDelete, setIsBulkDelete] = useState(false);

  const [initialItemSnapshot, setInitialItemSnapshot] = useState<Record<string, unknown>>({});
  const [draftItem, setDraftItem] = useState<Record<string, unknown>>({});
  const [isNewItem, setIsNewItem] = useState(false);
  const crudUid = useId();
  const deleteTitleId = `crud-delete-title-${crudUid}`;
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [deleteError, setDeleteError] = useState("");

  const [activeDetailTab, setActiveDetailTab] = useState(activeTabProp || "details");
  useEffect(() => {
    if (activeTabProp && activeTabProp !== activeDetailTab) {
      setActiveDetailTab(activeTabProp);
    }
  }, [activeTabProp, activeDetailTab]);

  const discoveredFields = useMemo(() => normalizeDiscovery(discovery as any) as FilterField[], [discovery]);

  const singular = useMemo(() => singularLabel || singularize(title), [singularLabel, title]);

  const effectiveColumns = useMemo<CrudColumn[]>(() => {
    if (columns && columns.length > 0) return columns;
    if (rawDataset && rawDataset.length > 0) {
      return Object.keys(rawDataset[0])
        .filter((k) => !k.startsWith("__") && (!hideIdColumns || !k.endsWith("_id")))
        .map((k, i) => ({
          key: k,
          label: k.charAt(0).toUpperCase() + k.slice(1).replace(/([A-Z])/g, " $1"),
          primary: i === 0,
        }));
    }
    if (discoveredFields.length > 0) {
      return discoveredFields.map((f, i) => ({
        key: f.key,
        label: f.label,
        type: (f.type === "select" ? "badge" : f.type) as CrudColumn["type"],
        options: f.options,
        primary: f.primary ?? i === 0,
      }));
    }
    return [];
  }, [columns, rawDataset, discoveredFields, hideIdColumns]);

  const effectivePrimaryKey = useMemo(
    () =>
      primaryKey ||
      effectiveColumns.find((c) => c.primary)?.key ||
      effectiveColumns.find((c) => ["name", "title", "label"].includes(c.key))?.key ||
      effectiveColumns[0]?.key ||
      "name",
    [primaryKey, effectiveColumns]
  );

  function resolveOptions(col?: CrudColumn): CrudColumnOption[] | undefined {
    const opts = col?.options;
    return typeof opts === "function" ? opts() : opts;
  }

  const effectiveFilterFields = useMemo<FilterField[]>(() => {
    if (filterFields && filterFields.length > 0) {
      return filterFields.filter((fld) => fld && (fld as CrudColumn).filterable !== false);
    }
    if (discoveredFields.length > 0 && (!columns || columns.length === 0)) {
      return discoveredFields.filter((fld) => fld && (fld as CrudColumn).filterable !== false);
    }
    const discMap = new Map(discoveredFields.map((item) => [item.key, item]));
    return effectiveColumns
      .filter((col) => col && col.filterable !== false)
      .map((col) => {
        const disc = discMap.get(col.key);
        return {
          key: col.key,
          label: col.label || disc?.label || col.key,
          type: (disc?.type || (col.type === "badge" ? "select" : col.type || "text")) as FilterField["type"],
          options: resolveOptions(col) ?? disc?.options,
          mode: col.mode ?? disc?.mode,
          minSearchChars: col.minSearchChars ?? disc?.minSearchChars,
          onsearch: col.onsearch ?? disc?.onsearch,
        };
      });
  }, [filterFields, discoveredFields, columns, effectiveColumns]);

  const hasFilterableFields = effectiveFilterFields.length > 0;

  const effectiveChildResources = useMemo(() => {
    if (childResources && childResources.length > 0) return childResources;
    return childResource ? [childResource] : [];
  }, [childResources, childResource]);

  const defaultRowActions = useMemo<CrudRowAction[]>(() => {
    const list: CrudRowAction[] = [];
    if (allowEdit) list.push({ label: resolvedLabels.edit, action: "edit", icon: resolvedIcons.edit });
    if (allowView) list.push({ label: resolvedLabels.view, action: "view", icon: resolvedIcons.view });
    for (const c of effectiveChildResources) {
      list.push({
        label: c.label || c.name,
        action: "child",
        icon: c.icon || resolvedIcons.child,
        child: c,
      });
    }
    if (allowArchive) list.push({ label: resolvedLabels.archive, action: "archive", icon: resolvedIcons.archive });
    if (allowDelete) {
      list.push({ label: resolvedLabels.delete, action: "delete", icon: resolvedIcons.delete, danger: true });
    }
    return list;
  }, [allowEdit, allowView, allowArchive, allowDelete, effectiveChildResources, resolvedLabels, resolvedIcons]);

  function getRowActions(row: Record<string, unknown>) {
    const list =
      typeof actions === "function"
        ? actions(row)
        : actions && actions.length > 0
          ? actions
          : defaultRowActions;
    return (list || []).filter((a) => a && a.visible !== false);
  }

  const filteredDataset = useMemo(() => {
    if (serverSide || !hasFilterableFields) return rawDataset;
    return filterItems(rawDataset, {
      filters,
      conjunction,
      search,
      searchKeys,
      fields: effectiveFilterFields,
    }) as Record<string, unknown>[];
  }, [serverSide, hasFilterableFields, rawDataset, filters, conjunction, search, searchKeys, effectiveFilterFields]);

  const sortedDataset = useMemo(() => {
    if (serverSide || !sortKey) return filteredDataset;
    const sorted = [...filteredDataset];
    sorted.sort((a, b) => {
      const valA = a[sortKey];
      const valB = b[sortKey];
      if (valA === valB) return 0;
      if (valA === null || valA === undefined) return 1;
      if (valB === null || valB === undefined) return -1;
      const cmp =
        typeof valA === "number" && typeof valB === "number"
          ? valA - valB
          : String(valA).localeCompare(String(valB), undefined, { numeric: true });
      return sortDirection === "asc" ? cmp : -cmp;
    });
    return sorted;
  }, [serverSide, sortKey, sortDirection, filteredDataset]);

  const hasKnownTotal = !serverSide || (totalCount !== null && totalCount !== undefined);
  const totalItems =
    serverSide && totalCount !== null && totalCount !== undefined ? totalCount : filteredDataset.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / Math.max(1, perPage)));

  const visiblePages = useMemo(() => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    const pages: Array<number | "..."> = [1];
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);
    if (start > 2) pages.push("...");
    for (let p = start; p <= end; p++) pages.push(p);
    if (end < totalPages - 1) pages.push("...");
    pages.push(totalPages);
    return pages;
  }, [totalPages, currentPage]);

  useEffect(() => {
    if (hasKnownTotal && currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasKnownTotal, totalPages]);

  const currentPaginatedList = useMemo(() => {
    if (serverSide || !pagination) return sortedDataset;
    const start = (currentPage - 1) * perPage;
    return sortedDataset.slice(start, start + perPage);
  }, [serverSide, pagination, sortedDataset, currentPage, perPage]);

  function getRowKey(item: Record<string, unknown>) {
    if (item && typeof item === "object" && item[idField] !== undefined && item[idField] !== null) {
      return item[idField];
    }
    return item;
  }

  const selectedKeySet = useMemo(() => new Set(selected.map(getRowKey)), [selected, idField]);

  function isRowSelected(item: Record<string, unknown>) {
    return selectedKeySet.has(getRowKey(item));
  }

  const isAllSelected =
    currentPaginatedList.length > 0 && currentPaginatedList.every((item) => isRowSelected(item));

  function toggleSelectAll() {
    if (isAllSelected) {
      const pageKeys = new Set(currentPaginatedList.map(getRowKey));
      setSelected(selected.filter((item) => !pageKeys.has(getRowKey(item))));
    } else {
      const existingKeys = new Set(selected.map(getRowKey));
      const nextSelected = [...selected];
      for (const item of currentPaginatedList) {
        const k = getRowKey(item);
        if (!existingKeys.has(k)) {
          existingKeys.add(k);
          nextSelected.push(item);
        }
      }
      setSelected(nextSelected);
    }
  }

  function toggleSelectItem(item: Record<string, unknown>) {
    const key = getRowKey(item);
    if (isRowSelected(item)) {
      setSelected(selected.filter((i) => getRowKey(i) !== key));
    } else {
      setSelected([...selected, item]);
    }
  }

  function clearSelection() {
    setSelected([]);
  }

  function notifyParamsChange(overrides: Partial<CrudParams> = {}) {
    onChange?.({
      page: overrides.page ?? currentPage,
      perPage: overrides.perPage ?? perPage,
      sortKey: overrides.sortKey ?? sortKey,
      sortDirection: overrides.sortDirection ?? sortDirection,
      filters: overrides.filters ?? filters,
      search: overrides.search ?? search,
      conjunction: overrides.conjunction ?? conjunction,
      activeView: overrides.activeView !== undefined ? overrides.activeView : activeView,
    });
  }

  const mountedRef = useRef(false);
  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      if (serverSide) notifyParamsChange();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (openMenuIndex === null) return;
    const handler = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.closest(".s-crud-menu-wrapper")) {
        setOpenMenuIndex(null);
      }
    };
    document.addEventListener("pointerdown", handler);
    return () => document.removeEventListener("pointerdown", handler);
  }, [openMenuIndex]);

  function handleSort(col: CrudColumn) {
    if (col.sortable === false) return;
    let nextKey = sortKey;
    let nextDir: "asc" | "desc" = sortDirection;
    if (sortKey === col.key) {
      nextDir = sortDirection === "asc" ? "desc" : "asc";
      setSortDirection(nextDir);
    } else {
      nextKey = col.key;
      nextDir = "asc";
      setSortKey(nextKey);
      setSortDirection(nextDir);
    }
    notifyParamsChange({ sortKey: nextKey, sortDirection: nextDir });
  }

  function handleTitleClick(item: Record<string, unknown>) {
    if (titleAction === "view") {
      if (allowView) handleView(item);
      else if (allowEdit) handleEdit(item);
    } else {
      if (allowEdit) handleEdit(item);
      else if (allowView) handleView(item);
    }
  }

  function handleView(item: Record<string, unknown>) {
    setActiveItem(item);
    setOpenMenuIndex(null);
    setMode("view");
    onView?.(item);
  }

  function handleEdit(item: Record<string, unknown>) {
    setActiveItem(item);
    setInitialItemSnapshot(JSON.parse(JSON.stringify(item || {})));
    setDraftItem(JSON.parse(JSON.stringify(item || {})));
    setIsNewItem(false);
    setActionError("");
    setFieldErrors({});
    setConflictState(null);
    setOpenMenuIndex(null);
    setMode("edit");
    onEdit?.(item);
  }

  function handleCreate() {
    if (onCreate) {
      onCreate();
      return;
    }
    const emptyObj: Record<string, unknown> = {};
    for (const col of effectiveColumns) {
      if (col.hiddenInForm || col.hiddenOnCreate) continue;
      emptyObj[col.key] = "";
    }
    setActiveItem(emptyObj);
    setInitialItemSnapshot(JSON.parse(JSON.stringify(emptyObj)));
    setDraftItem(JSON.parse(JSON.stringify(emptyObj)));
    setIsNewItem(true);
    setActionError("");
    setFieldErrors({});
    setConflictState(null);
    setMode("edit");
  }

  const [conflictState, setConflictState] = useState<{
    message: string;
    draftSnapshot: Record<string, unknown>;
    initialSnapshot: Record<string, unknown>;
  } | null>(null);

  const [reasonModal, setReasonModal] = useState<{
    open: boolean;
    actionItem: CrudRowAction | null;
    row: Record<string, unknown> | null;
    value: string;
    error: string;
    submitting: boolean;
  }>({ open: false, actionItem: null, row: null, value: "", error: "", submitting: false });

  const isDirty = useMemo(() => {
    if (isNewItem) {
      return Object.values(draftItem).some((v) => v !== "" && v !== null && v !== undefined);
    }
    return JSON.stringify(draftItem) !== JSON.stringify(initialItemSnapshot);
  }, [isNewItem, draftItem, initialItemSnapshot]);

  function upsertRow(
    list: Record<string, unknown>[],
    record: Record<string, unknown>,
    targetItem: Record<string, unknown> | null,
    wasNew: boolean
  ) {
    const key = getRowKey(record);
    const hasKey = key !== record && key !== undefined && key !== null;
    const idx = list.findIndex((row) => row === targetItem || (hasKey && getRowKey(row) === key));
    if (idx !== -1) {
      const next = [...list];
      next[idx] = record;
      return next;
    }
    return wasNew ? [record, ...list] : list;
  }

  async function handleSaveDraft(saveOpts?: { forceOverwrite?: boolean }) {
    if ((!isDirty && !saveOpts?.forceOverwrite) || saving) return;

    const targetItem = activeItem;
    const draftSnapshot = JSON.parse(JSON.stringify(draftItem));
    const initialSnapshot = JSON.parse(JSON.stringify(initialItemSnapshot));
    const wasNew = isNewItem;

    setActionError("");
    setFieldErrors({});
    setConflictState(null);
    setSaving(true);
    let savedResult: unknown;
    try {
      if (onValidate) {
        const validation = await onValidate(draftSnapshot, initialSnapshot, { isNew: wasNew });
        if (typeof validation === "string" && validation.trim()) {
          setActionError(validation);
          return;
        }
        if (validation && typeof validation === "object") {
          const entries = Object.entries(validation).filter(([, msg]) => msg);
          if (entries.length > 0) {
            setFieldErrors(Object.fromEntries(entries));
            const shownKeys = new Set(effectiveColumns.map((c) => c.key));
            const unmatched = entries.filter(([k]) => !shownKeys.has(k)).map(([, msg]) => msg);
            if (unmatched.length > 0) setActionError(unmatched.join(" "));
            return;
          }
        }
      }
      savedResult = await onSave?.(draftSnapshot, initialSnapshot, {
        isNew: wasNew,
        forceOverwrite: Boolean(saveOpts?.forceOverwrite),
      });
      if (savedResult === false) return;
    } catch (err: unknown) {
      const status = typeof err === "object" && err !== null && "status" in err ? (err as { status?: number }).status : undefined;
      if (status === 409) {
        setConflictState({
          message: err instanceof Error ? err.message : "This record was modified elsewhere (409 Conflict). Reload the latest version or overwrite.",
          draftSnapshot,
          initialSnapshot,
        });
      } else {
        setActionError(err instanceof Error ? err.message : "Failed to save changes");
      }
      return;
    } finally {
      setSaving(false);
    }

    const savedRecord =
      savedResult && typeof savedResult === "object" && !Array.isArray(savedResult)
        ? (savedResult as Record<string, unknown>)
        : draftSnapshot;

    if (!serverSide || (savedResult && typeof savedResult === "object")) {
      updateDataset(upsertRow(rawDataset, savedRecord, targetItem, wasNew));
    }

    setActiveItem(savedRecord);
    setInitialItemSnapshot(JSON.parse(JSON.stringify(savedRecord)));
    setMode("list");
  }

  async function handleInlineEdit(
    row: Record<string, unknown>,
    col: CrudColumn,
    nextVal: string,
    prevVal: string
  ) {
    if (nextVal === prevVal) return;
    setActionError("");
    const updated = { ...row, [col.key]: nextVal };
    try {
      const savedResult = await onSave?.(updated, row, { isNew: false, inlineField: col.key });
      if (savedResult === false) return;
      const savedRecord =
        savedResult && typeof savedResult === "object" && !Array.isArray(savedResult)
          ? (savedResult as Record<string, unknown>)
          : updated;
      updateDataset(upsertRow(rawDataset, savedRecord, row, false));
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "Failed to save changes");
    }
  }

  function handleCancelDraft() {
    setDraftItem({});
    setInitialItemSnapshot({});
    setActionError("");
    setFieldErrors({});
    setMode("list");
  }

  function handleOverlayDismiss() {
    if (saving) return;
    if (
      mode === "edit" &&
      isDirty &&
      typeof window !== "undefined" &&
      !window.confirm("Discard unsaved changes?")
    ) {
      return;
    }
    handleCancelDraft();
  }

  function closeDeleteModal() {
    if (deleting) return;
    setDeleteModalOpen(false);
    setItemToDelete(null);
    setDeleteError("");
  }

  function handleArchiveItem(item: Record<string, unknown>) {
    setOpenMenuIndex(null);
    onArchive?.(item);
  }

  function handleAddClick() {
    if (onAdd) onAdd();
    else handleCreate();
  }

  function handleExportClick() {
    if (onExport) {
      onExport(filteredDataset);
    } else if (typeof window !== "undefined") {
      const jsonStr = JSON.stringify(filteredDataset, null, 2);
      const blob = new Blob([jsonStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${title.toLowerCase().replace(/\s+/g, "_")}_export.json`;
      a.click();
      URL.revokeObjectURL(url);
    }
  }

  function handleSelectChildTab(child: CrudChildResource) {
    setActiveDetailTab(child.name);
    onActiveTabChange?.(child.name);
    if (child.route && activeItem) {
      onChildNavigate?.(activeItem, child, child.route(activeItem));
    } else if (activeItem) {
      onChildNavigate?.(activeItem, child);
    }
  }

  async function handleConflictReload() {
    if (!onReload || !activeItem) {
      setConflictState(null);
      return;
    }
    try {
      const fresh = await onReload(activeItem);
      if (fresh && typeof fresh === "object") {
        setActiveItem(fresh);
        setInitialItemSnapshot(JSON.parse(JSON.stringify(fresh)));
        setDraftItem(JSON.parse(JSON.stringify(fresh)));
        updateDataset(
          rawDataset.map((d) =>
            d === activeItem || (effectivePrimaryKey && d?.[effectivePrimaryKey] === fresh[effectivePrimaryKey]) ? fresh : d
          )
        );
      }
      setConflictState(null);
      setActionError("");
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to reload latest record");
    }
  }

  async function handleConflictOverwrite() {
    await handleSaveDraft({ forceOverwrite: true });
  }

  function handleExecuteRowAction(actionItem: CrudRowAction, row: Record<string, unknown>) {
    setOpenMenuIndex(null);
    if (actionItem.requireReason || actionItem.promptReason) {
      setReasonModal({
        open: true,
        actionItem,
        row,
        value: "",
        error: "",
        submitting: false,
      });
      return;
    }
    if (actionItem.onClick) {
      actionItem.onClick(row);
      return;
    }
    const act = actionItem.action;
    if (act === "edit") {
      handleEdit(row);
    } else if (act === "view") {
      handleView(row);
    } else if (act === "child") {
      setActiveItem(row);
      setInitialItemSnapshot(JSON.parse(JSON.stringify(row)));
      setDraftItem(JSON.parse(JSON.stringify(row)));
      setIsNewItem(false);
      const targetChild = actionItem.child || effectiveChildResources[0];
      setActiveDetailTab(targetChild?.name || "child");
      setMode("edit");
      if (targetChild?.route) {
        onChildNavigate?.(row, targetChild, targetChild.route(row));
      } else {
        onChildNavigate?.(row, targetChild);
      }
    } else if (act === "archive") {
      handleArchiveItem(row);
    } else if (act === "delete") {
      promptDelete(row);
    }
  }

  async function submitReasonModal() {
    const act = reasonModal.actionItem;
    const row = reasonModal.row;
    if (!act || !row || reasonModal.submitting) return;
    const trimmed = reasonModal.value.trim();
    if (act.reasonRequired !== false && !trimmed) {
      setReasonModal((prev) => ({ ...prev, error: act.reasonError || "Please enter a reason." }));
      return;
    }
    setReasonModal((prev) => ({ ...prev, submitting: true, error: "" }));
    try {
      const key = act.reasonKey || "reason";
      await act.onClick?.(row, { reason: trimmed, [key]: trimmed });
      setReasonModal({ open: false, actionItem: null, row: null, value: "", error: "", submitting: false });
    } catch (err) {
      setReasonModal((prev) => ({
        ...prev,
        error: err instanceof Error ? err.message : "Action failed",
        submitting: false,
      }));
    }
  }

  function handleBreadcrumbClick(crumb: CrudBreadcrumb, index: number) {
    setBreadcrumbs(breadcrumbs.slice(0, index + 1));
    onBreadcrumb?.(crumb, index);
  }

  function promptDelete(item: Record<string, unknown>) {
    setOpenMenuIndex(null);
    setItemToDelete(item);
    setIsBulkDelete(false);
    setDeleteError("");
    setDeleteModalOpen(true);
  }

  function promptBulkDelete() {
    if (selected.length === 0) return;
    setItemToDelete(null);
    setIsBulkDelete(true);
    setDeleteError("");
    setDeleteModalOpen(true);
  }

  async function confirmDelete() {
    if (deleting) return;
    setDeleteError("");
    setDeleting(true);

    try {
      if (isBulkDelete) {
        let deletedKeys: Set<unknown>;
        if (onBulkDelete) {
          const res = await onBulkDelete(selected);
          if (res === false) return;
          deletedKeys = new Set(selected.map(getRowKey));
        } else if (serverSide && onDelete) {
          deletedKeys = new Set();
          const results = await Promise.allSettled(
            selected.map(async (item) => {
              const r = await onDelete(item);
              if (r !== false) deletedKeys.add(getRowKey(item));
            })
          );
          const rejected = results.find((r) => r.status === "rejected");
          if (deletedKeys.size === 0 && rejected && rejected.status === "rejected") {
            throw rejected.reason;
          }
        } else {
          deletedKeys = new Set(selected.map(getRowKey));
        }
        updateDataset(rawDataset.filter((row) => !deletedKeys.has(getRowKey(row))));
        const remaining = selected.filter((s) => !deletedKeys.has(getRowKey(s)));
        setSelected(remaining);
        if (remaining.length > 0) {
          setDeleteError(`${remaining.length} item(s) could not be deleted.`);
          return;
        }
      } else if (itemToDelete) {
        const res = await onDelete?.(itemToDelete);
        if (res === false) return;
        const delKey = getRowKey(itemToDelete);
        setSelected(selected.filter((s) => getRowKey(s) !== delKey));
        updateDataset(rawDataset.filter((row) => getRowKey(row) !== delKey));
        if (activeItem && getRowKey(activeItem) === delKey) {
          setActiveItem(null);
          setMode("list");
        }
      }
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : "Delete failed");
      return;
    } finally {
      setDeleting(false);
    }

    setDeleteModalOpen(false);
    setItemToDelete(null);
  }

  function renderCellValue(item: Record<string, unknown> | null, col: CrudColumn): ReactNode {
    if (!item) return "—";
    const val = item[col.key];
    if (col.render) return col.render(val, item);
    if (val === null || val === undefined || val === "") return "—";
    if (col.relationLabel !== undefined && col.relationLabel !== null) {
      if (typeof col.relationLabel === "function") {
        const lbl = col.relationLabel(val, item);
        if (lbl !== null && lbl !== undefined && lbl !== "") return lbl;
      } else if (typeof col.relationLabel === "string") {
        const lbl = item[col.relationLabel];
        if (lbl !== null && lbl !== undefined && lbl !== "") return String(lbl);
      } else if (col.relationLabel instanceof Map) {
        if (col.relationLabel.has(val)) return col.relationLabel.get(val);
        if (col.relationLabel.has(String(val))) return col.relationLabel.get(String(val));
      } else if (typeof col.relationLabel === "object") {
        const rec = col.relationLabel as Record<string, ReactNode>;
        const lbl = rec[String(val)];
        if (lbl !== null && lbl !== undefined && lbl !== "") return lbl;
      }
    }
    const opts = resolveOptions(col);
    if (Array.isArray(opts) && opts.length > 0) {
      const match =
        opts.find((o) => typeof o === "object" && o !== null && o.value === val) ??
        opts.find((o) => typeof o === "object" && o !== null && String(o.value) === String(val));
      if (match && typeof match === "object") return match.label ?? String(match.value);
    }
    return String(val);
  }

  function getDeleteMessage() {
    if (deleteConfirmMessage) {
      return typeof deleteConfirmMessage === "function"
        ? deleteConfirmMessage(isBulkDelete ? selected : itemToDelete)
        : deleteConfirmMessage;
    }
    if (isBulkDelete) {
      return `Are you sure you want to delete ${selected.length} items? This action cannot be undone.`;
    }
    const name =
      itemToDelete?.[effectivePrimaryKey] || itemToDelete?.name || itemToDelete?.title || "this item";
    return `Are you sure you want to delete "${String(name)}"? This action cannot be undone.`;
  }

  function renderIcon(iconVal: string | undefined, px = 16) {
    if (!iconVal) return null;
    const trimmed = iconVal.trim();
    if (trimmed.startsWith("<")) {
      return <span dangerouslySetInnerHTML={{ __html: trimmed }} />;
    }
    if (/^[a-z0-9_]+$/i.test(trimmed)) {
      return (
        <span className={iconClassName} style={{ fontSize: px, lineHeight: 1 }} aria-hidden="true">
          {trimmed}
        </span>
      );
    }
    return <span aria-hidden="true">{iconVal}</span>;
  }

  function toSelectOptions(opts: CrudColumnOption[] | undefined): SelectOption[] {
    if (!opts) return [];
    return opts.map((opt) =>
      typeof opt === "object"
        ? { value: String(opt.value), label: opt.label ?? String(opt.value) }
        : { value: String(opt), label: String(opt) }
    );
  }

  function renderFormFields(cols: CrudColumn[]) {
    const visibleCols = cols.filter(
      (c) => !c.hiddenInForm && !(isNewItem && c.hiddenOnCreate) && !(!isNewItem && c.hiddenOnEdit)
    );
    return (
      <div className="s-crud-form-grid">
        {visibleCols.map((col) => {
          const val = draftItem[col.key];
          const strVal = val === null || val === undefined ? "" : String(val);
          const isImmutable = !isNewItem && Boolean(col.immutableOnEdit || col.readOnlyOnEdit || col.readOnly);
          const colOptions = resolveOptions(col);
          return (
            <div key={col.key} className="s-crud-form-field">
              {(col.type === "select" || col.type === "badge" || Array.isArray(colOptions)) && colOptions ? (
                <Select
                  style={st}
                  theme={th}
                  label={col.label || col.key}
                  options={toSelectOptions(colOptions)}
                  disabled={isImmutable}
                  placeholder={`Select ${col.label || col.key}...`}
                  value={strVal}
                  onValueChange={(next) => setDraftItem((prev) => ({ ...prev, [col.key]: next }))}
                />
              ) : col.type === "richtext" || col.type === "editor" ? (
                <TextEditor
                  style={st}
                  theme={th}
                  label={col.label || col.key}
                  rows={col.rows || 6}
                  disabled={isImmutable}
                  placeholder={`Enter ${col.label || col.key}...`}
                  value={strVal}
                  onValueChange={(next) => setDraftItem((prev) => ({ ...prev, [col.key]: next }))}
                />
              ) : col.type === "file" || col.type === "dropzone" ? (
                <FileUpload
                  style={st}
                  theme={th}
                  label={col.label || col.key}
                  accept={col.accept || ""}
                  multiple={Boolean(col.multiple)}
                  disabled={isImmutable}
                  onFilesChange={(files) => setDraftItem((prev) => ({ ...prev, [col.key]: files }))}
                />
              ) : col.type === "textarea" || col.type === "multiline" ? (
                <Textarea
                  style={st}
                  theme={th}
                  label={col.label || col.key}
                  rows={col.rows || 3}
                  disabled={isImmutable}
                  placeholder={`Enter ${col.label || col.key}...`}
                  value={strVal}
                  onValueChange={(next) => setDraftItem((prev) => ({ ...prev, [col.key]: next }))}
                />
              ) : (
                <Input
                  style={st}
                  theme={th}
                  type={col.type === "number" ? "number" : col.type === "date" ? "date" : "text"}
                  label={col.label || col.key}
                  disabled={isImmutable}
                  placeholder={`Enter ${col.label || col.key}...`}
                  value={strVal}
                  onValueChange={(next) =>
                    setDraftItem((prev) => ({
                      ...prev,
                      [col.key]: col.type === "number" && next !== "" ? Number(next) : next,
                    }))
                  }
                />
              )}
              {fieldErrors[col.key] ? (
                <span
                  className="s-crud-field-error"
                  role="alert"
                  style={{ display: "block", color: "var(--t-error, #dc2626)", fontSize: 12, marginTop: 4 }}
                >
                  {fieldErrors[col.key]}
                </span>
              ) : null}
            </div>
          );
        })}
      </div>
    );
  }

  function renderChildTabContent(showAdd: boolean) {
    const activeChild = effectiveChildResources.find((c) => c.name === activeDetailTab);
    const childItems = activeChild
      ? activeChild.getItems
        ? activeChild.getItems(activeItem || {})
        : activeItem && Array.isArray(activeItem[activeChild.name])
          ? (activeItem[activeChild.name] as Record<string, unknown>[])
          : []
      : [];
    const childCols: CrudColumn[] =
      activeChild?.columns ||
      (childItems && childItems[0]
        ? Object.keys(childItems[0])
            .filter((k) => k !== "id")
            .map((k) => ({ key: k, label: k.charAt(0).toUpperCase() + k.slice(1) }))
        : [{ key: "title", label: "Title" }]);

    return (
      <div className="s-crud-child-view">
        {showAdd ? (
          <div className="s-crud-child-header">
            <span className="text-sm font-semibold">
              {activeChild?.label || activeChild?.name} ({childItems?.length || 0})
            </span>
            {activeChild?.onAdd && activeChild.allowAdd !== false ? (
              <button
                type="button"
                className="s-crud-icon-btn primary"
                title={`Add ${activeChild?.label || "Item"}`}
                onClick={() => activeItem && activeChild.onAdd?.(activeItem)}
              >
                {renderIcon(resolvedIcons.add, 16)}
              </button>
            ) : null}
          </div>
        ) : null}

        {childItems && childItems.length > 0 ? (
          <table className="s-crud-child-table">
            <thead>
              <tr>
                {childCols.map((cCol) => (
                  <th key={cCol.key}>{cCol.label || cCol.key}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {childItems.map((cItem, cIdx) => (
                <tr key={cIdx}>
                  {childCols.map((cCol) => (
                    <td key={cCol.key}>{String(cItem[cCol.key] ?? "")}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="s-crud-child-empty">
            No {activeChild?.label || activeChild?.name || "items"} found for this {singular}.
          </div>
        )}
      </div>
    );
  }

  const filterActions = (
    <div className="s-crud-global-actions">
      {allowAdd && allowCreate ? (
        <button
          type="button"
          className="s-crud-icon-btn primary"
          title={resolvedLabels.add}
          aria-label={resolvedLabels.add}
          onClick={handleAddClick}
        >
          {renderIcon(resolvedIcons.add, 16)}
        </button>
      ) : null}

      {allowExport ? (
        <button
          type="button"
          className="s-crud-icon-btn"
          title={resolvedLabels.export}
          aria-label={resolvedLabels.export}
          onClick={handleExportClick}
        >
          {renderIcon(resolvedIcons.export, 16)}
        </button>
      ) : null}

      {allowImport ? (
        <button
          type="button"
          className="s-crud-icon-btn"
          title={resolvedLabels.import}
          aria-label={resolvedLabels.import}
          onClick={() => onImport?.()}
        >
          {renderIcon(resolvedIcons.import, 16)}
        </button>
      ) : null}

      {globalActions && Array.isArray(globalActions)
        ? globalActions
            .filter((g) => g && g.visible !== false)
            .map((gAct, i) => (
              <button
                key={gAct.id ?? i}
                type="button"
                className={cn("s-crud-icon-btn", gAct.primary && "primary")}
                disabled={gAct.disabled}
                title={gAct.title || gAct.label}
                aria-label={gAct.title || gAct.label}
                onClick={gAct.onClick}
              >
                {renderIcon(gAct.icon, 16)}
              </button>
            ))
        : null}
    </div>
  );

  const overlayTitle =
    mode === "edit"
      ? isNewItem
        ? `New ${singular}`
        : String(activeItem?.[effectivePrimaryKey] || activeItem?.title || `Edit ${singular}`)
      : String(activeItem?.[effectivePrimaryKey] || activeItem?.title || `View ${singular}`);

  const conflictBanner = conflictState ? (
    <div
      className="s-crud-action-error"
      role="alert"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        flexWrap: "wrap",
        color: "var(--t-error, #dc2626)",
        background: "color-mix(in srgb, var(--t-error, #dc2626) 10%, transparent)",
        padding: "10px 14px",
        borderRadius: 8,
        marginBottom: 12,
        fontSize: 13,
      }}
    >
      <span>{conflictState.message}</span>
      <div style={{ display: "flex", gap: 8 }}>
        {onReload ? (
          <button type="button" className="s-crud-btn-cancel" onClick={handleConflictReload}>
            Reload
          </button>
        ) : null}
        <button type="button" className="s-crud-btn-danger" disabled={saving} onClick={handleConflictOverwrite}>
          {saving ? "Overwriting..." : "Overwrite"}
        </button>
      </div>
    </div>
  ) : null;

  const overlayBody =
    mode === "edit" ? (
      renderEditPage ? (
        renderEditPage({
          item: draftItem,
          isDirty,
          back: handleCancelDraft,
          save: () => handleSaveDraft(),
          cancel: handleCancelDraft,
        })
      ) : (
        <>
          {actionError ? (
            <div
              className="s-crud-action-error"
              role="alert"
              style={{
                color: "var(--t-error, #dc2626)",
                background: "color-mix(in srgb, var(--t-error, #dc2626) 10%, transparent)",
                padding: "10px 14px",
                borderRadius: 8,
                marginBottom: 12,
                fontSize: 13,
              }}
            >
              {actionError}
            </div>
          ) : null}
          {conflictBanner}
          {renderFormFields(effectiveColumns)}
          <div className="s-crud-form-actions" style={{ marginTop: 16 }}>
            <button type="button" className="s-crud-btn-cancel" onClick={handleCancelDraft}>
              {resolvedLabels.cancel}
            </button>
            <button
              type="button"
              className="s-crud-save-btn"
              disabled={!isDirty || saving}
              onClick={() => handleSaveDraft()}
            >
              {saving ? resolvedLabels.saving : resolvedLabels.save}
            </button>
          </div>
        </>
      )
    ) : mode === "view" ? (
      renderViewPage ? (
        renderViewPage({
          item: activeItem,
          back: () => setMode("list"),
          edit: () => activeItem && handleEdit(activeItem),
          remove: () => activeItem && promptDelete(activeItem),
        })
      ) : (
        <>
          <div className="s-crud-form-grid">
            {effectiveColumns.map((col) => (
              <div key={col.key} className="s-crud-form-field">
                <span className="s-crud-form-label" style={{ opacity: 0.7 }}>
                  {col.label || col.key}
                </span>
                <span style={{ fontSize: 15, fontWeight: 500 }}>{renderCellValue(activeItem, col)}</span>
              </div>
            ))}
          </div>
          {allowEdit && activeItem ? (
            <div className="s-crud-form-actions" style={{ marginTop: 16 }}>
              <button
                type="button"
                className="s-crud-action-btn primary"
                onClick={() => handleEdit(activeItem)}
              >
                {resolvedLabels.edit}
              </button>
            </div>
          ) : null}
        </>
      )
    ) : null;

  return (
    <div className={cn("s-crud-view", `s-crud-view-${st}`, `theme-${th}`, className)} {...rest}>
      {breadcrumbs && breadcrumbs.length > 0 ? (
        <nav className="s-crud-breadcrumbs" aria-label="Scaffolding Breadcrumb">
          {breadcrumbs.map((crumb, i) => (
            <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              {i > 0 ? <span className="s-crud-crumb-separator">/</span> : null}
              {i === breadcrumbs.length - 1 ? (
                <span className="s-crud-crumb active">{crumb.label}</span>
              ) : (
                <button
                  type="button"
                  className="s-crud-crumb"
                  onClick={() => handleBreadcrumbClick(crumb, i)}
                >
                  {crumb.label}
                </button>
              )}
            </span>
          ))}
        </nav>
      ) : null}

      {mode === "edit" && detailMode === "page" ? (
        <div className="s-crud-subpage">
          <div className="s-crud-subpage-header">
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <button type="button" className="s-crud-back-btn" onClick={handleCancelDraft}>
                {renderIcon(resolvedIcons.back, 16)}
                {resolvedLabels.back}
              </button>
              <h2 className="s-crud-title">
                {isNewItem
                  ? `New ${singular}`
                  : String(activeItem?.[effectivePrimaryKey] || activeItem?.title || `Edit ${singular}`)}
              </h2>
              {isDirty ? (
                <span className="s-crud-dirty-badge">● {resolvedLabels.unsavedChanges}</span>
              ) : null}
            </div>

            {activeDetailTab === "details" || isNewItem ? (
              <div style={{ display: "flex", gap: 8 }}>
                <button type="button" className="s-crud-btn-cancel" onClick={handleCancelDraft}>
                  {resolvedLabels.cancel}
                </button>
                <button
                  type="button"
                  className="s-crud-save-btn"
                  disabled={!isDirty || saving}
                  onClick={() => handleSaveDraft()}
                >
                  {renderIcon(resolvedIcons.save, 16)}
                  {saving ? resolvedLabels.saving : resolvedLabels.save}
                </button>
              </div>
            ) : null}
          </div>

          {actionError ? (
            <div
              className="s-crud-action-error"
              role="alert"
              style={{
                color: "var(--t-error, #dc2626)",
                background: "color-mix(in srgb, var(--t-error, #dc2626) 10%, transparent)",
                padding: "10px 14px",
                borderRadius: 8,
                marginBottom: 12,
                fontSize: 13,
              }}
            >
              {actionError}
            </div>
          ) : null}
          {conflictBanner}

          {renderEditPage ? (
            renderEditPage({
              item: draftItem,
              isDirty,
              back: handleCancelDraft,
              save: () => handleSaveDraft(),
              cancel: handleCancelDraft,
            })
          ) : (
            <div className="s-crud-subpage-card">
              {effectiveChildResources.length > 0 && !isNewItem ? (
                <div className="s-crud-tabs-nav" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeDetailTab === "details"}
                    className={cn("s-crud-nav-tab", activeDetailTab === "details" && "active")}
                    onClick={() => setActiveDetailTab("details")}
                  >
                    {renderIcon(resolvedIcons.details, 15)}
                    <span>{singular} Details</span>
                  </button>
                  {effectiveChildResources.map((child) => {
                    const count = child.count
                      ? child.count(activeItem || {})
                      : activeItem && Array.isArray(activeItem[child.name])
                        ? (activeItem[child.name] as unknown[]).length
                        : null;
                    return (
                      <button
                        key={child.name}
                        type="button"
                        role="tab"
                        aria-selected={activeDetailTab === child.name}
                        className={cn("s-crud-nav-tab", activeDetailTab === child.name && "active")}
                        onClick={() => handleSelectChildTab(child)}
                      >
                        {renderIcon(child.icon || resolvedIcons.childTab, 15)}
                        <span>{child.label || child.name}</span>
                        {count !== null && count !== undefined ? (
                          <span className="s-crud-tab-count">{count}</span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              ) : null}

              {activeDetailTab === "details" || isNewItem ? (
                <>
                  {renderFormFields(effectiveColumns.filter((c) => !c.hiddenInForm))}
                  <div className="s-crud-form-actions">
                    <button type="button" className="s-crud-btn-cancel" onClick={handleCancelDraft}>
                      {resolvedLabels.cancel}
                    </button>
                    <button
                      type="button"
                      className="s-crud-save-btn"
                      disabled={!isDirty || saving}
                      onClick={() => handleSaveDraft()}
                    >
                      {saving ? resolvedLabels.saving : resolvedLabels.save}
                    </button>
                  </div>
                </>
              ) : (
                renderChildTabContent(true)
              )}
            </div>
          )}
        </div>
      ) : mode === "view" && detailMode === "page" ? (
        <div className="s-crud-subpage">
          <div className="s-crud-subpage-header">
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <button type="button" className="s-crud-back-btn" onClick={() => setMode("list")}>
                {renderIcon(resolvedIcons.back, 16)}
                {resolvedLabels.back}
              </button>
              <h2 className="s-crud-title">
                {String(activeItem?.[effectivePrimaryKey] || activeItem?.title || `View ${singular}`)}
              </h2>
            </div>

            {allowEdit && activeItem ? (
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  className="s-crud-action-btn primary"
                  onClick={() => handleEdit(activeItem)}
                >
                  {resolvedLabels.edit}
                </button>
              </div>
            ) : null}
          </div>

          {renderViewPage ? (
            renderViewPage({
              item: activeItem,
              back: () => setMode("list"),
              edit: () => activeItem && handleEdit(activeItem),
              remove: () => activeItem && promptDelete(activeItem),
            })
          ) : (
            <div className="s-crud-subpage-card">
              {effectiveChildResources.length > 0 ? (
                <div className="s-crud-tabs-nav" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    className={cn("s-crud-nav-tab", activeDetailTab === "details" && "active")}
                    onClick={() => setActiveDetailTab("details")}
                  >
                    <span>{singular} Details</span>
                  </button>
                  {effectiveChildResources.map((child) => {
                    const count = child.count
                      ? child.count(activeItem || {})
                      : activeItem && Array.isArray(activeItem[child.name])
                        ? (activeItem[child.name] as unknown[]).length
                        : null;
                    return (
                      <button
                        key={child.name}
                        type="button"
                        role="tab"
                        className={cn("s-crud-nav-tab", activeDetailTab === child.name && "active")}
                        onClick={() => handleSelectChildTab(child)}
                      >
                        <span>{child.label || child.name}</span>
                        {count !== null && count !== undefined ? (
                          <span className="s-crud-tab-count">{count}</span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              ) : null}

              {activeDetailTab === "details" ? (
                <div className="s-crud-form-grid">
                  {effectiveColumns.map((col) => (
                    <div key={col.key} className="s-crud-form-field">
                      <span className="s-crud-form-label" style={{ opacity: 0.7 }}>
                        {col.label || col.key}
                      </span>
                      <span style={{ fontSize: 15, fontWeight: 500 }}>{renderCellValue(activeItem, col)}</span>
                    </div>
                  ))}
                </div>
              ) : (
                renderChildTabContent(false)
              )}
            </div>
          )}
        </div>
      ) : (
        <>
          {renderHeader ? (
            renderHeader()
          ) : showHeader ? (
            <div className="s-crud-header">
              <div className="s-crud-title-group">
                <div className="s-crud-title-row">
                  <h1 className="s-crud-title">{title}</h1>
                  {showCountBadge ? <span className="s-crud-count-badge">{totalItems}</span> : null}
                </div>
                {subtitle ? <p className="s-crud-subtitle">{subtitle}</p> : null}
              </div>
              {renderHeaderActions ? <div className="s-crud-actions-group">{renderHeaderActions()}</div> : null}
            </div>
          ) : null}

          {renderFilterBar ? (
            renderFilterBar()
          ) : showFilterBar && hasFilterableFields ? (
            <div className="s-crud-filter-area">
              <FilterBar
                style={st}
                theme={th}
                fields={effectiveFilterFields}
                discovery={discovery}
                filters={filters}
                onFiltersChange={(next) => {
                  setFilters(next);
                }}
                search={search}
                onSearchChange={(next) => {
                  setSearch(next);
                }}
                showSearch={showSearch}
                enableSavedViews={enableSavedViews}
                allowAddView={allowAddView}
                searchPlaceholder={searchPlaceholder}
                conjunction={conjunction}
                onConjunctionChange={setConjunction}
                views={views}
                onViewsChange={setViews}
                activeView={activeView}
                onActiveViewChange={setActiveView}
                debounceMs={debounceMs}
                onSearch={onSearch}
                onFilterSearch={onFilterSearch}
                actions={filterActions}
                onFilter={(payload) => {
                  setCurrentPage(1);
                  notifyParamsChange({
                    page: 1,
                    filters: payload.filters,
                    search: payload.search,
                    conjunction: payload.conjunction,
                    activeView: payload.activeView,
                  });
                }}
              />
            </div>
          ) : (allowAdd && allowCreate) || allowExport || allowImport || (globalActions && globalActions.length > 0) ? (
            <div className="s-crud-filter-area" style={{ display: "flex", justifyContent: "flex-end" }}>
              {filterActions}
            </div>
          ) : null}

          {selectable && selected.length > 0 ? (
            renderBulkActions ? (
              renderBulkActions({ selectedItems: selected, clearSelection })
            ) : (
              <div className="s-crud-bulk-bar">
                <div className="s-crud-bulk-info">
                  <span>
                    {selected.length} {selected.length === 1 ? "item" : "items"} selected
                  </span>
                  <button type="button" className="s-crud-bulk-clear-btn" onClick={clearSelection}>
                    {resolvedLabels.deselectAll}
                  </button>
                </div>
                <div className="s-crud-bulk-actions">
                  {allowDelete ? (
                    <button type="button" className="s-crud-bulk-delete-btn" onClick={promptBulkDelete}>
                      {renderIcon(resolvedIcons.delete, 15)}
                      {resolvedLabels.deleteSelected}
                    </button>
                  ) : null}
                </div>
              </div>
            )
          ) : null}

          {actionError && mode === "list" ? (
            <div
              className="s-crud-action-error"
              role="alert"
              style={{
                color: "var(--t-error, #dc2626)",
                background: "color-mix(in srgb, var(--t-error, #dc2626) 10%, transparent)",
                padding: "10px 14px",
                borderRadius: 8,
                marginBottom: 12,
                fontSize: 13,
              }}
            >
              {actionError}
            </div>
          ) : null}
          <div className="s-crud-table-container" aria-busy={loading}>
            {loading ? (
              <div
                className="s-crud-loading-bar"
                style={{
                  padding: "8px 14px",
                  fontSize: 12.5,
                  color: "var(--t-text-hint)",
                  borderBottom: "1px solid var(--t-card-border-color, #e2e8f0)",
                }}
              >
                {resolvedLabels.loading}
              </div>
            ) : null}
            <div className="s-crud-table-scroll">
              <table className="s-crud-table">
                <thead>
                  <tr>
                    {selectable ? (
                      <th className="s-crud-cell-check">
                        <input
                          type="checkbox"
                          className="s-crud-checkbox"
                          checked={isAllSelected}
                          onChange={toggleSelectAll}
                          aria-label="Select all rows"
                        />
                      </th>
                    ) : null}
                    {effectiveColumns.map((col) => (
                      <th
                        key={col.key}
                        className={cn(col.sortable !== false && "sortable")}
                        style={col.width ? { width: col.width } : undefined}
                        tabIndex={col.sortable !== false ? 0 : undefined}
                        aria-sort={
                          col.sortable !== false
                            ? sortKey === col.key
                              ? sortDirection === "asc"
                                ? "ascending"
                                : "descending"
                              : "none"
                            : undefined
                        }
                        onClick={() => handleSort(col)}
                        onKeyDown={(e) => {
                          if (col.sortable !== false && (e.key === "Enter" || e.key === " ")) {
                            e.preventDefault();
                            handleSort(col);
                          }
                        }}
                      >
                        <span>{col.label || col.key}</span>
                        {col.sortable !== false && sortKey === col.key ? (
                          <span className="s-crud-sort-icon">
                            {renderIcon(
                              sortDirection === "asc" ? resolvedIcons.sortAsc : resolvedIcons.sortDesc,
                              14
                            )}
                          </span>
                        ) : null}
                      </th>
                    ))}
                    <th className="s-crud-cell-actions" aria-label="Row actions" />
                  </tr>
                </thead>
                <tbody>
                  {currentPaginatedList.length === 0 ? (
                    <tr>
                      <td colSpan={effectiveColumns.length + (selectable ? 1 : 0) + 1}>
                        {renderEmpty ? (
                          renderEmpty()
                        ) : (
                          <div className="s-crud-empty">
                            <div className="s-crud-empty-icon">{renderIcon(resolvedIcons.empty, 24)}</div>
                            <h4 className="s-crud-empty-title">{resolvedLabels.emptyTitle}</h4>
                            <p className="s-crud-empty-desc">
                              {filters.length > 0 || search
                                ? resolvedLabels.emptyFilteredDesc
                                : resolvedLabels.emptyDesc ||
                                  `Get started by adding your first ${singular}.`}
                            </p>
                          </div>
                        )}
                      </td>
                    </tr>
                  ) : (
                    currentPaginatedList.map((row, idx) => {
                      const isSelected = isRowSelected(row);
                      const rowKey = getRowKey(row);
                      return (
                        <tr key={String(rowKey ?? idx)} className={cn(isSelected && "selected")}>
                          {selectable ? (
                            <td className="s-crud-cell-check">
                              <input
                                type="checkbox"
                                className="s-crud-checkbox"
                                checked={isSelected}
                                onChange={() => toggleSelectItem(row)}
                                aria-label="Select row"
                              />
                            </td>
                          ) : null}

                          {effectiveColumns.map((col) => (
                            <td key={col.key}>
                              {col.inlineEdit && allowEdit ? (
                                <InlineEdit
                                  style={st}
                                  theme={th}
                                  aria-label={col.label || col.key}
                                  value={String(row[col.key] ?? "")}
                                  onUpdate={(next, prev) => handleInlineEdit(row, col, next, prev)}
                                />
                              ) : col.key === effectivePrimaryKey ? (
                                <button
                                  type="button"
                                  className="s-crud-title-link"
                                  onClick={() => handleTitleClick(row)}
                                  title={`Click to ${titleAction}`}
                                >
                                  <span>{renderCellValue(row, col)}</span>
                                </button>
                              ) : renderCell ? (
                                renderCell({ item: row, column: col, value: row[col.key] })
                              ) : col.type === "badge" ? (
                                <span
                                  className={`s-crud-badge s-crud-badge-${String(row[col.key] || "").toLowerCase()}`}
                                >
                                  {String(row[col.key] ?? "")}
                                </span>
                              ) : col.type === "tags" && Array.isArray(row[col.key]) ? (
                                (row[col.key] as unknown[]).map((tag, tIdx) => (
                                  <span key={tIdx} className="s-crud-tag">
                                    {String(tag)}
                                  </span>
                                ))
                              ) : (
                                renderCellValue(row, col)
                              )}
                            </td>
                          ))}

                          <td className="s-crud-cell-actions">
                            <div className="s-crud-menu-wrapper">
                              <button
                                type="button"
                                className={cn("s-crud-menu-trigger", openMenuIndex === idx && "active")}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOpenMenuIndex(openMenuIndex === idx ? null : idx);
                                }}
                                aria-label={resolvedLabels.actions}
                                title={resolvedLabels.actions}
                              >
                                {renderIcon(resolvedIcons.more, 18)}
                              </button>

                              {openMenuIndex === idx ? (
                                <div className="s-crud-dropdown-menu">
                                  {renderRowActions
                                    ? renderRowActions({
                                        item: row,
                                        view: () => handleView(row),
                                        edit: () => handleEdit(row),
                                        archive: () => handleArchiveItem(row),
                                        remove: () => promptDelete(row),
                                      })
                                    : getRowActions(row).map((act, aIdx) => (
                                        <button
                                          key={aIdx}
                                          type="button"
                                          className={cn("s-crud-menu-item", act.danger && "danger")}
                                          disabled={act.disabled}
                                          onClick={() => handleExecuteRowAction(act, row)}
                                        >
                                          {act.icon ? (
                                            <span className="s-crud-menu-icon">{renderIcon(act.icon, 16)}</span>
                                          ) : null}
                                          <span>{act.label}</span>
                                        </button>
                                      ))}
                                </div>
                              ) : null}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {pagination && (totalItems > 0 || currentPage > 1) ? (
              <div className="s-crud-pagination-bar">
                <div className="s-crud-pagination-left">
                  <span>
                    {hasKnownTotal
                      ? `Showing ${(currentPage - 1) * perPage + 1} to ${Math.min(
                          currentPage * perPage,
                          totalItems
                        )} of ${totalItems} items`
                      : `Page ${currentPage} (${currentPaginatedList.length} items)`}
                  </span>
                  <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span>{resolvedLabels.rows}</span>
                    <select
                      className="s-crud-per-page-select"
                      value={perPage}
                      onChange={(e) => {
                        const nextPerPage = Number(e.target.value);
                        setPerPage(nextPerPage);
                        setCurrentPage(1);
                        notifyParamsChange({ perPage: nextPerPage, page: 1 });
                      }}
                    >
                      {perPageOptions.map((count) => (
                        <option key={count} value={count}>
                          {count}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="s-crud-pagination-nav">
                  <button
                    type="button"
                    className="s-crud-page-btn"
                    disabled={currentPage <= 1}
                    onClick={() => {
                      const next = currentPage - 1;
                      setCurrentPage(next);
                      notifyParamsChange({ page: next });
                    }}
                    aria-label={resolvedLabels.previousPage}
                  >
                    {renderIcon(resolvedIcons.prev, 16)}
                  </button>

                  {hasKnownTotal ? (
                    visiblePages.map((p, pIdx) =>
                      p === "..." ? (
                        <span key={`e-${pIdx}`} style={{ padding: "0 4px", opacity: 0.5 }}>
                          ...
                        </span>
                      ) : (
                        <button
                          key={p}
                          type="button"
                          className={cn("s-crud-page-btn", p === currentPage && "active")}
                          onClick={() => {
                            setCurrentPage(p);
                            notifyParamsChange({ page: p });
                          }}
                        >
                          {p}
                        </button>
                      )
                    )
                  ) : (
                    <button type="button" className="s-crud-page-btn active">
                      {currentPage}
                    </button>
                  )}

                  <button
                    type="button"
                    className="s-crud-page-btn"
                    disabled={hasKnownTotal ? currentPage >= totalPages : currentPaginatedList.length < perPage}
                    onClick={() => {
                      const next = currentPage + 1;
                      setCurrentPage(next);
                      notifyParamsChange({ page: next });
                    }}
                    aria-label={resolvedLabels.nextPage}
                  >
                    {renderIcon(resolvedIcons.next, 16)}
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </>
      )}

      {detailMode === "drawer" && (mode === "edit" || mode === "view") ? (
        <Drawer
          style={st}
          theme={th}
          open={true}
          onOpenChange={(open) => {
            if (!open) handleOverlayDismiss();
          }}
          position={drawerPosition}
        >
          <h3 className="s-crud-title" style={{ marginBottom: 16 }}>
            {overlayTitle}
          </h3>
          {overlayBody}
        </Drawer>
      ) : detailMode === "modal" && (mode === "edit" || mode === "view") ? (
        <Modal
          style={st}
          theme={th}
          size={modalSize}
          open={true}
          onOpenChange={(open) => {
            if (!open) handleOverlayDismiss();
          }}
          title={overlayTitle}
        >
          {overlayBody}
        </Modal>
      ) : null}

      <Presence present={deleteModalOpen} duration={150}>
        <Portal>
          <div
            className={cn("s-crud-modal-overlay", `s-crud-view-${st}`, `theme-${th}`)}
            role="dialog"
            aria-modal="true"
            aria-labelledby={deleteTitleId}
            onClick={(e) => {
              if (e.target === e.currentTarget) closeDeleteModal();
            }}
          >
            <div className="s-crud-delete-modal">
              {renderDeleteModal ? (
                renderDeleteModal({
                  item: itemToDelete,
                  isBulk: isBulkDelete,
                  count: selected.length,
                  confirm: confirmDelete,
                  cancel: closeDeleteModal,
                })
              ) : (
                <>
                  <div className="s-crud-modal-icon-title">
                    <div className="s-crud-modal-warning-icon">{renderIcon(resolvedIcons.warning, 22)}</div>
                    <h3 id={deleteTitleId} className="s-crud-modal-title">
                      {isBulkDelete ? `Delete ${selected.length} items` : deleteConfirmTitle}
                    </h3>
                  </div>

                  <p className="s-crud-modal-desc">{getDeleteMessage()}</p>

                  {deleteError ? (
                    <div
                      className="s-crud-action-error"
                      role="alert"
                      style={{
                        color: "var(--t-error, #dc2626)",
                        background: "color-mix(in srgb, var(--t-error, #dc2626) 10%, transparent)",
                        padding: "8px 12px",
                        borderRadius: 6,
                        marginBottom: 12,
                        fontSize: 13,
                      }}
                    >
                      {deleteError}
                    </div>
                  ) : null}

                  <div className="s-crud-modal-actions">
                    <button
                      type="button"
                      className="s-crud-btn-cancel"
                      disabled={deleting}
                      onClick={closeDeleteModal}
                    >
                      {resolvedLabels.cancel}
                    </button>
                    <button
                      type="button"
                      className="s-crud-btn-danger"
                      disabled={deleting}
                      onClick={confirmDelete}
                    >
                      {deleting ? "Deleting..." : resolvedLabels.delete}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </Portal>
      </Presence>

      <Presence present={reasonModal.open} duration={150}>
        <Portal>
          <div className={cn("s-crud-modal-overlay", `s-crud-view-${st}`, `theme-${th}`)} role="dialog" aria-modal="true">
            <div className="s-crud-modal-dialog">
              <h3 className="s-crud-modal-title">
                {reasonModal.actionItem?.reasonTitle || reasonModal.actionItem?.label || "Provide Reason"}
              </h3>
              <div style={{ margin: "12px 0" }}>
                <Textarea
                  style={st}
                  theme={th}
                  label={reasonModal.actionItem?.reasonLabel || "Reason"}
                  placeholder={reasonModal.actionItem?.reasonPlaceholder || "Enter reason..."}
                  rows={3}
                  value={reasonModal.value}
                  onValueChange={(next) => setReasonModal((prev) => ({ ...prev, value: next }))}
                />
              </div>
              {reasonModal.error ? (
                <div
                  className="s-crud-action-error"
                  role="alert"
                  style={{
                    color: "var(--t-error, #dc2626)",
                    background: "color-mix(in srgb, var(--t-error, #dc2626) 10%, transparent)",
                    padding: "8px 12px",
                    borderRadius: 6,
                    marginBottom: 12,
                    fontSize: 13,
                  }}
                >
                  {reasonModal.error}
                </div>
              ) : null}
              <div className="s-crud-modal-actions">
                <button
                  type="button"
                  className="s-crud-btn-cancel"
                  disabled={reasonModal.submitting}
                  onClick={() =>
                    setReasonModal({ open: false, actionItem: null, row: null, value: "", error: "", submitting: false })
                  }
                >
                  {resolvedLabels.cancel}
                </button>
                <button
                  type="button"
                  className={reasonModal.actionItem?.danger ? "s-crud-btn-danger" : "s-crud-save-btn"}
                  disabled={reasonModal.submitting}
                  onClick={submitReasonModal}
                >
                  {reasonModal.submitting
                    ? "Submitting..."
                    : reasonModal.actionItem?.reasonSubmitLabel || reasonModal.actionItem?.label || "Confirm"}
                </button>
              </div>
            </div>
          </div>
        </Portal>
      </Presence>
    </div>
  );
}
