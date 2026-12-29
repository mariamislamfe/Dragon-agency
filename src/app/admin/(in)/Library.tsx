"use client";

import { useRouter } from "next/navigation";
import { useOptimistic, useRef, useState, useTransition } from "react";
import { ar, arCount } from "@/lib/ar";
import { forPage, inRow, mostWatched, rowOrder, type HomeTab, type Photo, type Reel, type Row } from "@/lib/reels";
import { addLink, addUploaded, arrange, deletePhoto, deleteVideo, editPhoto, editVideo, type VideoPatch } from "../actions";
import s from "../admin.module.css";

type B = { slug: string; ar: string; logo?: string; road?: boolean };
type Place = "hero" | "back" | HomeTab;
type Show = Place | "all";
const HOME: { key: HomeTab; label: string }[] = [
  { key: "top", label: "الأعلى مشاهدة" },
  { key: "offers", label: "العروض" },
  { key: "openings", label: "الافتتاحات" },
];
/** The places on the home page; every video can be picked for each */
const SHOW: { key: Show; label: string }[] = [
  { key: "hero", label: "الهيرو" },
  { key: "top", label: "الأعلى مشاهدة" },
  { key: "offers", label: "العروض" },
  { key: "openings", label: "الافتتاحات" },
  { key: "back", label: "خلفية الـ ٤ براندات" },
  { key: "all", label: "تعديل الفيديوهات" },
];
const hidden = (r: Reel) => !r.hero && !r.page && !r.home.length;

