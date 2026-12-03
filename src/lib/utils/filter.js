/**
 * Filter utilities and operators for Userflow-style list filtering.
 */

export const OPERATORS_BY_TYPE = {
  text: [
    { key: "contains", label: "contains" },
    { key: "not_contains", label: "does not contain" },
    { key: "is", label: "is" },
    { key: "is_not", label: "is not" },
    { key: "starts_with", label: "starts with" },
    { key: "ends_with", label: "ends with" },
    { key: "set", label: "is set", unary: true },
    { key: "not_set", label: "is not set", unary: true }
  ],
  select: [
    { key: "is", label: "is" },
    { key: "is_not", label: "is not" },
    { key: "in", label: "is any of" },
    { key: "not_in", label: "is none of" },
    { key: "set", label: "is set", unary: true },
    { key: "not_set", label: "is not set", unary: true }
  ],
  tags: [
    { key: "contains", label: "includes" },
    { key: "not_contains", label: "does not include" },
    { key: "any", label: "includes any of" },
    { key: "all", label: "includes all of" },
    { key: "set", label: "has labels", unary: true },
    { key: "not_set", label: "no labels", unary: true }
  ],
  number: [
    { key: "equals", label: "=" },
    { key: "not_equals", label: "≠" },
    { key: "greater_than", label: ">" },
    { key: "less_than", label: "<" },
    { key: "greater_equal", label: "≥" },
    { key: "less_equal", label: "≤" },
    { key: "set", label: "is set", unary: true },
    { key: "not_set", label: "is not set", unary: true }
  ],
  date: [
    { key: "is", label: "is" },
    { key: "before", label: "is before" },
    { key: "after", label: "is after" },
    { key: "last_7_days", label: "in last 7 days", unary: true },
    { key: "last_30_days", label: "in last 30 days", unary: true },
    { key: "set", label: "is set", unary: true },
    { key: "not_set", label: "is not set", unary: true }
  ],
  boolean: [
    { key: "true", label: "is true / yes", unary: true },
    { key: "false", label: "is false / no", unary: true }
  ]
};

export function getOperatorsForType(type = "text") {
  return OPERATORS_BY_TYPE[type] || OPERATORS_BY_TYPE.text;
}

export function isUnaryOperator(operator, type = "text") {
  const ops = getOperatorsForType(type);
  const found = ops.find((o) => o.key === operator);
  return !!found?.unary;
}

