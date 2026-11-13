import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { createClient } from "@libsql/client";

if (process.env.WORKSPACE_SMOKE_TEST !== "true") throw new Error("Set WORKSPACE_SMOKE_TEST=true to enable this isolated workflow test.");
const databaseUrl = process.env.TURSO_DATABASE_URL || "";
if (!databaseUrl.startsWith("file:")) throw new Error("Refusing to run against a remote database. Set TURSO_DATABASE_URL to a temporary file: database.");
const base = process.env.WORKSPACE_TEST_BASE_URL || "http://localhost:3127";
const db = createClient({ url: databaseUrl });
const suffix = randomUUID().slice(0, 10);
const memberEmail = `member-${suffix}@example.test`;
const adminEmail = `admin-${suffix}@example.test`;
const password = `Test-${randomUUID()}-aA9!`;
const keepFixtures = process.env.KEEP_WORKSPACE_SMOKE_RECORDS === "true";
const memberName = `Fictional Demo Professional ${suffix}`;
const portraitBytes = process.env.WORKSPACE_QA_PORTRAIT_FILE ? await readFile(process.env.WORKSPACE_QA_PORTRAIT_FILE) : Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/mgAAAABJRU5ErkJggg==", "base64");
let memberId = ""; let adminId = ""; let applicationId = ""; let fileId = ""; let portraitFileId = ""; let storyCoverFileId = ""; let storyId = ""; let categoryId = "";