export default function Library({ reels, photos, brands, local }: { reels: Reel[]; photos: Photo[]; brands: B[]; local: boolean }) {
  const [brand, setBrand] = useState("");
  const [show, setShow] = useState<Show>("hero");
  const [said, setSaid] = useState<{ bad?: boolean; text: string }>({ text: "" });
  const [busy, start] = useTransition();

  const [vids, patchV] = useOptimistic(reels, (l: Reel[], p: { id: string; gone?: boolean } & Partial<Reel>) => (p.gone ? l.filter((r) => r.id !== p.id) : l.map((r) => (r.id === p.id ? { ...r, ...p } : r))));
  const [pics, patchP] = useOptimistic(photos, (l: Photo[], p: { id: string; gone?: boolean } & Partial<Photo>) => (p.gone ? l.filter((r) => r.id !== p.id) : l.map((r) => (r.id === p.id ? { ...r, ...p } : r))));

  const run = (now: () => void, job: () => Promise<{ error?: string; ok?: string }>) =>
    start(async () => {
      now();
      setSaid({ text: "بيتحفظ…" });
      try {
        const r = await job();
        setSaid(r.error ? { bad: true, text: r.error } : { text: r.ok ?? "اتحفظ" });
      } catch {
        setSaid({ bad: true, text: "مفيش اتصال، التعديل متحفظش." });
      }
    });

  const saveV = (id: string, p: VideoPatch) => {
    const { first, views, back, ...rest } = p;
    run(() => patchV({ id, ...rest, ...(views !== undefined && { views: views ?? undefined }), ...(first && { order: -1e9 }), ...(back !== undefined && { back: back === "first" ? -1e9 : back ? 1e9 : null }) }), () => editVideo(id, p));
  };

  const name = (slug: string) => brands.find((b) => b.slug === slug)?.ar ?? slug;

  return (
    <>
      <ul className={s.brands} aria-label="البراندات">
        {[{ slug: "", ar: "كل البراندات", logo: undefined } as B, ...brands].map((b) => (
          <li key={b.slug}>
            <button type="button" aria-pressed={brand === b.slug} onClick={() => setBrand(b.slug)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {b.logo && <img src={b.logo} alt="" width={36} height={36} />}
              {b.ar}
              <small>{ar(vids.filter((r) => !b.slug || r.brand === b.slug).length)}</small>
            </button>
          </li>
        ))}
      </ul>

      {brand ? (
        <BrandPage
          key={brand}
          slug={brand}
          name={name(brand)}
          vids={vids.filter((r) => r.brand === brand)}
          pics={pics.filter((p) => p.brand === brand)}
          local={local}
          saveV={saveV}
          removeV={(id) => run(() => patchV({ id, gone: true }), () => deleteVideo(id))}
          saveP={(id, p) => run(() => patchP({ id, ...p }), () => editPhoto(id, p))}
          removeP={(id) => run(() => patchP({ id, gone: true }), () => deletePhoto(id))}
          sortV={(row, ids) => run(() => ids.forEach((id, i) => patchV({ id, [rowOrder(row)]: i })), () => arrange(brand, row, ids))}
          sortP={(ids) => run(() => ids.forEach((id, i) => patchP({ id, order: i })), () => arrange(brand, "photos", ids))}
        />
      ) : (
        <>
          <p className={s.hint}>هنا الصفحة الرئيسية. اختار القسم، ودوس على أي فيديو عشان يظهر فيه أو يتشال منه. ولصفحة مطعم معيّن دوس على اسمه من فوق.</p>
          <div className={s.tools}>
            <div role="group" aria-label="القسم" className={s.seg}>
              {SHOW.map((x) => (
                <button key={x.key} type="button" aria-pressed={show === x.key} onClick={() => setShow(x.key)}>{x.label}</button>
              ))}
            </div>
          </div>
          {show === "all" ? (
            <ul className={s.videos}>
              {vids.map((r) => (
                <VideoRow key={r.id} r={r} name={name(r.brand)} save={(p) => saveV(r.id, p)} remove={() => run(() => patchV({ id: r.id, gone: true }), () => deleteVideo(r.id))} />
              ))}
            </ul>
          ) : (
            <Picker key={show} place={show} label={SHOW.find((x) => x.key === show)!.label} vids={vids} brands={brands} name={name} saveV={saveV} />
          )}
        </>
      )}

      <p role="status" className={`${s.toast} ${said.bad ? s.bad : ""}`} data-on={said.text ? "" : undefined} data-busy={busy ? "" : undefined}>{said.text}</p>
    </>
  );
}

/** All the videos, the ones shown in this place first; a tap puts one in or takes it out */
function Picker({ place, label, vids, brands, name, saveV }: { place: Place; label: string; vids: Reel[]; brands: B[]; name: (slug: string) => string; saveV: (id: string, p: VideoPatch) => void }) {
  // the backgrounds are one brand at a time
  const some = brands.filter((b) => (place !== "back" || b.road) && vids.some((r) => r.brand === b.slug));
  const [only, setOnly] = useState(place === "back" ? (some[0]?.slug ?? "") : "");
  const on = (r: Reel) => (place === "hero" ? r.hero : place === "back" ? r.back != null : r.home.includes(place));
  const flip = (r: Reel) => saveV(r.id, place === "hero" ? { hero: !r.hero } : place === "back" ? { back: !on(r) } : { home: on(r) ? r.home.filter((x) => x !== place) : [...r.home, place] });
  const list = vids.filter((r) => !only || r.brand === only);
  const views = (a: Reel, b: Reel) => (b.views ?? 0) - (a.views ?? 0);
  const chosen = place === "top" ? mostWatched(list.filter(on)) : list.filter(on).sort((a, b) => (place === "hero" ? 0 : place === "back" ? a.back! - b.back! : a.order - b.order) || views(a, b));
  const rest = list.filter((r) => !on(r)).sort(views);
  const tile = (r: Reel) => (
    <li key={r.id} data-on={on(r) ? "" : undefined}>
      <button type="button" aria-pressed={on(r)} onClick={() => flip(r)} className={s.tile}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={r.thumb} alt="" width={180} height={320} loading="lazy" />
        <i aria-hidden="true">{on(r) ? "✓" : "+"}</i>
        <b>{r.title}</b>
        <small>{name(r.brand)}{r.views ? `، ${arCount(r.views)}` : ""}</small>
      </button>
      {place === "back" && on(r) && (
        <label className={s.from}>
          من الثانية
          <input key={r.backFrom ?? 0} type="number" inputMode="numeric" min={0} max={Math.floor(r.dur ?? 600)} defaultValue={r.backFrom ?? 0} onBlur={(e) => +e.target.value !== (r.backFrom ?? 0) && saveV(r.id, { backFrom: Math.max(0, Math.floor(+e.target.value || 0)) })} />
        </label>
      )}
      {place !== "hero" && place !== "top" && on(r) && <button type="button" className={s.quiet} onClick={() => saveV(r.id, place === "back" ? { back: "first" } : { first: true })}>خليه الأول</button>}
    </li>
  );
  return (
    <div className={s.page}>
      <label className={`${s.pick} ${s.only}`}>
        فيديوهات مين؟
        <select value={only} onChange={(e) => setOnly(e.target.value)}>
          {place !== "back" && <option value="">كل المطاعم</option>}
          {some.map((b) => (
            <option key={b.slug} value={b.slug}>{b.ar}</option>
          ))}
        </select>
      </label>
      {place === "back" && <p className={s.hint}>أول ٤ فيديوهات بيتحركوا ورا البراند على الكمبيوتر، والأول بس على الموبايل. من كل فيديو بيتعرض ٤ ثواني، فاكتب الثانية اللي الأكل باين فيها.</p>}
      {place === "top" && <p className={s.hint}>بيترتبوا لوحدهم من الأعلى للأقل. لو فيديو من غير مشاهدات، اكتبها من «تعديل» في صفحة المطعم.</p>}
      <section>
        <h2>ظاهر في {label} <small>{ar(chosen.length)}</small></h2>
        {chosen.length ? <ul className={s.tiles}>{chosen.map(tile)}</ul> : <p className={s.hint}>لسه مفيش حاجة. دوس على فيديو من تحت.</p>}
      </section>
      <section>
        <h2>باقي الفيديوهات <small>{ar(rest.length)}</small></h2>
        {rest.length ? <ul className={s.tiles}>{rest.map(tile)}</ul> : <p className={s.hint}>كل الفيديوهات ظاهرة.</p>}
      </section>
    </div>
  );
}

function Check({ on, label, set }: { on: boolean; label: string; set: (v: boolean) => void }) {
  return (
    <label className={s.check}>
      <input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} />
      {label}
    </label>
  );
}