export function evaluateCondition(rawVal, operator, targetVal) {
  // Unary operators
  if (operator === "set") {
    if (rawVal === null || rawVal === undefined || rawVal === "") return false;
    if (Array.isArray(rawVal)) return rawVal.length > 0;
    return true;
  }
  if (operator === "not_set") {
    if (rawVal === null || rawVal === undefined || rawVal === "") return true;
    if (Array.isArray(rawVal)) return rawVal.length === 0;
    return false;
  }
  if (operator === "true") {
    return Boolean(rawVal) === true;
  }
  if (operator === "false") {
    return Boolean(rawVal) === false;
  }

  // If item value is null/undefined and operator is not set/not_set, condition fails
  if (rawVal === null || rawVal === undefined) {
    return false;
  }

  // If target value is null/undefined for a binary operator, treat as unmatched
  if (targetVal === null || targetVal === undefined) {
    return false;
  }

  // Array / Tags handling
  if (Array.isArray(rawVal)) {
    const arr = rawVal.map((v) => String(v).toLowerCase());
    if (operator === "contains") {
      return arr.includes(String(targetVal).toLowerCase());
    }
    if (operator === "not_contains") {
      return !arr.includes(String(targetVal).toLowerCase());
    }
    if (operator === "any") {
      const targets = Array.isArray(targetVal)
        ? targetVal.map((t) => String(t).toLowerCase())
        : [String(targetVal).toLowerCase()];
      return targets.some((t) => arr.includes(t));
    }
    if (operator === "all") {
      const targets = Array.isArray(targetVal)
        ? targetVal.map((t) => String(t).toLowerCase())
        : [String(targetVal).toLowerCase()];
      return targets.every((t) => arr.includes(t));
    }
  }

  // String comparison
  const strVal = String(rawVal).toLowerCase();
  const strTarget = String(targetVal ?? "").toLowerCase();

  switch (operator) {
    case "contains":
      return strVal.includes(strTarget);
    case "not_contains":
      return !strVal.includes(strTarget);
    case "is":
      if (
        /^\d{4}-\d{2}-\d{2}$/.test(strTarget) &&
        /^\d{4}-\d{2}-\d{2}[t ]/.test(strVal)
      ) {
        return strVal.slice(0, 10) === strTarget;
      }
      return strVal === strTarget;
    case "is_not":
      return strVal !== strTarget;
    case "starts_with":
      return strVal.startsWith(strTarget);
    case "ends_with":
      return strVal.endsWith(strTarget);
    case "in": {
      const list = Array.isArray(targetVal)
        ? targetVal.map((x) => String(x).toLowerCase())
        : [strTarget];
      return list.includes(strVal);
    }
    case "not_in": {
      const list = Array.isArray(targetVal)
        ? targetVal.map((x) => String(x).toLowerCase())
        : [strTarget];
      return !list.includes(strVal);
    }
    case "equals":
      return Number(rawVal) === Number(targetVal);
    case "not_equals":
      return Number(rawVal) !== Number(targetVal);
    case "greater_than":
      return Number(rawVal) > Number(targetVal);
    case "less_than":
      return Number(rawVal) < Number(targetVal);
    case "greater_equal":
      return Number(rawVal) >= Number(targetVal);
    case "less_equal":
      return Number(rawVal) <= Number(targetVal);
    case "before": {
      const d1 = new Date(rawVal).getTime();
      const d2 = new Date(targetVal).getTime();
      return !isNaN(d1) && !isNaN(d2) && d1 < d2;
    }
    case "after": {
      const d1 = new Date(rawVal).getTime();
      const d2 = new Date(targetVal).getTime();
      return !isNaN(d1) && !isNaN(d2) && d1 > d2;
    }
    case "last_7_days": {
      const d = new Date(rawVal).getTime();
      const now = Date.now();
      return !isNaN(d) && d >= now - 7 * 86400000 && d <= now + 86400000;
    }
    case "last_30_days": {
      const d = new Date(rawVal).getTime();
      const now = Date.now();
      return !isNaN(d) && d >= now - 30 * 86400000 && d <= now + 86400000;
    }
    default:
      return strVal.includes(strTarget);
  }
}

/**
 * Filter an array of items according to Userflow filter rules, conjunction (and/or), and quick search.
 */
export function filterItems(items = [], options = {}) {
  const {
    filters = [],
    conjunction = "and",
    search = "",
    searchKeys = [],
    fields = []
  } = options;

  if (!Array.isArray(items)) return [];

  const fieldMap = new Map((fields || []).map((f) => [f.key, f]));
  const query = (search || "").trim().toLowerCase();

  return items.filter((item) => {
    // 1. Text search matching
    if (query) {
      let matchesSearch = false;
      if (searchKeys && searchKeys.length > 0) {
        matchesSearch = searchKeys.some((k) => {
          const val = item[k];
          return val !== null && val !== undefined && String(val).toLowerCase().includes(query);
        });
      } else {
        // Search default keys or all string/array properties
        const checkKeys = ["name", "title", "label", "description", "id", "creator", "email"];
        for (const k of checkKeys) {
          if (item[k] !== undefined && item[k] !== null && String(item[k]).toLowerCase().includes(query)) {
            matchesSearch = true;
            break;
          }
        }
        if (!matchesSearch) {
          for (const key of Object.keys(item)) {
            const val = item[key];
            if (typeof val === "string" && val.toLowerCase().includes(query)) {
              matchesSearch = true;
              break;
            } else if (Array.isArray(val) && val.some((v) => String(v).toLowerCase().includes(query))) {
              matchesSearch = true;
              break;
            }
          }
        }
      }
      if (!matchesSearch) return false;
    }

    // 2. Filter conditions matching (skip incomplete/empty non-unary rules)
    const activeFilters = (filters || []).filter((rule) => {
      if (!rule?.field) return false;
      const fType = fieldMap.get(rule.field)?.type || "text";
      if (isUnaryOperator(rule.operator, fType)) return true;
      if (rule.value === null || rule.value === undefined || rule.value === "") return false;
      if (Array.isArray(rule.value) && rule.value.length === 0) return false;
      return true;
    });
    if (activeFilters.length === 0) return true;

    const conditionResults = activeFilters.map((rule) => {
      const rawVal = item[rule.field];
      return evaluateCondition(rawVal, rule.operator, rule.value);
    });

    // Strict AND gate by default; support OR when conjunction === "or"
    return conjunction === "or"
      ? conditionResults.some(Boolean)
      : conditionResults.every(Boolean);
  });
}

