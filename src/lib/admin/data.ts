import "server-only";
import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { UserModel } from "@/models/User";
import { ClassModel } from "@/models/Class";
import type { Field, FormValues } from "./fields";
import { PASSWORD_FIELD } from "./fields";
import { allCollections, type Collection } from "./registry";

export const PAGE_SIZE = 25;

type Row = Record<string, unknown> & { _id: string };

/** Mongo document -> JSON-safe object: ObjectIds become strings, Dates ISO strings. */
export function serialize(doc: unknown): Row {
  return JSON.parse(JSON.stringify(doc, (_k, v) => (v instanceof Types.ObjectId ? String(v) : v)));
}

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const isId = (s: string) => /^[a-f0-9]{24}$/i.test(s);

// ---------- Filters ----------

/** One filter control. `param` is its URL search param; ranges use `<param>_min/_max` or `_from/_to`. */
export type FilterDef =
  | { param: string; type: "select"; options: string[] }
  | { param: string; type: "id"; ref?: string }
  | { param: string; type: "number" }
  | { param: string; type: "date" };

/** Filters for a table: enums and booleans as menus, references by id, numbers and dates as ranges. */
export function filtersFor(c: Collection): FilterDef[] {
  const out: FilterDef[] = [];
  for (const f of c.fields) {
    if (f.kind === "enum") out.push({ param: f.name, type: "select", options: f.options! });
    else if (f.kind === "boolean") out.push({ param: f.name, type: "select", options: ["true", "false"] });
    else if (f.kind === "objectId" && f.name !== "_id") out.push({ param: f.name, type: "id", ref: f.ref });
    else if (f.kind === "number" && c.columns.includes(f.name)) out.push({ param: f.name, type: "number" });
    else if (f.kind === "date" && (c.columns.includes(f.name) || f.name === "createdAt")) out.push({ param: f.name, type: "date" });
  }
  return out;
}

type Params = Record<string, string | string[] | undefined>;
const one = (p: Params, k: string) => {
  const v = p[k];
  return (Array.isArray(v) ? v[0] : v)?.trim() || "";
};

export type ListQuery = { q: string; page: number; sort: string; dir: 1 | -1; values: Record<string, string> };

/** Read search params into a Mongo filter. Unknown params and bad values are ignored. */
export function parseQuery(c: Collection, params: Params) {
  const filters = filtersFor(c);
  const and: Record<string, unknown>[] = [];
  const values: Record<string, string> = {};
  const keep = (k: string) => {
    const v = one(params, k);
    if (v) values[k] = v;
    return v;
  };

  const q = keep("q");
  if (q) {
    const or: Record<string, unknown>[] = c.search.map((f) => ({ [f]: { $regex: escapeRegex(q), $options: "i" } }));
    if (isId(q)) {
      or.push({ _id: q });
      for (const f of c.fields) if (f.kind === "objectId" && f.name !== "_id") or.push({ [f.name]: q });
    }
    and.push(or.length ? { $or: or } : { _id: null }); // nothing to search in: match nothing
  }

  for (const f of filters) {
    if (f.type === "select") {
      const v = keep(f.param);
      if (v && f.options.includes(v)) and.push({ [f.param]: f.options[0] === "true" ? v === "true" : v });
    } else if (f.type === "id") {
      const v = keep(f.param);
      if (v) and.push(isId(v) ? { [f.param]: v } : { _id: null });
    } else {
      const [lo, hi] = f.type === "number" ? ["_min", "_max"] : ["_from", "_to"];
      const range: Record<string, number | Date> = {};
      for (const [suffix, op] of [[lo, "$gte"], [hi, "$lte"]] as const) {
        const v = keep(f.param + suffix);
        if (!v) continue;
        if (f.type === "number" && Number.isFinite(Number(v))) range[op] = Number(v);
        if (f.type === "date" && !Number.isNaN(Date.parse(v))) {
          // Date inputs give a day; "to" covers that whole day.
          range[op] = new Date(op === "$lte" && v.length === 10 ? `${v}T23:59:59.999Z` : v);
        }
      }
      if (Object.keys(range).length) and.push({ [f.param]: range });
    }
  }

  const sortable = new Set(c.fields.filter((f) => f.kind !== "json").map((f) => f.name));
  const fallback = c.hasTimestamps ? "createdAt" : "_id";
  const sort = sortable.has(one(params, "sort")) ? one(params, "sort") : fallback;
  const dir: 1 | -1 = one(params, "dir") === "asc" ? 1 : -1;
  if (sort !== fallback || dir !== -1) Object.assign(values, { sort, dir: dir === 1 ? "asc" : "desc" });
  const page = Math.max(1, Math.floor(Number(one(params, "page"))) || 1);

  return { filter: and.length ? { $and: and } : {}, query: { q, page, sort, dir, values } satisfies ListQuery, filters };
}

// ---------- Reading ----------

export type RefLabels = Record<string, string>; // id -> human label

/** Names for referenced users and classes, so tables show "Nino B." instead of an id. */
async function refLabels(c: Collection, rows: Row[]): Promise<RefLabels> {
  const ids = { users: new Set<string>(), classes: new Set<string>() };
  for (const f of c.fields) {
    if (f.ref !== "users" && f.ref !== "classes") continue;
    for (const r of rows) if (typeof r[f.name] === "string") ids[f.ref].add(r[f.name] as string);
  }
  const [users, classes] = await Promise.all([
    ids.users.size ? UserModel.find({ _id: { $in: [...ids.users] } }).select("name email").lean() : [],
    ids.classes.size ? ClassModel.find({ _id: { $in: [...ids.classes] } }).select("title").lean() : [],
  ]);
  return Object.fromEntries([
    ...users.map((u) => [String(u._id), u.name || u.email]),
    ...classes.map((k) => [String(k._id), k.title]),
  ]);
}

