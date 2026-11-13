"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";

type PublishedPerson = { slug: string; name: string };
type ExistingImage = { id: string; name: string };
type BiographyDraft = { title: string; summary: string; biography: string; portraitFileId?: string };
type StoryDraft = { id: string; title: string; category: string; summary: string; body: string; author: string; status: string; coverFileId?: string; relatedPersonSlug?: string };

function useEditorialAction() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function send(payload: Record<string, unknown>) {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/workspace", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "The change could not be saved.");
      setMessage("Saved successfully.");
      router.refresh();
      return result as { slug?: string; published?: boolean };
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Please try again.");
      return null;
    } finally {
      setBusy(false);
    }
  }

  return { send, busy, message };
}

function EditorFeedback({ children }: { children: string }) {
  return children ? <p className="workspace-feedback" role="status">{children}</p> : null;
}

export function EditorialProfileForm({
  userId,
  initial,
  images,
  hasDraft,
}: {
  userId: string;
  initial: BiographyDraft;
  images: ExistingImage[];
  hasDraft: boolean;
}) {
  const { send, busy, message } = useEditorialAction();
  const router = useRouter();
  const [values, setValues] = useState({
    title: initial.title,
    summary: initial.summary,
    biography: initial.biography,
    portraitFileId: initial.portraitFileId || "",
  });
  const [uploadBusy, setUploadBusy] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");
  const set = (key: keyof typeof values, value: string) => setValues((current) => ({ ...current, [key]: value }));
  const selectedImage = images.find((image) => image.id === values.portraitFileId);

  async function save(publish: boolean) {
    await send({ action: "profile-save", userId, ...values, portraitFileId: values.portraitFileId || null, publish });
  }

  async function uploadPortrait(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setUploadBusy(true);
    setUploadMessage("");
    const data = new FormData(form);
    data.set("purpose", "profile-portrait");
    data.set("userId", userId);
    try {
      const response = await fetch("/api/admin/workspace/media", { method: "POST", body: data });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "The portrait could not be uploaded.");
      set("portraitFileId", String(result.id));
      setUploadMessage("Portrait uploaded privately. It becomes public only when you publish the biography.");
      form.reset();
      router.refresh();
    } catch (error) {
      setUploadMessage(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setUploadBusy(false);
    }
  }

  return (
    <div className="editorial-workbench profile-editor-workbench">
      <div className="editorial-main-column">
        <header className="editorial-editor-intro">
          <p className="eyebrow">EDITORIAL PREPARATION</p>
          <h2>Prepare the public biography</h2>
          <p>Compose the approved professional record, save a private draft, then preview and publish when the biography is ready.</p>
        </header>
        <section className="workspace-section editorial-form-group" aria-labelledby="profile-heading-group">
          <header><p className="eyebrow">01 · INTRODUCTION</p><h3 id="profile-heading-group">Set the public context</h3><p>This copy appears on the public biography after publication.</p></header>
          <label>Professional headline<input required maxLength={120} value={values.title} onChange={(event) => set("title", event.target.value)} /></label>
          <label>Public summary<textarea required minLength={20} maxLength={500} rows={3} value={values.summary} onChange={(event) => set("summary", event.target.value)} /></label>
        </section>
        <section className="workspace-section editorial-form-group" aria-labelledby="biography-group-heading">
          <header><p className="eyebrow">02 · BIOGRAPHY</p><h3 id="biography-group-heading">A professional journey, in full</h3><p>Use clear paragraphs. Private account details and supporting files are never included here.</p></header>
          <label>Biography<textarea required minLength={80} maxLength={10000} rows={16} value={values.biography} onChange={(event) => set("biography", event.target.value)} /></label>
        </section>
      </div>
      <aside className="editorial-side-column">
        <section className="workspace-section profile-publish-card">
          <p className="eyebrow">PUBLICATION CHECK</p>
          <h3>Approval is not publication</h3>
          <p>Only the biography text and selected portrait will appear publicly. Member contact details and evidence remain private.</p>
          <span className="status-chip status-approved">Approved for preparation</span>
        </section>
        <section className="workspace-section">
          <p className="eyebrow">03 · PORTRAIT</p>
          <h3>Choose an editorial image</h3>
          <p>Upload a portrait or select an image already supplied by the member.</p>
          {values.portraitFileId ? (
            <div className="profile-image-preview">
              <Image src={`/api/admin/workspace/media/${values.portraitFileId}`} alt={selectedImage ? `Preview of ${selectedImage.name}` : "Selected portrait preview"} width={240} height={280} unoptimized />
              <span>{selectedImage?.name || "Selected portrait"}</span>
            </div>
          ) : (
            <div className="profile-image-preview profile-image-fallback">
              <Image src="/images/people/portrait-placeholder.svg" alt="Neutral portrait placeholder" width={160} height={190} unoptimized />
              <span>Neutral portrait placeholder</span>
            </div>
          )}
          <label>Member-supplied image<select value={values.portraitFileId} onChange={(event) => set("portraitFileId", event.target.value)}><option value="">Use the neutral illustration</option>{images.map((image) => <option key={image.id} value={image.id}>{image.name}</option>)}</select></label>
          <form className="editorial-upload-form" onSubmit={uploadPortrait}>
            <label htmlFor="admin-profile-photo">Upload or replace portrait</label>
            <input id="admin-profile-photo" name="file" type="file" accept="image/jpeg,image/png,image/webp" required />
            <button className="workspace-button workspace-button-light" disabled={uploadBusy}>{uploadBusy ? "Uploading…" : "Upload portrait"}</button>
            <EditorFeedback>{uploadMessage}</EditorFeedback>
          </form>
        </section>
        <section className="workspace-section profile-publish-card">
          <p className="eyebrow">04 · SAVE & PUBLISH</p>
          <h3>Review before going live</h3>
          {hasDraft && <Link className="workspace-text-link" href={`/admin/public-profiles/${userId}/preview`} target="_blank">Preview biography ↗</Link>}
          <div className="profile-publish-actions">
            <button type="button" className="workspace-button workspace-button-light" disabled={busy || uploadBusy} onClick={() => void save(false)}>{busy ? "Saving…" : "Save private draft"}</button>
            <button type="button" className="workspace-button" disabled={busy || uploadBusy} onClick={() => void save(true)}>{busy ? "Publishing…" : "Publish biography"}</button>
          </div>
          <EditorFeedback>{message}</EditorFeedback>
        </section>
      </aside>
    </div>
  );
}