function escapeLike(val) {
  return String(val ?? "").replace(/([%_\\])/g, "\\$1");
}

function daysAgoIsoDate(days) {
  const d = new Date(Date.now() - days * 86400000);
  return d.toISOString().slice(0, 10);
}

/**
 * Serializes FilterBar and CrudView filter rules into dbmr v0.0.3 URL query parameters.
 *
 * @param {Object} options
 * @param {string} [options.search] - Free-text quick search
 * @param {string} [options.primarySearchCol] - Optional column targeted by quick search; if omitted, uses dbmr `search=`
 * @param {Array} [options.filters=[]] - Filter rules [{ field, operator, value }]
 * @param {number} [options.page=1] - 1-based page index (converted to 0-based for dbmr unless zeroBasedPage is false)
 * @param {boolean} [options.zeroBasedPage=true] - Whether to emit 0-based `page` (dbmr v0.0.3 default)
 * @param {number} [options.limit=10] - Items per page (emitted as `size`)
 * @param {string} [options.sortKey] - Column key to sort by
 * @param {string} [options.sortDirection="asc"] - Sort direction ("asc" | "desc")
 * @param {Array<string>} [options.select] - Fields to include (`select_columns`)
 * @param {Array<string>} [options.include] - Relations to embed (e.g. ["chapters", "author"])
 * @returns {string} URL query string (e.g. "page=0&size=10&sort=-created_at&status=published&price=>=10")
 */