export async function listDocs(c: Collection, params: Params) {
  await connectDB();
  const { filter, query, filters } = parseQuery(c, params);
  const Model = c.model();
  const total = await Model.countDocuments(filter);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(query.page, pages);
  const docs = await Model.find(filter)
    .select(c.columns.join(" "))
    .sort({ [query.sort]: query.dir, _id: query.dir })
    .skip((page - 1) * PAGE_SIZE)
    .limit(PAGE_SIZE)
    .lean();
  const rows = docs.map(serialize);
  return { rows, total, pages, query: { ...query, page }, filters, labels: await refLabels(c, rows) };
}

export async function getDoc(c: Collection, id: string) {
  if (!isId(id)) return null;
  await connectDB();
  const doc = await c.model().findById(id).lean();
  if (!doc) return null;
  const row = serialize(doc);
  return { row, labels: await refLabels(c, [row]) };
}

// ---------- Stats ----------

export type CollectionStats = {
  key: string;
  total: number;
  last7: number | null; // null when the collection has no createdAt
  last30: number | null;
  sizeBytes: number | null; // null when the database user may not read storage stats
  breakdowns: { field: string; counts: { value: string; count: number }[] }[];
};

export async function collectionStats(): Promise<CollectionStats[]> {
  await connectDB();
  const day = 24 * 60 * 60 * 1000;
  const since = (days: number) => ({ createdAt: { $gte: new Date(Date.now() - days * day) } });
  return Promise.all(
    allCollections().map(async (c) => {
      const Model = c.model();
      const enums = c.fields.filter((f) => f.kind === "enum");
      const [total, last7, last30, size, ...groups] = await Promise.all([
        Model.estimatedDocumentCount(),
        c.hasTimestamps ? Model.countDocuments(since(7)) : null,
        c.hasTimestamps ? Model.countDocuments(since(30)) : null,
        Model.collection
          .aggregate([{ $collStats: { storageStats: {} } }])
          .toArray()
          .then((r) => (r[0]?.storageStats?.size as number) ?? null)
          .catch(() => null), // missing collection or no permission
        ...enums.map((f) => Model.aggregate<{ _id: string; count: number }>([{ $group: { _id: `$${f.name}`, count: { $sum: 1 } } }])),
      ]);
      return {
        key: c.key,
        total,
        last7,
        last30,
        sizeBytes: size,
        breakdowns: enums.map((f, i) => ({
          field: f.name,
          // Every allowed value, zeros included, in schema order.
          counts: f.options!.map((value) => ({ value, count: groups[i].find((g) => g._id === value)?.count ?? 0 })),
        })),
      };
    }),
  );
}

// ---------- Forms ----------

/** Stored document -> what the form inputs hold. */
export function toFormValues(fields: Field[], row: Row | null): FormValues {
  const values: FormValues = {};
  for (const f of fields) {
    const v = row?.[f.name];
    if (f.kind === "boolean") values[f.name] = v === true;
    else if (v === undefined || v === null) values[f.name] = "";
    else if (f.kind === "list") values[f.name] = (v as string[]).join(", ");
    else if (f.kind === "json") values[f.name] = JSON.stringify(v, null, 2);
    else values[f.name] = String(v);
  }
  return values;
}

export type FieldErrors = Record<string, string>; // field -> message code

/**
 * Form values -> data for Mongoose. Empty inputs become null (unset), so a field can be cleared.
 * Only editable fields are read; anything else in `values` is ignored.
 */
export function fromFormValues(fields: Field[], values: FormValues) {
  const data: Record<string, unknown> = {};
  const errors: FieldErrors = {};
  for (const f of fields) {
    if (f.readOnly || !(f.name in values)) continue;
    const raw = values[f.name];
    if (f.kind === "boolean") {
      data[f.name] = raw === true || raw === "true";
      continue;
    }
    const s = typeof raw === "string" ? raw.trim() : "";
    if (!s) {
      data[f.name] = f.kind === "list" ? [] : f.kind === "string" || f.kind === "text" ? "" : null;
      continue;
    }
    switch (f.kind) {
      case "number":
        if (Number.isFinite(Number(s))) data[f.name] = Number(s);
        else errors[f.name] = "not_a_number";
        break;
      case "date":
        if (!Number.isNaN(Date.parse(s))) data[f.name] = new Date(s);
        else errors[f.name] = "not_a_date";
        break;
      case "objectId":
        if (isId(s)) data[f.name] = s;
        else errors[f.name] = "not_an_id";
        break;
      case "enum":
        if (f.options!.includes(s)) data[f.name] = s;
        else errors[f.name] = "not_an_option";
        break;
      case "list":
        data[f.name] = s.split(/[,\n]/).map((x) => x.trim()).filter(Boolean);
        break;
      case "json":
        try {
          data[f.name] = JSON.parse(s);
        } catch {
          errors[f.name] = "invalid_json";
        }
        break;
      default:
        data[f.name] = typeof raw === "string" ? raw : "";
    }
  }
  const password = values[PASSWORD_FIELD];
  return { data, errors, password: typeof password === "string" ? password : "" };
}