function Remove({ what, go }: { what: string; go: () => void }) {
  const [sure, setSure] = useState(false);
  return sure ? (
    <span className={s.sure}>
      <button type="button" className={s.danger} onClick={go}>أيوه، امسح</button>
      <button type="button" className={s.quiet} onClick={() => setSure(false)}>لأ</button>
    </span>
  ) : (
    <button type="button" className={s.quiet} onClick={() => setSure(true)} aria-label={`امسح ${what}`}>امسح</button>
  );
}

/** The restaurant's page as visitors see it, row by row, plus what is kept off it */
function BrandPage({ slug, name, vids, pics, local, saveV, removeV, saveP, removeP, sortV, sortP }: {
  slug: string;
  name: string;
  vids: Reel[];
  pics: Photo[];
  local: boolean;
  saveV: (id: string, p: VideoPatch) => void;
  removeV: (id: string) => void;
  saveP: (id: string, p: { alt?: string; show?: boolean }) => void;
  removeP: (id: string) => void;
  sortV: (row: Row, ids: string[]) => void;
  sortP: (ids: string[]) => void;
}) {
  const [open, setOpen] = useState("");
  const rows = { best: forPage(vids, slug, "best"), top: forPage(vids, slug, "top"), off: vids.filter((r) => !r.page) };
  const shown = pics.filter((p) => p.show).sort((a, b) => a.order - b.order);
  const off = pics.filter((p) => !p.show);

  const card = (r: Reel, list: Reel[], i: number, row?: Row) =>
    open === r.id ? (
      <li key={r.id} className={s.wide}>
        <ul className={s.videos}>
          <VideoRow r={r} name={name} save={(p) => saveV(r.id, p)} remove={() => removeV(r.id)} />
        </ul>
        <button type="button" className={s.quiet} onClick={() => setOpen("")}>قفل التعديل</button>
      </li>
    ) : (
      <li key={r.id}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={r.thumb} alt="" width={180} height={320} loading="lazy" />
        <b>{r.title}</b>
        <small>{r.views ? `${arCount(r.views)} مشاهدة` : "من غير مشاهدات"}</small>
        {row && (row === "best" || !r.views) && <Moves what={r.title} i={i} n={list.length} go={(to) => sortV(row, moved(list.map((x) => x.id), i, to))} />}
        {!inRow(r, "best") && <button type="button" className={s.quiet} onClick={() => saveV(r.id, { page: inRow(r, "top") ? "both" : "best" })}>{row ? "حطه في الأحلى كمان" : "حطه في الأحلى"}</button>}
        {!inRow(r, "top") && <button type="button" className={s.quiet} onClick={() => saveV(r.id, { page: inRow(r, "best") ? "both" : "top" })}>{row ? "حطه في الأعلى كمان" : "حطه في الأعلى مشاهدة"}</button>}
        {row && <button type="button" className={s.quiet} onClick={() => saveV(r.id, { page: r.page === "both" ? (row === "best" ? "top" : "best") : "" })}>شيله من هنا</button>}
        <button type="button" className={s.quiet} onClick={() => setOpen(r.id)}>تعديل</button>
      </li>
    );

  const photo = (p: Photo, list: Photo[], i: number) => (
    <li key={p.id}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={p.small} alt={p.alt} loading="lazy" className={s.square} />
      <input key={p.alt} defaultValue={p.alt} placeholder="اسم الصورة" aria-label="اسم الصورة" maxLength={80} onBlur={(e) => e.target.value !== p.alt && saveP(p.id, { alt: e.target.value })} />
      {p.show && <Moves what={p.alt || "الصورة"} i={i} n={list.length} go={(to) => sortP(moved(list.map((x) => x.id), i, to))} />}
      <button type="button" className={s.quiet} onClick={() => saveP(p.id, { show: !p.show })}>{p.show ? "شيلها من الصفحة" : "حطها في الصفحة"}</button>
      <Remove what="الصورة" go={() => removeP(p.id)} />
    </li>
  );

  return (
    <div className={s.page}>
      <div className={s.pageHead}>
        <h1>صفحة {name}</h1>
        <a href={`/work/${slug}`} target="_blank" className={s.quiet}>شوفها على الموقع</a>
      </div>

      <details className={s.adder}>
        <summary>ضيف فيديوهات</summary>
        <Add brand={slug} name={name} kind="videos" local={local} />
      </details>
      <details className={s.adder}>
        <summary>ضيف صور</summary>
        <Add brand={slug} name={name} kind="photos" local={local} />
      </details>

      <section>
        <h2>أحلى الفيديوهات <small>{ar(rows.best.length)}</small></h2>
        {rows.best.length ? <ol className={s.cards}>{rows.best.map((r, i) => card(r, rows.best, i, "best"))}</ol> : <p className={s.hint}>فاضي، فمش ظاهر على الموقع.</p>}
      </section>
      <section>
        <h2>الأعلى مشاهدة <small>{ar(rows.top.length)}</small></h2>
        {rows.top.length > 1 && <p className={s.hint}>بيترتبوا لوحدهم من الأعلى للأقل. لو فيديو من غير مشاهدات، دوس «تعديل» واكتبها وهو هيروح مكانه.</p>}
        {rows.top.length ? <ol className={s.cards}>{rows.top.map((r, i) => card(r, rows.top, i, "top"))}</ol> : <p className={s.hint}>فاضي، فمش ظاهر على الموقع.</p>}
      </section>
      <section>
        <h2>أحلى الصور <small>{ar(shown.length)}</small></h2>
        {shown.length ? <ol className={s.cards}>{shown.map((p, i) => photo(p, shown, i))}</ol> : <p className={s.hint}>فاضي، فمش ظاهر على الموقع.</p>}
      </section>
      {rows.off.length + off.length > 0 && (
        <section className={s.kept}>
          <h2>مش ظاهر في الصفحة <small>{ar(rows.off.length + off.length)}</small></h2>
          <ul className={s.cards}>
            {rows.off.map((r, i) => card(r, rows.off, i))}
            {off.map((p, i) => photo(p, off, i))}
          </ul>
        </section>
      )}
    </div>
  );
}