export function serializeDbmrQuery(options = {}) {
  const {
    search = "",
    primarySearchCol = "",
    filters = [],
    page = 1,
    zeroBasedPage = true,
    limit = 10,
    sortKey = "",
    sortDirection = "asc",
    select = [],
    include = []
  } = options;

  const params = [];

  // 1. Pagination & Limits (dbmr v0.0.3: page from 0, size default 30 max 200)
  if (page !== undefined && page !== null) {
    const pageNum = zeroBasedPage ? Math.max(0, Number(page) - 1) : Number(page);
    params.push(`page=${encodeURIComponent(pageNum)}`);
  }
  if (limit) {
    params.push(`size=${encodeURIComponent(limit)}`);
  }

  // 2. Sorting (dbmr v0.0.3: `-col` for desc, `col` for asc)
  if (sortKey) {
    const sortExpr = sortDirection === "desc" ? `-${sortKey}` : sortKey;
    params.push(`sort=${encodeURIComponent(sortExpr)}`);
  }

  // 3. Field picking & relations
  if (select && select.length > 0) {
    params.push(`select_columns=${encodeURIComponent(select.join(","))}`);
  }
  if (include && include.length > 0) {
    params.push(`include=${encodeURIComponent(include.join(","))}`);
  }

  // 4. Quick text search
  if (search && search.trim()) {
    const qTerm = search.trim();
    if (primarySearchCol) {
      params.push(`${encodeURIComponent(primarySearchCol)}=${encodeURIComponent(`%${qTerm}%`)}`);
    } else {
      params.push(`search=${encodeURIComponent(qTerm)}`);
    }
  }

  // 5. Filters (AND gate via query parameters)
  for (const f of filters) {
    if (!f.field) continue;
    const key = encodeURIComponent(f.field);
    const op = f.operator;
    const val = f.value;

    switch (op) {
      case "is":
      case "equals":
        if (val !== undefined && val !== "") {
          params.push(`${key}=${encodeURIComponent(val)}`);
        }
        break;
      case "is_not":
      case "not_equals":
        if (val !== undefined && val !== "") {
          params.push(`${key}=${encodeURIComponent(`!${val}`)}`);
        }
        break;
      case "contains":
        if (val !== undefined && val !== "") {
          params.push(`${key}=${encodeURIComponent(`%${val}%`)}`);
        }
        break;
      case "not_contains":
        if (val !== undefined && val !== "") {
          params.push(`${key}=${encodeURIComponent(`!%${val}%`)}`);
        }
        break;
      case "starts_with":
        if (val !== undefined && val !== "") {
          params.push(`${key}=${encodeURIComponent(`${val}%`)}`);
        }
        break;
      case "ends_with":
        if (val !== undefined && val !== "") {
          params.push(`${key}=${encodeURIComponent(`%${val}`)}`);
        }
        break;
      case "in":
      case "is_any_of":
      case "any":
        if (val !== undefined && val !== "" && (!Array.isArray(val) || val.length > 0)) {
          const list = Array.isArray(val) ? val.join(",") : val;
          params.push(`${key}=in(${encodeURIComponent(list)})`);
        }
        break;
      case "not_in":
        if (val !== undefined && val !== "" && (!Array.isArray(val) || val.length > 0)) {
          const list = Array.isArray(val) ? val.join(",") : val;
          params.push(`${key}=!in(${encodeURIComponent(list)})`);
        }
        break;
      case "greater_than":
      case "gt":
      case "after":
        if (val !== undefined && val !== "") {
          params.push(`${key}=>${encodeURIComponent(val)}`);
        }
        break;
      case "greater_equal":
      case "gte":
        if (val !== undefined && val !== "") {
          params.push(`${key}=>=${encodeURIComponent(val)}`);
        }
        break;
      case "less_than":
      case "lt":
      case "before":
        if (val !== undefined && val !== "") {
          params.push(`${key}=<${encodeURIComponent(val)}`);
        }
        break;
      case "less_equal":
      case "lte":
        if (val !== undefined && val !== "") {
          params.push(`${key}=<=${encodeURIComponent(val)}`);
        }
        break;
      case "last_7_days":
        params.push(`${key}=>=${encodeURIComponent(daysAgoIsoDate(7))}`);
        break;
      case "last_30_days":
        params.push(`${key}=>=${encodeURIComponent(daysAgoIsoDate(30))}`);
        break;
      case "between":
        if (Array.isArray(val) && val.length === 2) {
          params.push(`${key}=>=${encodeURIComponent(val[0])}`);
          params.push(`${key}=<=${encodeURIComponent(val[1])}`);
        }
        break;
      case "set":
      case "is_set":
        params.push(`${key}=!null`);
        break;
      case "not_set":
      case "is_not_set":
        params.push(`${key}=null`);
        break;
      case "true":
        params.push(`${key}=true`);
        break;
      case "false":
        params.push(`${key}=false`);
        break;
      default:
        if (val !== undefined && val !== "") {
          params.push(`${key}=${encodeURIComponent(val)}`);
        }
    }
  }

  return params.join("&");
}

/**
 * Converts FilterBar/CrudView filter rules into dbmr's Filter AST (`[[["col","op",value],...],...]`),
 * supporting both AND and OR conjunctions.
 *
 * @param {Array} [filters=[]] - Filter rules [{ field, operator, value }]
 * @param {"and"|"or"} [conjunction="and"] - How rules are combined
 * @returns {Array} OR-of-AND-groups filter AST
 */