async function request(path, { method = "GET", cookie = "", body, form, redirect = "follow" } = {}) {
  const headers = {};
  if (cookie) headers.cookie = cookie;
  if (method !== "GET") headers.origin = base;
  if (body !== undefined) headers["content-type"] = "application/json";
  const response = await fetch(`${base}${path}`, { method, headers, redirect, ...(body !== undefined ? { body: JSON.stringify(body) } : {}), ...(form ? { body: form } : {}) });
  const text = await response.text();
  let data; try { data = JSON.parse(text); } catch { data = null; }
  return { response, text, data };
}
async function signUp(name, email) {
  const result = await request("/api/auth/sign-up/email", { method: "POST", body: { name, email, password, callbackURL: "/dashboard" } });
  assert.equal(result.response.status, 200, `registration failed (${result.response.status}): ${result.text}`);
  const row = await db.execute({ sql: "SELECT id FROM user WHERE email=?", args: [email] });
  assert.equal(row.rows.length, 1, "registered user was not persisted");
  return String(row.rows[0].id);
}
async function signIn(email) {
  const result = await request("/api/auth/sign-in/email", { method: "POST", body: { email, password, callbackURL: "/dashboard" } });
  assert.equal(result.response.status, 200, `sign-in failed (${result.response.status}): ${result.text}`);
  const cookieValues = result.response.headers.getSetCookie?.() || [result.response.headers.get("set-cookie") || ""];
  const cookie = cookieValues.map(value => value.split(";")[0]).filter(Boolean).join("; ");
  assert.ok(cookie, "sign-in did not return a session cookie");
  return cookie;
}
async function post(path, cookie, body, expected = 200) {
  const result = await request(path, { method: "POST", cookie, body });
  assert.equal(result.response.status, expected, `${path} expected ${expected}, received ${result.response.status}: ${result.text}`);
  return result.data;
}
try {
  const ready = await request("/api/auth/get-session");
  assert.equal(ready.response.status, 200, "auth API or local schema initialization failed");
  memberId = await signUp(memberName, memberEmail);
  const unverified = await request("/api/auth/sign-in/email", { method: "POST", body: { email: memberEmail, password, callbackURL: "/dashboard" } });
  assert.notEqual(unverified.response.status, 200, "unverified member unexpectedly signed in");
  await db.execute({ sql: "UPDATE user SET emailVerified=1 WHERE id=?", args: [memberId] });
  const memberCookie = await signIn(memberEmail);
  const intro = { fullName: memberName, designation: "Research Lead", organization: "Example Research Studio", profession: "Applied Research", city: "Lahore", contact: "", description: "Fictional demonstration record used to review the member workspace. It does not describe a real person or verified achievement." };
  let result = await request("/api/member/introduction", { method: "POST", cookie: memberCookie, body: intro });
  assert.equal(result.response.status, 200, `introduction save failed: ${result.text}`);
  await post("/api/member/workspace", memberCookie, { action: "save-portfolio", items: [{ kind: "career", title: "Research Lead", organization: "Example Research Studio", period: "2020–present", description: "Fictional example career entry demonstrating how professional history appears in the portfolio." }, { kind: "education", title: "MSc", organization: "Example Institute", period: "2018", description: "Fictional education entry included only for interface review." }] });
  const upload = new FormData();
  upload.set("file", new Blob(["%PDF-1.4\nFictional QA demonstration evidence.\n" + "Sample document content for layout review only.\n".repeat(64) + "%%EOF"], { type: "application/pdf" }), "sample-professional-portfolio.pdf");
  const uploaded = await request("/api/member/files", { method: "POST", cookie: memberCookie, form: upload });
  assert.equal(uploaded.response.status, 200, `private upload failed: ${uploaded.text}`); fileId = uploaded.data.id;
  await post("/api/member/workspace", memberCookie, { action: "submit-application", confirmation: true });
  const app = await db.execute({ sql: "SELECT id,status FROM application WHERE userId=?", args: [memberId] });
  assert.equal(String(app.rows[0]?.status), "submitted"); applicationId = String(app.rows[0].id);
  const appFile = await db.execute({ sql: "SELECT applicationId FROM private_file WHERE id=?", args: [fileId] });
  assert.equal(String(appFile.rows[0]?.applicationId), applicationId, "pre-submission evidence was not attached to the application");

  adminId = await signUp(`QA Editorial Admin ${suffix}`, adminEmail);
  await db.execute({ sql: "UPDATE user SET emailVerified=1,role='admin' WHERE id=?", args: [adminId] });
  const adminCookie = await signIn(adminEmail);
  const professionalPage = await request(`/admin/professionals?q=${encodeURIComponent(suffix)}`, { cookie: adminCookie });
  assert.equal(professionalPage.response.status, 200); assert.ok(professionalPage.text.includes(memberName), "Admin did not see the new registration");
  const reviewQueue = await request("/admin", { cookie: adminCookie });
  assert.equal(reviewQueue.response.status, 200); assert.ok(reviewQueue.text.includes(memberName), "submitted application was missing from the Admin review queue");
  const applicationList = await request(`/admin/applications?q=${encodeURIComponent(suffix)}`, { cookie: adminCookie });
  assert.equal(applicationList.response.status, 200); assert.ok(applicationList.text.includes("application record"), "application list does not describe all application states accurately"); assert.ok(applicationList.text.includes("Submitted / updated"), "application date column does not clarify its date meaning");
  const fileResponse = await request(`/api/workspace/files/${fileId}`, { cookie: adminCookie });
  assert.equal(fileResponse.response.status, 200, "Admin could not securely review uploaded evidence");
  await post("/api/admin/workspace", adminCookie, { action: "review", applicationId });
  await post("/api/admin/workspace", adminCookie, { action: "request-information", applicationId, message: "Please clarify the scope of this fictional example contribution for the demonstration record." });
  await post("/api/member/workspace", memberCookie, { action: "respond", body: "This fictional example demonstrates how a member can respond to an editorial request." });
  await post("/api/member/introduction", memberCookie, { ...intro, description: "This change must be rejected while an application is under review." }, 409);
  await post("/api/admin/workspace", adminCookie, { action: "review", applicationId });
  await post("/api/admin/workspace", adminCookie, { action: "decision", applicationId, decision: "approved", note: "QA sample approved only to exercise the local editorial workflow. This is not a real recognition decision." });
  const approvedInvite = await post("/api/admin/workspace", adminCookie, { action: "invite", userId: memberId }, 409);
  assert.ok(approvedInvite.error, "approved application was incorrectly eligible for a profile-completion invite");
  const approvedProfessional = await request(`/admin/professionals/${memberId}`, { cookie: adminCookie });
  assert.equal(approvedProfessional.response.status, 200); assert.ok(!approvedProfessional.text.includes("Invite to complete profile"), "approved professional still sees a completion invite action"); assert.ok(approvedProfessional.text.includes("Application approved"), "approved application state is not shown in the professional record");
  const portraitUpload = new FormData();
  portraitUpload.set("purpose", "profile-portrait"); portraitUpload.set("userId", memberId);
  portraitUpload.set("file", new Blob([portraitBytes], { type: "image/png" }), "fictional-qa-portrait.png");
  const portraitResult = await request("/api/admin/workspace/media", { method: "POST", cookie: adminCookie, form: portraitUpload });
  assert.equal(portraitResult.response.status, 200, `Admin portrait upload failed: ${portraitResult.text}`); portraitFileId = portraitResult.data.id;
  const deniedPortrait = await request("/api/admin/workspace/media", { method: "POST", cookie: memberCookie, form: portraitUpload });
  assert.equal(deniedPortrait.response.status, 403, "member unexpectedly received Admin media-upload access");
  const draft = await post("/api/admin/workspace", adminCookie, { action: "profile-save", userId: memberId, title: "Applied Research Lead", summary: "A fictional sample profile prepared to demonstrate the biography publishing workflow.", biography: "This fictional biography is included only for local product review. It does not describe a real person, verified work, achievement, or Who’s Who Pakistan member. The example demonstrates how career and education details can be composed for editorial review.", portraitFileId, publish: false });
  assert.ok(draft.slug);
  const preview = await request(`/admin/public-profiles/${memberId}/preview`, { cookie: adminCookie });
  assert.equal(preview.response.status, 200); assert.ok(preview.text.includes("PRIVATE EDITORIAL PREVIEW"));
  const storyCover = new FormData();
  storyCover.set("purpose", "story-cover"); storyCover.set("file", new Blob([portraitBytes], { type: "image/png" }), "fictional-story-cover.png");
  const storyCoverResult = await request("/api/admin/workspace/media", { method: "POST", cookie: adminCookie, form: storyCover });
  assert.equal(storyCoverResult.response.status, 200, `Admin story-cover upload failed: ${storyCoverResult.text}`); storyCoverFileId = storyCoverResult.data.id;
  const published = await post("/api/admin/workspace", adminCookie, { action: "profile-save", userId: memberId, title: "Applied Research Lead", summary: "A fictional sample profile prepared to demonstrate the biography publishing workflow.", biography: "This fictional biography is included only for local product review. It does not describe a real person, verified work, achievement, or Who’s Who Pakistan member. The example demonstrates how career and education details can be composed for editorial review.", portraitFileId, publish: true });
  assert.equal(published.published, true); assert.equal(published.slug, draft.slug);
  const story = await post("/api/admin/workspace", adminCookie, { action: "story-save", title: `A research journey, in context · ${suffix}`, category: "Demonstration story", summary: "A fictional editorial sample for reviewing story preparation, cover artwork, and profile links.", body: "This fictional article exists only to test the editorial workflow and public page layout. It does not describe a real person, institution, credential, or achievement. All names and details in this local QA record are illustrative and have no connection to Who’s Who Pakistan recognition decisions.", author: "Fictional editorial sample", status: "published", coverFileId: storyCoverFileId, relatedPersonSlug: published.slug });
  const storyRows = await db.execute({ sql: "SELECT id FROM editorial_story WHERE slug=?", args: [story.slug] }); storyId = String(storyRows.rows[0].id);
  await post("/api/admin/workspace", adminCookie, { action: "category-save", name: `Example QA Field ${suffix}`, description: "Fictional category created only to verify local category management." });
  const categoryRows = await db.execute({ sql: "SELECT id FROM profession_category WHERE name=?", args: [`Example QA Field ${suffix}`] }); categoryId = String(categoryRows.rows[0].id);
  const liveProfile = await request(`/people/${published.slug}`);
  assert.equal(liveProfile.response.status, 200); assert.ok(liveProfile.text.includes(memberName), "published biography did not appear on the public website");
  const memberDashboard = await request("/dashboard", { cookie: memberCookie });
  assert.equal(memberDashboard.response.status, 200); assert.ok(memberDashboard.text.includes("Your biography is published"), "member dashboard did not show published biography status"); assert.ok(memberDashboard.text.includes(`/people/${published.slug}`), "member dashboard did not link to the published biography");
  const portraitResponse = await request(`/api/public/profile-image/${portraitFileId}`);
  assert.equal(portraitResponse.response.status, 200, "approved profile portrait did not become publicly readable on publication");
  const liveStory = await request(`/stories/${story.slug}`);
  assert.equal(liveStory.response.status, 200); assert.ok(liveStory.text.includes(story.slug), "published article did not appear on public stories");
  const storyCoverResponse = await request(`/api/public/profile-image/${storyCoverFileId}`);
  assert.equal(storyCoverResponse.response.status, 200, "published story cover did not become publicly readable");
  const relatedProfile = await request(`/people/${published.slug}`);
  assert.ok(relatedProfile.text.includes(story.slug), "published story was not linked to its selected professional profile");
  const missingProfile = await request("/people/not-a-real-workflow-profile");
  assert.equal(missingProfile.response.status, 404, "unknown profile slug did not return 404");
  const customCategories = await request("/professions");
  assert.ok(customCategories.text.includes(`Example QA Field ${suffix}`), "managed category did not reach the public professions page");
  const privateFile = await request(`/api/workspace/files/${fileId}`, { cookie: memberCookie });
  assert.equal(privateFile.response.status, 200);
  const privateAdminPreview = await request(`/api/admin/workspace/media/${portraitFileId}`, { cookie: adminCookie });
  assert.equal(privateAdminPreview.response.status, 200, "Admin could not privately preview the uploaded portrait");
  const memberAdminApi = await post("/api/admin/workspace", memberCookie, { action: "review", applicationId }, 403);
  assert.ok(memberAdminApi.error, "member Admin API call was not denied");
  const adminOnly = await request("/admin", { cookie: memberCookie, redirect: "manual" });
  assert.ok(adminOnly.response.status === 307 || adminOnly.response.status === 302 || adminOnly.text.includes("/dashboard"), `member Admin route was not redirected (${adminOnly.response.status}, ${adminOnly.response.headers.get("location")||"no Location header"})`);
  const history = await db.execute({ sql: "SELECT COUNT(*) AS count FROM application_event WHERE applicationId=?", args: [applicationId] });
  assert.ok(Number(history.rows[0].count) >= 5, "application history events were not persisted");
  console.log("PASS: registration and verification gate; introduction/portfolio persistence; private evidence upload; Admin registration visibility and review queue; accurate application-list wording; review/request/response/approval; approved-member invitation guard; member published-profile status/link; locked submitted data; private Admin portrait and cover upload; portrait/cover publication access; profile-story link; draft preview; publish to public profile and story; categories; role boundary; history persistence.");
} finally {
  if (keepFixtures) {
    console.log(JSON.stringify({ localOnlyFixture: true, memberEmail, adminEmail, password, memberId, adminId, applicationId, storyId }, null, 2));
    await db.close();
  } else {
  const appRows = applicationId ? [applicationId] : memberId ? (await db.execute({ sql: "SELECT id FROM application WHERE userId=?", args: [memberId] })).rows.map(row => String(row.id)) : [];
  for (const id of appRows) {
    await db.execute({ sql: "DELETE FROM workspace_message WHERE applicationId=?", args: [id] });
    await db.execute({ sql: "DELETE FROM application_event WHERE applicationId=?", args: [id] });
  }
  if (fileId) await db.execute({ sql: "DELETE FROM private_file WHERE id=?", args: [fileId] });
  if (portraitFileId) await db.execute({ sql: "DELETE FROM private_file WHERE id=?", args: [portraitFileId] });
  if (storyCoverFileId) await db.execute({ sql: "DELETE FROM private_file WHERE id=?", args: [storyCoverFileId] });
  if (memberId) {
    await db.execute({ sql: "DELETE FROM public_profile WHERE userId=?", args: [memberId] });
    await db.execute({ sql: "DELETE FROM portfolio_item WHERE userId=?", args: [memberId] });
    await db.execute({ sql: "DELETE FROM application WHERE userId=?", args: [memberId] });
    await db.execute({ sql: "DELETE FROM member_introduction WHERE userId=?", args: [memberId] });
    await db.execute({ sql: "DELETE FROM session WHERE userId=?", args: [memberId] });
    await db.execute({ sql: "DELETE FROM account WHERE userId=?", args: [memberId] });
    await db.execute({ sql: "DELETE FROM user WHERE id=?", args: [memberId] });
    await db.execute({ sql: "DELETE FROM verification WHERE identifier LIKE ?", args: [`%${memberEmail}%`] });
  }
  if (adminId) {
    await db.execute({ sql: "DELETE FROM session WHERE userId=?", args: [adminId] });
    await db.execute({ sql: "DELETE FROM account WHERE userId=?", args: [adminId] });
    await db.execute({ sql: "DELETE FROM user WHERE id=?", args: [adminId] });
    await db.execute({ sql: "DELETE FROM verification WHERE identifier LIKE ?", args: [`%${adminEmail}%`] });
  }
  if (storyId) await db.execute({ sql: "DELETE FROM editorial_story WHERE id=?", args: [storyId] });
  if (categoryId) await db.execute({ sql: "DELETE FROM profession_category WHERE id=?", args: [categoryId] });
  await db.close();
  }
}