export function EditorialStoryForm({ initial, publishedPeople }: { initial?: StoryDraft; publishedPeople: PublishedPerson[] }) {
  const { send, busy, message } = useEditorialAction();
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const coverInput = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState(initial?.status || "draft");
  const [coverFileId, setCoverFileId] = useState(initial?.coverFileId || "");
  const [uploadBusy, setUploadBusy] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");

  async function save(targetStatus: string) {
    if (!formRef.current) return;
    if (!formRef.current.reportValidity()) return;
    const fields = Object.fromEntries(new FormData(formRef.current).entries());
    setStatus(targetStatus);
    await send({ action: "story-save", ...fields, id: initial?.id, status: targetStatus, coverFileId: coverFileId || null });
  }

  async function uploadCover() {
    const file = coverInput.current?.files?.[0];
    if (!file) { setUploadMessage("Choose a cover image first."); return; }
    setUploadBusy(true);
    setUploadMessage("");
    const data = new FormData();
    data.set("file", file);
    data.set("purpose", "story-cover");
    try {
      const response = await fetch("/api/admin/workspace/media", { method: "POST", body: data });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "The cover image could not be uploaded.");
      setCoverFileId(String(result.id));
      setUploadMessage("Cover uploaded privately. It becomes public only when the story is published.");
      if (coverInput.current) coverInput.current.value = "";
      router.refresh();
    } catch (error) {
      setUploadMessage(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setUploadBusy(false);
    }
  }

  return (
    <form ref={formRef} className="editorial-workbench story-editor-workbench" onSubmit={(event) => { event.preventDefault(); void save(status); }}>
      <div className="editorial-main-column">
        <header className="editorial-editor-intro">
          <p className="eyebrow">EDITORIAL DESK · {initial ? "EDIT STORY" : "NEW STORY"}</p>
          <h2>{initial ? "Shape the story" : "Prepare a story"}</h2>
          <p>Build a considered article for the Who’s Who Pakistan editorial publication.</p>
        </header>
        <section className="workspace-section editorial-form-group" aria-labelledby="story-context-heading">
          <header><p className="eyebrow">01 · STORY CONTEXT</p><h3 id="story-context-heading">Give the piece its frame</h3><p>Title, section and short introduction guide readers into the article.</p></header>
          <label>Title<input name="title" required maxLength={180} defaultValue={initial?.title} /></label>
          <div className="form-grid">
            <label>Category<input name="category" required maxLength={80} defaultValue={initial?.category} /></label>
            <label>Byline<input name="author" required maxLength={100} defaultValue={initial?.author} /></label>
          </div>
          <label>Summary<textarea name="summary" required minLength={20} maxLength={500} rows={3} defaultValue={initial?.summary} /></label>
        </section>
        <section className="workspace-section editorial-form-group" aria-labelledby="story-body-heading">
          <header><p className="eyebrow">02 · ARTICLE</p><h3 id="story-body-heading">Write with clarity and context</h3><p>Separate paragraphs with a blank line. Article body supports up to 20,000 characters.</p></header>
          <label>Article body<textarea name="body" required minLength={80} maxLength={20000} rows={18} placeholder="Write the article in readable paragraphs…" defaultValue={initial?.body} /></label>
        </section>
      </div>
      <aside className="editorial-side-column">
        <section className="workspace-section">
          <p className="eyebrow">03 · EDITORIAL MEDIA</p>
          <h3>Story cover</h3>
          <p>Choose a cover image to give the story a clear visual identity.</p>
          <div className="story-cover-preview">
            <Image src={coverFileId ? `/api/admin/workspace/media/${coverFileId}` : "/images/stories/story-placeholder.svg"} alt={coverFileId ? "Selected story cover preview" : "Neutral story cover placeholder"} fill unoptimized sizes="(max-width: 600px) 100vw, 300px" />
            {!coverFileId && <span>Neutral editorial artwork</span>}
          </div>
          <div className="editorial-upload-form">
            <label htmlFor="story-cover-file">Upload story cover</label>
            <input ref={coverInput} id="story-cover-file" type="file" accept="image/jpeg,image/png,image/webp" />
            <button type="button" className="workspace-button workspace-button-light" disabled={uploadBusy} onClick={() => void uploadCover()}>{uploadBusy ? "Uploading…" : "Upload cover"}</button>
            {coverFileId && <button type="button" className="text-action" onClick={() => setCoverFileId("")}>Remove selected cover</button>}
            <EditorFeedback>{uploadMessage}</EditorFeedback>
          </div>
        </section>
        <section className="workspace-section">
          <p className="eyebrow">04 · RELATED PROFESSIONAL</p>
          <h3>Connect the story</h3>
          <p>Only currently published professional biographies can be linked.</p>
          <label>Related published professional<select name="relatedPersonSlug" defaultValue={initial?.relatedPersonSlug || ""}><option value="">No related profile</option>{publishedPeople.map((person) => <option key={person.slug} value={person.slug}>{person.name}</option>)}</select></label>
        </section>
        <section className="workspace-section profile-publish-card">
          <p className="eyebrow">05 · SAVE & PUBLISH</p>
          <h3>Choose the publication state</h3>
          <label>Current state<select value={status} onChange={(event) => setStatus(event.target.value)}><option value="draft">Draft · private</option><option value="published">Published · public</option></select></label>
          <div className="profile-publish-actions">
            <button type="button" className="workspace-button workspace-button-light" disabled={busy || uploadBusy} onClick={() => void save("draft")}>{busy ? "Saving…" : "Save as draft"}</button>
            <button type="button" className="workspace-button" disabled={busy || uploadBusy} onClick={() => void save("published")}>{busy ? "Publishing…" : "Publish story"}</button>
          </div>
          <EditorFeedback>{message}</EditorFeedback>
        </section>
      </aside>
      <input type="hidden" name="coverFileId" value={coverFileId} />
    </form>
  );
}