export function buildDbmrFilterAst(filters = [], conjunction = "and") {
  const conditions = [];

  for (const f of filters || []) {
    if (!f?.field) continue;
    const col = f.field;
    const op = f.operator;
    const val = f.value;

    switch (op) {
      case "is":
      case "equals":
        if (val !== undefined && val !== "") conditions.push([col, "=", val]);
        break;
      case "is_not":
      case "not_equals":
        if (val !== undefined && val !== "") conditions.push([col, "!=", val]);
        break;
      case "contains":
        if (val !== undefined && val !== "") conditions.push([col, "like", `%${escapeLike(val)}%`]);
        break;
      case "not_contains":
        if (val !== undefined && val !== "") conditions.push([col, "not like", `%${escapeLike(val)}%`]);
        break;
      case "starts_with":
        if (val !== undefined && val !== "") conditions.push([col, "like", `${escapeLike(val)}%`]);
        break;
      case "ends_with":
        if (val !== undefined && val !== "") conditions.push([col, "like", `%${escapeLike(val)}`]);
        break;
      case "in":
      case "is_any_of":
      case "any": {
        const list = Array.isArray(val) ? val : String(val ?? "").split(",").map((s) => s.trim()).filter(Boolean);
        if (list.length > 0) conditions.push([col, "in", list]);
        break;
      }
      case "not_in": {
        const list = Array.isArray(val) ? val : String(val ?? "").split(",").map((s) => s.trim()).filter(Boolean);
        if (list.length > 0) conditions.push([col, "not in", list]);
        break;
      }
      case "greater_than":
      case "gt":
      case "after":
        if (val !== undefined && val !== "") conditions.push([col, ">", val]);
        break;
      case "greater_equal":
      case "gte":
        if (val !== undefined && val !== "") conditions.push([col, ">=", val]);
        break;
      case "less_than":
      case "lt":
      case "before":
        if (val !== undefined && val !== "") conditions.push([col, "<", val]);
        break;
      case "less_equal":
      case "lte":
        if (val !== undefined && val !== "") conditions.push([col, "<=", val]);
        break;
      case "last_7_days":
        conditions.push([col, ">=", daysAgoIsoDate(7)]);
        break;
      case "last_30_days":
        conditions.push([col, ">=", daysAgoIsoDate(30)]);
        break;
      case "between":
        if (Array.isArray(val) && val.length === 2) {
          conditions.push([col, ">=", val[0]]);
          conditions.push([col, "<=", val[1]]);
        }
        break;
      case "set":
      case "is_set":
        conditions.push([col, "!=", null]);
        break;
      case "not_set":
      case "is_not_set":
        conditions.push([col, "=", null]);
        break;
      case "true":
        conditions.push([col, "=", true]);
        break;
      case "false":
        conditions.push([col, "=", false]);
        break;
      default:
        if (val !== undefined && val !== "") conditions.push([col, "=", val]);
    }
  }

  if (conditions.length === 0) return [];
  if (conjunction === "or") {
    return conditions.map((c) => [c]);
  }
  return [conditions];
}

/**
 * Serializes FilterBar / CrudView state into a JSON payload for dbmr's `QUERY` HTTP method.
 *
 * @param {Object} options
 * @returns {Object} JSON body for `QUERY /resources`
 */
export function serializeDbmrQueryBody(options = {}) {
  const {
    search = "",
    primarySearchCol = "",
    filters = [],
    conjunction = "and",
    page = 1,
    zeroBasedPage = true,
    limit = 10,
    sortKey = "",
    sortDirection = "asc",
    select = [],
    include = []
  } = options;

  const body = {};

  if (page !== undefined && page !== null) {
    body.page = zeroBasedPage ? Math.max(0, Number(page) - 1) : Number(page);
  }
  if (limit) {
    body.size = Number(limit);
  }
  if (sortKey) {
    body.sort = sortDirection === "desc" ? `-${sortKey}` : sortKey;
  }
  if (select && select.length > 0) {
    body.select_columns = select.join(",");
  }
  if (include && include.length > 0) {
    body.include = include.join(",");
  }

  let ast = buildDbmrFilterAst(filters || [], conjunction);
  if (search && search.trim()) {
    const qTerm = search.trim();
    if (primarySearchCol) {
      const searchCond = [primarySearchCol, "like", `%${qTerm}%`];
      if (ast.length === 0) {
        ast = [[searchCond]];
      } else {
        // AND the quick search predicate into every OR group
        ast = ast.map((group) => [...group, searchCond]);
      }
    } else {
      body.search = qTerm;
    }
  }

  if (ast.length > 0) {
    body.filter = ast;
  }

  return body;
}
