import { useEffect, useMemo, useState } from "react";
import {
  Layers3,
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  ExternalLink,
  RefreshCw,
  X,
  ImagePlus,
  FileText,
  CalendarDays,
  Tag,
  CheckCircle2,
} from "lucide-react";
import {
  listBlogs,
  saveBlog,
  removeBlog,
  validateImage,
  MAX_IMAGE_MB,
} from "../../services/blogs.js";

const PAGE_SIZE = 9;
const LIMITS = { title: 150, tag: 40, description: 300 };
const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-sky-500";

const fmtDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";

function Overlay({ children, onClose, wide }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className={`max-h-[92vh] w-full overflow-y-auto rounded-2xl bg-white p-6 shadow-xl ${wide ? "max-w-4xl" : "max-w-md"}`}
      >
        {children}
      </div>
    </div>
  );
}

function BlogEditor({ blog, tags, onClose, onSaved }) {
  const editing = Boolean(blog);
  const [f, setF] = useState({
    title: blog?.title || "",
    tag: blog?.tag || "",
    description: blog?.description || "",
    content: blog?.content || "",
  });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(blog?.image_url || "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useEffect(
    () => () => {
      if (file && preview) URL.revokeObjectURL(preview);
    },
    [file, preview],
  );

  const pick = (e) => {
    const picked = e.target.files?.[0];
    if (!picked) return;
    const problem = validateImage(picked);
    if (problem) {
      setError(problem);
      e.target.value = "";
      return;
    }
    setError("");
    setFile(picked);
    setPreview(URL.createObjectURL(picked));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (f.title.trim().length < 3)
      return setError("Please enter a title (at least 3 characters).");
    if (!f.tag.trim())
      return setError("Please enter a tag, for example “Dog Care”.");
    if (!f.description.trim())
      return setError("Please write a short description for the blog card.");
    if (f.content.trim().length < 20)
      return setError("The blog content is too short.");
    if (!editing && !file) return setError("Please upload a cover image.");
    setBusy(true);
    try {
      await saveBlog({
        id: blog?.id,
        ...f,
        imageFile: file,
        currentImageUrl: blog?.image_url,
      });
      onSaved(
        editing
          ? "Blog updated."
          : "Blog published. It is now live on the website.",
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Overlay onClose={onClose} wide>
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-900">
          {editing ? "Edit Blog" : "Write a New Blog"}
        </h2>
        <button
          onClick={onClose}
          aria-label="Close"
          className="rounded-full p-1 text-slate-500 hover:bg-slate-100"
        >
          <X size={20} />
        </button>
      </div>
      <form onSubmit={submit} className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-3">
          <label className="block text-sm font-medium text-slate-700">
            Title
            <input
              className={`${inputCls} mt-1 font-normal`}
              maxLength={LIMITS.title}
              value={f.title}
              onChange={set("title")}
              placeholder="e.g. 5 Tips to Keep Your Dog Healthy"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Tag
            <input
              className={`${inputCls} mt-1 font-normal`}
              list="blog-tags"
              maxLength={LIMITS.tag}
              value={f.tag}
              onChange={set("tag")}
              placeholder="e.g. Dog Care"
            />
            <datalist id="blog-tags">
              {tags.map((t) => (
                <option key={t} value={t} />
              ))}
            </datalist>
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Short description{" "}
            <span className="font-normal text-slate-400">
              ({f.description.length}/{LIMITS.description}) – shown on the blog
              card
            </span>
            <textarea
              rows={3}
              className={`${inputCls} mt-1 font-normal`}
              maxLength={LIMITS.description}
              value={f.description}
              onChange={set("description")}
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Content
            <textarea
              rows={10}
              className={`${inputCls} mt-1 font-normal leading-relaxed`}
              value={f.content}
              onChange={set("content")}
              placeholder="Write the full blog here. Press Enter for a new line or paragraph."
            />
          </label>
        </div>

        <div className="space-y-3 lg:col-span-2">
          <p className="text-sm font-medium text-slate-700">Cover image</p>
          <div className="flex h-52 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-slate-300 bg-slate-50">
            {preview ? (
              <img
                src={preview}
                alt="Cover preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-sm text-slate-400">Image preview</span>
            )}
          </div>
          <label className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            <ImagePlus size={17} /> {preview ? "Change image" : "Upload image"}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="hidden"
              onChange={pick}
            />
          </label>
          <p className="text-xs text-slate-500">
            JPG, PNG, WEBP or GIF, up to {MAX_IMAGE_MB} MB.
          </p>
          {error && (
            <p
              className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700"
              role="alert"
            >
              {error}
            </p>
          )}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              disabled={busy}
              className="flex-1 rounded-xl bg-[#0875b9] px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
            >
              {busy ? "Saving…" : editing ? "Save Changes" : "Publish Blog"}
            </button>
          </div>
        </div>
      </form>
    </Overlay>
  );
}

function BlogPreview({ blog, onClose }) {
  return (
    <Overlay onClose={onClose} wide>
      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-500">
          Preview – how readers see it
        </span>
        <button
          onClick={onClose}
          aria-label="Close"
          className="rounded-full p-1 text-slate-500 hover:bg-slate-100"
        >
          <X size={20} />
        </button>
      </div>
      <h1 className="text-3xl font-extrabold text-slate-900">{blog.title}</h1>
      <p className="mt-2 font-medium text-blue-600">{blog.tag}</p>
      {blog.image_url && (
        <img
          src={blog.image_url}
          alt=""
          className="my-5 max-h-[380px] w-full rounded-2xl object-cover"
        />
      )}
      <p className="whitespace-pre-wrap text-lg leading-relaxed text-gray-700">
        {blog.content}
      </p>
    </Overlay>
  );
}

export default function AdminContentManagement() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [tag, setTag] = useState("all");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [editor, setEditor] = useState(null); // null | "new" | blog
  const [preview, setPreview] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      setBlogs(await listBlogs());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);

  const tags = useMemo(
    () => [...new Set(blogs.map((b) => b.tag).filter(Boolean))].sort(),
    [blogs],
  );
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return blogs.filter(
      (b) =>
        (tag === "all" || b.tag === tag) &&
        (!q ||
          [b.title, b.tag, b.description].some((v) =>
            (v || "").toLowerCase().includes(q),
          )),
    );
  }, [blogs, search, tag]);

  const thisMonth = blogs.filter((b) => {
    const d = new Date(b.created_at),
      n = new Date();
    return d.getMonth() === n.getMonth() && d.getFullYear() === n.getFullYear();
  }).length;

  const saved = (msg) => {
    setEditor(null);
    setNotice(msg);
    load();
  };
  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await removeBlog(toDelete);
      setNotice("Blog deleted.");
      setToDelete(null);
      await load();
    } catch (e) {
      setError(e.message);
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1500px] space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2 text-sm font-semibold text-[#0875b9]">
            <Layers3 size={19} /> Content Management
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900">Blogs</h1>
          <p className="mt-1 text-sm text-slate-500">
            Write, edit and delete the blog posts shown on the Digital Pet
            Clinic website.
          </p>
        </div>
        <div className="flex gap-2">
          <a
            href="/Blogs"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold"
          >
            <ExternalLink size={16} /> View Blog Page
          </a>
          <button
            onClick={() => setEditor("new")}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0875b9] px-4 py-3 text-sm font-semibold text-white"
          >
            <Plus size={17} /> New Blog
          </button>
        </div>
      </div>

      {notice && (
        <div
          className="flex items-start justify-between gap-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800"
          role="status"
        >
          <span>{notice}</span>
          <button onClick={() => setNotice("")} aria-label="Dismiss">
            <X size={16} />
          </button>
        </div>
      )}
      {error && (
        <div
          className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700"
          role="alert"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          [FileText, "Total Blogs", blogs.length, "bg-sky-50 text-sky-700"],
          [
            CheckCircle2,
            "Published This Month",
            thisMonth,
            "bg-emerald-50 text-emerald-700",
          ],
          [Tag, "Topics (Tags)", tags.length, "bg-amber-50 text-amber-700"],
          [
            CalendarDays,
            "Latest Post",
            fmtDate(blogs[0]?.created_at),
            "bg-violet-50 text-violet-700",
          ],
        ].map(([Icon, label, value, tone]) => (
          <div
            key={label}
            className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm"
          >
            <span
              className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tone}`}
            >
              <Icon size={23} />
            </span>
            <div>
              <p className="text-sm text-slate-500">{label}</p>
              <strong className="text-2xl text-slate-900">{value}</strong>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 xl:flex-row">
        <div className="relative flex-1">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            size={18}
          />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setVisible(PAGE_SIZE);
            }}
            placeholder="Search by title, tag or description..."
            className="w-full rounded-full border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-sky-500"
          />
        </div>
        <select
          value={tag}
          onChange={(e) => {
            setTag(e.target.value);
            setVisible(PAGE_SIZE);
          }}
          className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
        >
          <option value="all">All Tags</option>
          {tags.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <button
          onClick={load}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />{" "}
          Refresh
        </button>
      </div>

      {loading && !blogs.length ? (
        <p className="py-16 text-center text-sm text-slate-500">
          Loading blogs…
        </p>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          {blogs.length === 0
            ? "No blogs yet. Click “New Blog” to write the first one."
            : "No blogs match your search."}
        </div>
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.slice(0, visible).map((b) => (
              <article
                key={b.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm"
              >
                {b.image_url ? (
                  <img
                    src={b.image_url}
                    alt=""
                    className="h-44 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-44 items-center justify-center bg-slate-100 text-slate-400">
                    <ImagePlus />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-4">
                  <span className="mb-2 w-fit rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700">
                    {b.tag}
                  </span>
                  <h3 className="line-clamp-2 text-lg font-bold text-slate-900">
                    {b.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-sm text-slate-600">
                    {b.description}
                  </p>
                  <p className="mt-3 text-xs text-slate-400">
                    {fmtDate(b.created_at)}
                  </p>
                  <div className="mt-auto flex gap-2 pt-4">
                    <button
                      onClick={() => setPreview(b)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700"
                    >
                      <Eye size={15} /> View
                    </button>
                    <button
                      onClick={() => setEditor(b)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-[#0875b9]"
                    >
                      <Pencil size={15} /> Edit
                    </button>
                    <button
                      onClick={() => setToDelete(b)}
                      aria-label={`Delete ${b.title}`}
                      className="rounded-xl border border-rose-100 px-3 py-2 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          {filtered.length > visible && (
            <div className="text-center">
              <button
                onClick={() => setVisible(visible + PAGE_SIZE)}
                className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700"
              >
                Show more ({filtered.length - visible} left)
              </button>
            </div>
          )}
        </>
      )}

      {editor && (
        <BlogEditor
          blog={editor === "new" ? null : editor}
          tags={tags}
          onClose={() => setEditor(null)}
          onSaved={saved}
        />
      )}
      {preview && (
        <BlogPreview blog={preview} onClose={() => setPreview(null)} />
      )}
      {toDelete && (
        <Overlay onClose={() => !deleting && setToDelete(null)}>
          <h2 className="text-lg font-bold text-slate-900">
            Delete this blog?
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            “{toDelete.title}” will be removed from the website. This cannot be
            undone.
          </p>
          <div className="mt-5 flex gap-3">
            <button
              disabled={deleting}
              onClick={() => setToDelete(null)}
              className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              disabled={deleting}
              onClick={confirmDelete}
              className="flex-1 rounded-xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
            >
              {deleting ? "Deleting…" : "Delete"}
            </button>
          </div>
        </Overlay>
      )}
    </div>
  );
}