const moved = (ids: string[], from: number, to: number) => {
  const l = [...ids];
  l.splice(to, 0, ...l.splice(from, 1));
  return l;
};

/** Earlier, later, or straight to the front */
function Moves({ what, i, n, go }: { what: string; i: number; n: number; go: (to: number) => void }) {
  return (
    <div className={s.moves}>
      <button type="button" disabled={i === 0} onClick={() => go(i - 1)} aria-label={`قدّم ${what}`}>›</button>
      <button type="button" disabled={i === 0} onClick={() => go(0)}>{i === 0 ? "الأول" : "للأول"}</button>
      <button type="button" disabled={i === n - 1} onClick={() => go(i + 1)} aria-label={`أخّر ${what}`}>‹</button>
    </div>
  );
}

function VideoRow({ r, name, save, remove }: { r: Reel; name: string; save: (p: VideoPatch) => void; remove: () => void }) {
  const [play, setPlay] = useState(false);
  return (
    <li className={hidden(r) ? s.off : ""}>
      <div className={s.cover}>
        {play ? (
          <video src={r.src} poster={r.poster} controls autoPlay playsInline />
        ) : (
          <button type="button" onClick={() => setPlay(true)} aria-label={`شغّل ${r.title}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={r.thumb} alt="" width={180} height={320} loading="lazy" />
          </button>
        )}
      </div>
      <div className={s.fields}>
        <p className={s.meta}>
          {name}
          {r.views ? ` · ${arCount(r.views)} مشاهدة` : ""}
          {r.url && (
            <a href={r.url} target="_blank" rel="noopener noreferrer">افتحه</a>
          )}
        </p>
        <label>
          الاسم
          <input key={r.title} defaultValue={r.title} maxLength={80} onBlur={(e) => e.target.value.trim() && e.target.value !== r.title && save({ title: e.target.value })} />
        </label>
        <div className={s.two}>
          <label>
            المشاهدات
            <input key={r.views ?? 0} defaultValue={r.views ?? ""} type="number" min={0} dir="ltr" onBlur={(e) => Number(e.target.value || 0) !== (r.views ?? 0) && save({ views: e.target.value ? Number(e.target.value) : null })} />
          </label>
          <label>
            جملة تتكتب عليه
            <input key={r.note ?? ""} defaultValue={r.note ?? ""} maxLength={60} placeholder="جاب ١٠٠ ألف متابع لوحده" onBlur={(e) => e.target.value !== (r.note ?? "") && save({ note: e.target.value })} />
          </label>
        </div>
        <fieldset>
          <legend>يظهر فين؟</legend>
          <Check on={r.hero} label="الهيرو" set={(hero) => save({ hero })} />
          {HOME.map((h) => (
            <Check key={h.key} on={r.home.includes(h.key)} label={`الرئيسية: ${h.label}`} set={(v) => save({ home: v ? [...r.home, h.key] : r.home.filter((x) => x !== h.key) })} />
          ))}
          <label className={s.pick}>
            صفحة المطعم
            <select value={r.page} onChange={(e) => save({ page: e.target.value as Reel["page"] })}>
              <option value="best">أحلى الفيديوهات</option>
              <option value="top">الأعلى مشاهدة</option>
              <option value="both">الاتنين</option>
              <option value="">ميظهرش</option>
            </select>
          </label>
        </fieldset>
        <div className={s.rowEnd}>
          <button type="button" className={s.quiet} onClick={() => save({ first: true })}>خليه الأول في الرئيسية</button>
          <Remove what="الفيديو" go={remove} />
        </div>
      </div>
    </li>
  );
}

/** The picture as WebP, at most 2000px, before it leaves the phone */
async function shrink(file: File): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k);
    c.height = Math.round(bmp.height * k);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    return (await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/webp", 0.9))) ?? file;
  } catch {
    return file;
  }
}

/** A frame from a third of the way in, and the length */
function frame(file: File): Promise<{ cover: Blob; dur: number }> {
  return new Promise((ok, no) => {
    const v = document.createElement("video");
    const url = URL.createObjectURL(file);
    const fail = () => (URL.revokeObjectURL(url), no(new Error("الموبايل مش قادر يفتح الفيديو ده. لازم يكون MP4 عادي (H.264).")));
    const t = setTimeout(fail, 20000);
    v.muted = true;
    v.playsInline = true;
    v.preload = "auto";
    v.onerror = fail;
    v.onloadeddata = () => (v.currentTime = Math.min(v.duration / 3, 5));
    v.onseeked = () => {
      const c = document.createElement("canvas");
      const k = Math.min(1, 1080 / v.videoWidth);
      c.width = Math.round(v.videoWidth * k);
      c.height = Math.round(v.videoHeight * k);
      c.getContext("2d")!.drawImage(v, 0, 0, c.width, c.height);
      clearTimeout(t);
      c.toBlob((b) => (URL.revokeObjectURL(url), b ? ok({ cover: b, dur: v.duration }) : fail()), "image/jpeg", 0.9);
    };
    v.src = url;
  });
}

const post = async (b: Blob, extra: Record<string, string>) => {
  const f = new FormData();
  f.set("file", b, "file");
  for (const [k, v] of Object.entries(extra)) f.set(k, v);
  const r = await fetch("/api/admin/photo", { method: "POST", body: f });
  const j = await r.json().catch(() => ({ error: "الرفع منفعش، جرّب تاني." }));
  if (!r.ok || j.error) throw new Error(j.error ?? "الرفع منفعش، جرّب تاني.");
  return j;
};

function Add({ brand, name, kind, local }: { brand: string; name: string; kind: "videos" | "photos"; local: boolean }) {
  const router = useRouter();
  const [links, setLinks] = useState("");
  const [page, setPage] = useState<"best" | "top">("best");
  const [log, setLog] = useState<{ text: string; bad?: boolean }[]>([]);
  const [busy, setBusy] = useState("");
  const going = useRef(false);

  /** One at a time, each with its own result */
  async function each<T>(list: T[], label: (x: T) => string, job: (x: T) => Promise<{ error?: string } | void>) {
    if (going.current || !list.length) return [];
    going.current = true;
    setLog([]);
    const left: T[] = [];
    for (let i = 0; i < list.length; i++) {
      setBusy(`${ar(i + 1)} من ${ar(list.length)}…`);
      let error: string | undefined;
      try {
        error = (await job(list[i]))?.error;
      } catch (e) {
        error = e instanceof Error ? e.message : "حصلت مشكلة.";
      }
      if (error) left.push(list[i]);
      setLog((l) => [...l, { bad: !!error, text: `${label(list[i])}: ${error ?? "اتضاف"}` }]);
    }
    setBusy("");
    going.current = false;
    router.refresh();
    return left;
  }

  const urls = [...new Set(links.match(/https?:\/\/(?:(?!https?:\/\/)\S)+/g) ?? [])];

  async function upload(file: File) {
    const { cover, dur } = await frame(file);
    const { lighten } = await import("@/lib/lighten");
    const light = await lighten(file, (p) => setBusy(`بيتصغّر ${ar(Math.round(p * 100))}٪`));
    setBusy("بيترفع…");
    if (light.size > 60 * 1024 * 1024) return { error: "أكبر من ٦٠ ميجا." };
    const c = await post(cover, { kind: "cover" });
    let src: string;
    if (local) {
      const r = await fetch("/api/admin/video", { method: "PUT", body: light });
      const j = await r.json();
      if (!r.ok) return { error: j.error as string };
      src = j.url;
    } else {
      const { upload: send } = await import("@vercel/blob/client");
      src = (await send(`videos/u${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}.mp4`, light, { access: "public", handleUploadUrl: "/api/admin/video", contentType: "video/mp4" })).url;
    }
    return addUploaded({ brand, src, ...c, dur, title: file.name.replace(/\.[^.]+$/, ""), page });
  }

  return (
    <section className={s.add} aria-label={`إضافة لـ${name}`}>
      {kind === "videos" ? (
        <>
          <label>
            لينكات فيديوهات {name} من فيسبوك (كل لينك في سطر)
            <textarea rows={3} dir="ltr" value={links} onChange={(e) => setLinks(e.target.value)} placeholder="https://www.facebook.com/share/r/…" />
          </label>
          <div className={s.addRow}>
            <label className={s.pick}>
              يتحطوا في
              <select value={page} onChange={(e) => setPage(e.target.value as "best" | "top")}>
                <option value="best">أحلى الفيديوهات</option>
                <option value="top">الأعلى مشاهدة</option>
              </select>
            </label>
            <button type="button" className="btn btn-red" disabled={!!busy || !urls.length} onClick={async () => setLinks((await each(urls, (u) => u.slice(0, 60), (u) => addLink(brand, u, page))).join("\n"))}>
              {busy || (urls.length ? `ضيف ${ar(urls.length)}` : "ضيف اللينكات")}
            </button>
            <label className={`btn ${s.file}`} aria-disabled={!!busy}>
              أو ارفع ملف MP4
              <input type="file" accept="video/mp4" multiple disabled={!!busy} onChange={(e) => { const l = [...(e.target.files ?? [])]; e.target.value = ""; each(l, (f) => f.name, upload); }} />
            </label>
          </div>
        </>
      ) : (
        <label className={`btn btn-red ${s.file}`} aria-disabled={!!busy}>
          {busy || `ارفع صور ${name}`}
          <input type="file" accept="image/*" multiple disabled={!!busy} onChange={(e) => { const l = [...(e.target.files ?? [])]; e.target.value = ""; each(l, (f) => f.name, async (f) => post(await shrink(f), { brand })); }} />
        </label>
      )}
      {log.length > 0 && (
        <ul className={s.log} role="status">
          {log.map((l, i) => (
            <li key={i} className={l.bad ? s.bad : s.good}><bdi>{l.text}</bdi></li>
          ))}
        </ul>
      )}
    </section>
  );
}
