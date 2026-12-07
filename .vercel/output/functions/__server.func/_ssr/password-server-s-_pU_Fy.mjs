import { o as __toESM } from "../_runtime.mjs";
import { t as __exportAll } from "./rolldown-runtime-D7D4PA-g.mjs";
import { t as codeFailure } from "./access-policy-CzhOAdQH.mjs";
import { t as passwordProblem } from "./password-rules-BZc6sMRP.mjs";
import { n as seal, t as open } from "./secret-box.server-e0yx-AYX.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/password-server-s-_pU_Fy.js
var password_server_exports = /* @__PURE__ */ __exportAll({
	applyMailedCode: () => applyMailedCode,
	confirmOwnCode: () => confirmOwnCode,
	issueParentLogin: () => issueParentLogin,
	listMails: () => listMails,
	listPeople: () => listPeople,
	mailConfirmState: () => mailConfirmState,
	publicOrigin: () => publicOrigin,
	readMailLink: () => readMailLink,
	requestByEmail: () => requestByEmail,
	resendOwnCode: () => resendOwnCode,
	resetWithToken: () => resetWithToken,
	sendConfirmCode: () => sendConfirmCode,
	sendPlatformWelcome: () => sendPlatformWelcome,
	sendSchoolMail: () => sendSchoolMail,
	welcomeSubject: () => welcomeSubject,
	wipeAndMail: () => wipeAndMail,
	writeMailLink: () => writeMailLink
});
function mailText(name, link, wiped, code) {
	const who = name || "daar";
	const reason = wiped ? "Een beheerder heeft je wachtwoord op Klopt gewist. Het oude wachtwoord werkt niet meer." : "Je vroeg een nieuw wachtwoord voor Klopt. Tot je een nieuw kiest, blijft het oude werken.";
	return {
		subject: wiped ? "Kies een nieuw wachtwoord voor Klopt" : "Wachtwoord herstellen voor Klopt",
		text: `Dag ${who}\n\n${reason}\n\nJe code: ${code}\n\nKies zelf een wachtwoord op Klopt en vul daar deze code in. Of gebruik deze knop:\n${link}\n\nDe code en de knop werken 48 uur en één keer. Daarna meld je aan met het nieuwe wachtwoord.\n\nInstituut Heilig Hart`,
		html: `<p>Dag ${who.replace(/[&<>"]/g, (char) => {
			if (char === "&") return "&amp;";
			if (char === "<") return "&lt;";
			if (char === ">") return "&gt;";
			return "&quot;";
		})}</p><p>${reason}</p><p>Je code: <strong style="font-size:20px;letter-spacing:0.2em">${code}</strong></p><p>Kies zelf een wachtwoord op Klopt en vul daar deze code in.</p><p><a href="${link}" style="display:inline-block;background:#327E9E;color:#ffffff;padding:12px 18px;border-radius:12px;text-decoration:none;font-weight:600">Nieuw wachtwoord kiezen</a></p><p>De code en de knop werken 48 uur en één keer. Daarna meld je aan met het nieuwe wachtwoord.</p><p>Instituut Heilig Hart</p>`
	};
}
function assertPassword(value) {
	const problem = passwordProblem(value);
	if (problem) throw new Error(problem);
}
function publicOrigin() {
	return (process.env.PUBLIC_ORIGIN || "https://heilighartkalmthoutklopt.grok.me").trim().replace(/\/+$/, "") || "https://heilighartkalmthoutklopt.grok.me";
}
async function originOf() {
	return publicOrigin();
}
async function hashOf(password) {
	const { hashPassword } = await import("./crypto-B1LfgG9R.mjs").then((n) => n.t).then((n) => n.t);
	return hashPassword(password);
}
async function configOf(sql) {
	const row = (await sql`
    select host, port, username, password, from_address from mail_link where id = 'school'
  `)[0];
	const host = row?.host?.trim() || process.env.SMTP_HOST?.trim() || "";
	const port = Number(row?.port || process.env.SMTP_PORT || 587);
	const user = row?.username?.trim() || process.env.SMTP_USER?.trim() || "";
	const pass = row?.password ? open(row.password) : process.env.SMTP_PASS || "";
	const from = row?.from_address?.trim() || process.env.SMTP_FROM?.trim() || user || "noreply@klopt.school";
	return {
		host,
		port: Number.isFinite(port) && port > 0 ? port : 587,
		user,
		pass,
		from
	};
}
async function sendSchoolMail(sql, to, copy) {
	const sent = await trySend(sql, to, copy);
	await sql`
    insert into outbound_mail (id, reset_id, to_email, subject, body, link, status, detail)
    values (${crypto.randomUUID()}, '', ${to}, ${copy.subject}, ${copy.text}, '', ${sent.status}, ${sent.detail})
  `;
	return sent;
}
async function trySend(sql, to, copy) {
	const mail = await configOf(sql);
	if (!mail.host) return {
		status: "queued",
		detail: "Nog geen mailserver."
	};
	try {
		const nodemailer = await import("../_libs/nodemailer.mjs").then((n) => /* @__PURE__ */ __toESM(n.t()));
		const createTransport = nodemailer.createTransport ?? nodemailer.default?.createTransport;
		if (!createTransport) throw new Error("De mailserver is niet beschikbaar.");
		await createTransport({
			host: mail.host,
			port: mail.port,
			secure: mail.port === 465,
			auth: mail.user ? {
				user: mail.user,
				pass: mail.pass
			} : void 0
		}).sendMail({
			from: mail.from,
			to,
			subject: copy.subject,
			text: copy.text,
			html: copy.html
		});
		return {
			status: "sent",
			detail: ""
		};
	} catch (caught) {
		const raw = caught instanceof Error ? caught.message : "Versturen lukte niet.";
		return {
			status: "queued",
			detail: (mail.pass ? raw.replaceAll(mail.pass, "••••") : raw).slice(0, 180)
		};
	}
}
async function issue(sql, email, name, wiped) {
	const { createHash, randomBytes, randomInt } = await import("node:crypto");
	const token = randomBytes(32).toString("base64url");
	const tokenHash = createHash("sha256").update(token).digest("hex");
	let code = "";
	for (let index = 0; index < 6; index += 1) code += String(randomInt(10));
	const codeHash = createHash("sha256").update(code).digest("hex");
	await sql`update password_resets set used_at = now() where lower(email) = ${email} and used_at is null`;
	const id = crypto.randomUUID();
	await sql`
    insert into password_resets (id, email, token_hash, code_hash, expires_at, attempts)
    values (${id}, ${email}, ${tokenHash}, ${codeHash}, ${new Date(Date.now() + 1728e5)}, 0)
  `;
	const link = `${await originOf()}/login?token=${encodeURIComponent(token)}`;
	const copy = mailText(name, link, wiped, code);
	const sent = await trySend(sql, email, copy);
	const storedBody = sent.status === "sent" ? "De code en de knop zitten in de mail." : copy.text.replace(link, "De knop zit niet in deze weergave.");
	const storedLink = sent.status === "sent" ? "" : code;
	await sql`
    insert into outbound_mail (id, reset_id, to_email, subject, body, link, status, detail)
    values (${crypto.randomUUID()}, ${id}, ${email}, ${copy.subject}, ${storedBody}, ${storedLink}, ${sent.status}, ${sent.detail})
  `;
	const note = sent.status === "sent" ? `De mail is verstuurd naar ${email}. De code staat alleen in die mail.` : `De mail is niet vertrokken. De code staat hier. Geef hem alleen aan ${email}, en koppel de mailserver.`;
	return {
		to: email,
		subject: copy.subject,
		text: storedBody,
		link: storedLink,
		status: sent.status,
		note: sent.detail ? `${note} ${sent.detail}` : note
	};
}
async function ensureUser(sql, email, name) {
	const existing = await sql`select id from "user" where lower(email) = ${email} limit 1`;
	if (existing[0]) return existing[0].id;
	const id = crypto.randomUUID();
	await sql`
    insert into "user" ("id", "name", "email", "emailVerified", "createdAt", "updatedAt")
    values (${id}, ${name}, ${email}, true, now(), now())
  `;
	return id;
}
async function lockPassword(sql, userId) {
	const { randomBytes } = await import("node:crypto");
	const hash = await hashOf(randomBytes(48).toString("hex"));
	const existing = await sql`
    select id from "account" where "userId" = ${userId} and "providerId" = 'credential' limit 1
  `;
	if (existing[0]) {
		await sql`update "account" set password = ${hash}, "updatedAt" = now() where id = ${existing[0].id}`;
		return;
	}
	await sql`
    insert into "account" ("id", "accountId", "providerId", "userId", password, "createdAt", "updatedAt")
    values (${crypto.randomUUID()}, ${userId}, 'credential', ${userId}, ${hash}, now(), now())
  `;
}
async function linkPeople(sql, userId, email) {
	await sql`
    update students set user_id = ${userId}
    where lower(email) = ${email} and (user_id is null or user_id = ${userId})
  `;
	await sql`
    update teachers set user_id = ${userId}
    where lower(email) = ${email} and (user_id is null or user_id = ${userId})
  `;
	await sql`
    update guardians set user_id = ${userId}
    where lower(email) = ${email} and (user_id is null or user_id = ${userId})
  `;
}
async function findPerson(sql, kind, id) {
	if (kind === "student") {
		const row = (await sql`
      select first_name, last_name, email from students where id = ${id} limit 1
    `)[0];
		return row ? {
			name: `${row.first_name} ${row.last_name}`.trim(),
			email: row.email.trim().toLowerCase()
		} : null;
	}
	if (kind === "teacher") {
		const row = (await sql`
      select first_name, last_name, email from teachers where id = ${id} limit 1
    `)[0];
		return row ? {
			name: `${row.first_name} ${row.last_name}`.trim(),
			email: row.email.trim().toLowerCase()
		} : null;
	}
	const row = (await sql`select name, email from guardians where id = ${id} limit 1`)[0];
	return row ? {
		name: row.name.trim(),
		email: row.email.trim().toLowerCase()
	} : null;
}
async function wipeAndMail(sql, actorId, kind, id) {
	const person = await findPerson(sql, kind, id);
	if (!person) throw new Error("Die persoon staat niet meer in de administratie.");
	if (!person.email.includes("@")) throw new Error("Er is geen e-mailadres. Vul dat eerst in bij de administratie.");
	const userId = await ensureUser(sql, person.email, person.name);
	if (userId === actorId) throw new Error("Je eigen wachtwoord wijzig je in je profiel. Wissen is voor iemand anders.");
	await lockPassword(sql, userId);
	await sql`delete from "session" where "userId" = ${userId}`;
	await sql`delete from mail_confirms where email = ${person.email}`;
	await linkPeople(sql, userId, person.email);
	const sent = await issue(sql, person.email, person.name, true);
	const { recordAudit } = await import("./log-BGFVQZg7.mjs");
	await recordAudit(sql, {
		actorId,
		area: "wachtwoord",
		action: "gewist",
		target: person.name,
		detail: sent.status === "sent" ? `mail naar ${person.email}` : `knop getoond, mail niet vertrokken naar ${person.email}`
	});
	return sent;
}
async function personByEmail(sql, email) {
	const students = await sql`
    select first_name, last_name from students where lower(email) = ${email} and email <> '' limit 1
  `;
	if (students[0]) return { name: `${students[0].first_name} ${students[0].last_name}`.trim() };
	const teachers = await sql`
    select first_name, last_name from teachers where lower(email) = ${email} and email <> '' limit 1
  `;
	if (teachers[0]) return { name: `${teachers[0].first_name} ${teachers[0].last_name}`.trim() };
	const guardians = await sql`
    select name from guardians where lower(email) = ${email} and email <> '' limit 1
  `;
	if (guardians[0]) return { name: guardians[0].name.trim() };
	return null;
}
async function requestByEmail(sql, email) {
	const address = email.trim().toLowerCase();
	const person = await personByEmail(sql, address);
	let users = await sql`select id, name from "user" where lower(email) = ${address} limit 1`;
	if (!users[0]) {
		if (!person) return;
		users = await sql`select id, name from "user" where id = ${await ensureUser(sql, address, person.name || "Gebruiker")} limit 1`;
	}
	const user = users[0];
	if (!user) return;
	if (person) await linkPeople(sql, user.id, address);
	if ((await sql`
    select id from password_resets
    where lower(email) = ${address} and used_at is null and created_at > now() - interval '60 seconds'
    limit 1
  `)[0]) return;
	await issue(sql, address, user.name || "daar", false);
}
async function resetWithToken(sql, token, password) {
	assertPassword(password);
	if (token.length < 20 || token.length > 200) throw new Error("Deze knop is ongeldig.");
	const { createHash } = await import("node:crypto");
	const row = (await sql`
    select id, email from password_resets
    where token_hash = ${createHash("sha256").update(token).digest("hex")} and used_at is null and expires_at > now()
    limit 1
  `)[0];
	if (!row) throw new Error("Deze knop is verlopen of al gebruikt. Vraag de school om een nieuwe mail.");
	const user = (await sql`select id from "user" where lower(email) = ${row.email.toLowerCase()} limit 1`)[0];
	if (!user) throw new Error("Dit account bestaat niet meer.");
	const hash = await hashOf(password);
	const accounts = await sql`
    select id from "account" where "userId" = ${user.id} and "providerId" = 'credential' limit 1
  `;
	if (accounts[0]) await sql`update "account" set password = ${hash}, "updatedAt" = now() where id = ${accounts[0].id}`;
	else await sql`
      insert into "account" ("id", "accountId", "providerId", "userId", password, "createdAt", "updatedAt")
      values (${crypto.randomUUID()}, ${user.id}, 'credential', ${user.id}, ${hash}, now(), now())
    `;
	await sql`update password_resets set used_at = now() where id = ${row.id}`;
	await sql`delete from "session" where "userId" = ${user.id}`;
	await sql`update "user" set "emailVerified" = true where id = ${user.id}`;
	await sql`delete from mail_confirms where email = ${row.email.toLowerCase()}`;
	return { email: row.email };
}
async function listPeople(sql) {
	const students = await sql`
    select s.id, trim(s.first_name || ' ' || s.last_name) as name, lower(s.email) as email,
      trim(coalesce(c.name, 'geen klas') || case when s.student_number <> '' then ' · ' || s.student_number else '' end) as detail
    from students s
    left join school_classes c on c.id = s.class_id
    where s.email <> ''
  `;
	const teachers = await sql`
    select id, trim(first_name || ' ' || last_name) as name, lower(email) as email, code
    from teachers where email <> ''
  `;
	const parents = await sql`
    select g.id, g.name, lower(g.email) as email, trim(s.first_name || ' ' || s.last_name) as child
    from guardians g
    join students s on s.id = g.student_id
    where g.email <> ''
  `;
	const people = [
		...students.map((row) => ({
			kind: "student",
			id: row.id,
			name: row.name,
			email: row.email,
			detail: `Leerling · ${row.detail}`
		})),
		...teachers.map((row) => ({
			kind: "teacher",
			id: row.id,
			name: row.name,
			email: row.email,
			detail: `Leerkracht${row.code ? ` · ${row.code}` : ""}`
		})),
		...parents.map((row) => ({
			kind: "parent",
			id: row.id,
			name: row.name,
			email: row.email,
			detail: `Ouder van ${row.child}`
		}))
	];
	people.sort((a, b) => a.name.localeCompare(b.name, "nl"));
	return people.slice(0, 1e3);
}
async function listMails(sql) {
	return (await sql`
    select m.id, m.to_email, m.subject, m.body, m.link, m.status, m.detail, m.created_at,
      case
        when r.id is not null then (r.used_at is null and r.expires_at > now())
        else exists (select 1 from mail_confirms c where c.email = m.to_email and c.expires_at > now())
      end as fresh
    from outbound_mail m
    left join password_resets r on r.id = m.reset_id
    order by m.created_at desc
    limit 8
  `).map((row) => ({
		id: row.id,
		to: row.to_email,
		subject: row.subject,
		text: row.body,
		link: row.fresh && row.status !== "sent" ? row.link : "",
		status: row.status === "sent" ? "sent" : "queued",
		note: row.detail,
		createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
		fresh: Boolean(row.fresh)
	}));
}
async function readMailLink(sql) {
	const row = (await sql`
    select host, port, username, password, from_address from mail_link where id = 'school'
  `)[0];
	return {
		host: row?.host ?? "",
		port: Number(row?.port || 587),
		username: row?.username ?? "",
		from: row?.from_address ?? "",
		hasPassword: Boolean(row?.password)
	};
}
async function writeMailLink(sql, input) {
	const current = await sql`select password from mail_link where id = 'school'`;
	const kept = current[0]?.password && current[0].password.startsWith("enc1:") ? current[0].password : seal(open(current[0]?.password || ""));
	const password = input.password ? seal(input.password) : kept;
	await sql`
    insert into mail_link (id, host, port, username, password, from_address)
    values ('school', ${input.host}, ${input.port}, ${input.username}, ${password}, ${input.from})
    on conflict (id) do update set
      host = excluded.host,
      port = excluded.port,
      username = excluded.username,
      password = excluded.password,
      from_address = excluded.from_address
  `;
}
var confirmSubject = "Bevestig je schooladres op Klopt";
async function codeHashOf(code) {
	const { createHash } = await import("node:crypto");
	return createHash("sha256").update(code.replace(/\D/g, "")).digest("hex");
}
async function sameHash(left, right) {
	const { timingSafeEqual } = await import("node:crypto");
	const a = Buffer.from(left);
	const b = Buffer.from(right);
	return a.length === b.length && timingSafeEqual(a, b);
}
async function freshCode() {
	const { randomInt } = await import("node:crypto");
	let code = "";
	for (let index = 0; index < 6; index += 1) code += String(randomInt(10));
	return code;
}
function confirmCopy(name, code, origin) {
	const who = name || "daar";
	const safeName = who.replace(/[&<>"]/g, (char) => {
		if (char === "&") return "&amp;";
		if (char === "<") return "&lt;";
		if (char === ">") return "&gt;";
		return "&quot;";
	});
	const link = `${origin}/login`;
	return {
		subject: confirmSubject,
		text: `Dag ${who}\n\nJe maakte een account op Klopt. Kopieer deze code op de site:\n\n${code}\n\nOf open Klopt:\n${link}\n\nDe code werkt 48 uur. Daarna meld je aan met je wachtwoord.\n\nInstituut Heilig Hart`,
		html: `<p>Dag ${safeName}</p><p>Je maakte een account op Klopt. Kopieer deze code op de site:</p><p style="font-size:24px;letter-spacing:0.28em;font-weight:700">${code}</p><p><a href="${link}" style="display:inline-block;background:#327E9E;color:#ffffff;padding:12px 18px;border-radius:12px;text-decoration:none;font-weight:600">Naar Klopt</a></p><p>De code werkt 48 uur. Daarna meld je aan met je wachtwoord.</p><p>Instituut Heilig Hart</p>`
	};
}
/** Sends the first-login code. The code is only stored in the admin log when the mail did not leave. */
async function sendConfirmCode(sql, email, name) {
	const address = email.trim().toLowerCase();
	const code = await freshCode();
	const expires = new Date(Date.now() + 1728e5);
	await sql`
    insert into mail_confirms (email, code_hash, expires_at, attempts, created_at)
    values (${address}, ${await codeHashOf(code)}, ${expires}, 0, now())
    on conflict (email) do update set
      code_hash = excluded.code_hash,
      expires_at = excluded.expires_at,
      attempts = 0,
      created_at = now()
  `;
	const copy = confirmCopy(name, code, await originOf());
	const sent = await trySend(sql, address, copy);
	const storedBody = sent.status === "sent" ? "De code zit in de mail." : copy.text;
	const storedLink = sent.status === "sent" ? "" : code;
	await sql`
    insert into outbound_mail (id, reset_id, to_email, subject, body, link, status, detail)
    values (${crypto.randomUUID()}, ${null}, ${address}, ${copy.subject}, ${storedBody}, ${storedLink}, ${sent.status}, ${sent.detail})
  `;
}
async function mailConfirmState(sql, userId) {
	const users = await sql`
    select email, "emailVerified" as verified from "user" where id = ${userId} limit 1
  `;
	const email = users[0]?.email?.trim().toLowerCase() ?? "";
	if (!email) return {
		needed: false,
		email: "",
		mailed: true
	};
	const { ownerEmail } = await import("./owner.server-BqT7sJRg.mjs");
	if (email === ownerEmail()) {
		await sql`delete from mail_confirms where email = ${email}`;
		await sql`update "user" set "emailVerified" = true where id = ${userId}`;
		return {
			needed: false,
			email,
			mailed: true
		};
	}
	const confirmed = users[0]?.verified === true || users[0]?.verified === "t" || users[0]?.verified === "true";
	const rows = await sql`select code_hash from mail_confirms where email = ${email} and expires_at > now() limit 1`;
	if (confirmed || !rows[0]) return {
		needed: false,
		email,
		mailed: true
	};
	return {
		needed: true,
		email,
		mailed: (await sql`
    select status from outbound_mail
    where to_email = ${email} and subject = ${confirmSubject}
    order by created_at desc
    limit 1
  `)[0]?.status === "sent"
	};
}
async function takeConfirm(sql, email, code) {
	const row = (await sql`
    select code_hash, attempts from mail_confirms where email = ${email} and expires_at > now() limit 1
  `)[0];
	if (!row || !row.code_hash) throw new Error("Die code is verlopen. Vraag een nieuwe.");
	if (Number(row.attempts) >= 8) throw new Error("Te veel verkeerde codes. Vraag een nieuwe mail. Je account is niet geblokkeerd.");
	const failure = codeFailure(Number(row.attempts));
	if (!await sameHash(await codeHashOf(code), row.code_hash)) {
		if (failure.lockCode) {
			await sql`update mail_confirms set attempts = 8, code_hash = '' where email = ${email}`;
			throw new Error(failure.message);
		}
		await sql`update mail_confirms set attempts = ${Number(row.attempts) + 1} where email = ${email}`;
		throw new Error(failure.message);
	}
	await sql`delete from mail_confirms where email = ${email}`;
}
async function confirmOwnCode(sql, userId, code) {
	const email = (await sql`select email from "user" where id = ${userId} limit 1`)[0]?.email?.trim().toLowerCase() ?? "";
	if (!email) throw new Error("Account niet gevonden.");
	await takeConfirm(sql, email, code);
	await sql`update "user" set "emailVerified" = true where id = ${userId}`;
}
async function resendOwnCode(sql, userId) {
	const users = await sql`
    select email, name, "emailVerified" as verified from "user" where id = ${userId} limit 1
  `;
	const email = users[0]?.email?.trim().toLowerCase() ?? "";
	if (!email) throw new Error("Account niet gevonden.");
	const confirmed = users[0]?.verified === true || users[0]?.verified === "t" || users[0]?.verified === "true";
	const rows = await sql`select created_at from mail_confirms where email = ${email} limit 1`;
	if (!rows[0] && confirmed) throw new Error("Dit adres is al bevestigd.");
	if (rows[0]) {
		const created = new Date(rows[0].created_at).getTime();
		if (Number.isFinite(created) && Date.now() - created < 6e4) throw new Error("Wacht een minuut voor een nieuwe code.");
	}
	await sendConfirmCode(sql, email, users[0]?.name ?? "");
	return { mailed: (await mailConfirmState(sql, userId)).mailed };
}
async function writeCredential(sql, email, password) {
	const user = (await sql`select id from "user" where lower(email) = ${email} limit 1`)[0];
	if (!user) throw new Error("Dit account bestaat niet meer.");
	const hash = await hashOf(password);
	const accounts = await sql`
    select id from "account" where "userId" = ${user.id} and "providerId" = 'credential' limit 1
  `;
	if (accounts[0]) await sql`update "account" set password = ${hash}, "updatedAt" = now() where id = ${accounts[0].id}`;
	else await sql`
      insert into "account" ("id", "accountId", "providerId", "userId", password, "createdAt", "updatedAt")
      values (${crypto.randomUUID()}, ${user.id}, 'credential', ${user.id}, ${hash}, now(), now())
    `;
	await sql`update "user" set "emailVerified" = true where id = ${user.id}`;
	await sql`delete from "session" where "userId" = ${user.id}`;
}
async function temporaryPassword() {
	const { randomBytes } = await import("node:crypto");
	const letters = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
	const digits = "23456789";
	const all = letters + digits;
	return [...randomBytes(12)].map((byte, index) => {
		if (index === 0) return letters[byte % 49];
		if (index === 1) return digits[byte % 8];
		return all[byte % 57];
	}).join("");
}
function parentMail(name, email, password) {
	const who = name || "daar";
	const safe = (value) => value.replace(/[&<>"]/g, (char) => {
		if (char === "&") return "&amp;";
		if (char === "<") return "&lt;";
		if (char === ">") return "&gt;";
		return "&quot;";
	});
	return {
		subject: "Je login voor Klopt",
		text: `Dag ${who}\n\nJe kan op Klopt aanmelden als ouder.\n\nE-mail: ${email}\nTijdelijk wachtwoord: ${password}\n\nMeld je aan en kies daarna zelf een nieuw wachtwoord in je profiel.\n\nInstituut Heilig Hart`,
		html: `<p>Dag ${safe(who)}</p><p>Je kan op Klopt aanmelden als ouder.</p><p>E-mail: <strong>${safe(email)}</strong><br>Tijdelijk wachtwoord: <strong>${safe(password)}</strong></p><p>Meld je aan en kies daarna zelf een nieuw wachtwoord in je profiel.</p><p>Instituut Heilig Hart</p>`
	};
}
/** Creates the parent login when it does not exist yet. A reset replaces the password and shows it once. */
async function issueParentLogin(sql, email, name, reset, notify = true) {
	const address = email.trim().toLowerCase();
	const userId = await ensureUser(sql, address, name);
	const existing = await sql`
    select id from "account" where "userId" = ${userId} and "providerId" = 'credential' and password is not null limit 1
  `;
	await linkPeople(sql, userId, address);
	await sql`delete from mail_confirms where email = ${address}`;
	if (existing[0] && !reset) {
		await sql`update "user" set "emailVerified" = true where id = ${userId}`;
		return {
			password: "",
			fresh: false,
			mailed: false
		};
	}
	const password = await temporaryPassword();
	await writeCredential(sql, address, password);
	if (!existing[0]) await sql`update "user" set name = ${name} where id = ${userId}`;
	if (!notify) return {
		password,
		fresh: true,
		mailed: false
	};
	const copy = parentMail(name, address, password);
	const sent = await trySend(sql, address, copy);
	await sql`
    insert into outbound_mail (id, reset_id, to_email, subject, body, link, status, detail)
    values (${crypto.randomUUID()}, '', ${address}, ${copy.subject}, ${"Tijdelijk ouderwachtwoord aangemaakt. Het wachtwoord staat niet in dit log."}, '', ${sent.status}, ${sent.detail})
  `;
	return {
		password,
		fresh: true,
		mailed: sent.status === "sent"
	};
}
var welcomeSubject = "Welkom op Klopt";
function welcomeCopy(input, origin) {
	const who = input.name || "daar";
	const school = input.schoolName || "De school";
	const kids = input.children.length > 0 ? input.children.join(", ") : "je kind";
	const safe = (value) => value.replace(/[&<>"]/g, (char) => {
		if (char === "&") return "&amp;";
		if (char === "<") return "&lt;";
		if (char === ">") return "&gt;";
		return "&quot;";
	});
	const login = input.password ? `E-mail: ${input.email}\nTijdelijk wachtwoord: ${input.password}\n\nMeld je aan en kies daarna zelf een nieuw wachtwoord in je profiel.` : `E-mail: ${input.email}\nJe meldt aan met het wachtwoord dat je al hebt. Vergeten? Vraag op het aanmeldscherm een nieuw wachtwoord.`;
	const loginHtml = input.password ? `<p>E-mail: <strong>${safe(input.email)}</strong><br>Tijdelijk wachtwoord: <strong>${safe(input.password)}</strong></p><p>Meld je aan en kies daarna zelf een nieuw wachtwoord in je profiel.</p>` : `<p>E-mail: <strong>${safe(input.email)}</strong></p><p>Je meldt aan met het wachtwoord dat je al hebt. Vergeten? Vraag op het aanmeldscherm een nieuw wachtwoord.</p>`;
	return {
		subject: welcomeSubject,
		text: `Dag ${who}\n\n${school} gebruikt Klopt. Daarmee volg je ${kids}.\n\nJe kan er de agenda, taken en toetsen zien, punten en het rapport bekijken, een afwezigheid melden, berichten lezen en een uur voor oudercontact kiezen.\n\nAanmelden: ${origin}/login\n${login}\n\nVragen? Het secretariaat helpt je verder.\n\n${school}`,
		html: `<p>Dag ${safe(who)}</p><p>${safe(school)} gebruikt Klopt. Daarmee volg je ${safe(kids)}.</p><p>Je kan er de agenda, taken en toetsen zien, punten en het rapport bekijken, een afwezigheid melden, berichten lezen en een uur voor oudercontact kiezen.</p><p><a href="${safe(origin)}/login">Aanmelden op Klopt</a></p>${loginHtml}<p>Vragen? Het secretariaat helpt je verder.</p><p>${safe(school)}</p>`
	};
}
/** One welcome per parent. The stored log never contains the password. */
async function sendPlatformWelcome(sql, input) {
	const copy = welcomeCopy(input, await originOf());
	const sent = await trySend(sql, input.email, copy);
	const stored = input.password ? "Welkomstmail met een tijdelijk wachtwoord. Het wachtwoord staat niet in dit log." : "Welkomstmail over Klopt, zonder wachtwoord.";
	await sql`
    insert into outbound_mail (id, reset_id, to_email, subject, body, link, status, detail)
    values (${crypto.randomUUID()}, '', ${input.email}, ${copy.subject}, ${stored}, '', ${sent.status}, ${sent.detail})
  `;
	return sent.status === "sent";
}
async function takeResetCode(sql, email, code) {
	const row = (await sql`
    select id, code_hash, attempts from password_resets
    where lower(email) = ${email} and used_at is null and expires_at > now() and code_hash <> ''
    order by created_at desc
    limit 1
  `)[0];
	if (!row || !row.code_hash) throw new Error("Die code is verlopen of al gebruikt. Vraag de school om een nieuwe mail. Je account is niet geblokkeerd.");
	const failure = codeFailure(Number(row.attempts));
	if (Number(row.attempts) >= 8) throw new Error(failure.message);
	if (!await sameHash(await codeHashOf(code), row.code_hash)) {
		if (failure.lockCode) {
			await sql`update password_resets set attempts = 8, used_at = now(), code_hash = '' where id = ${row.id}`;
			throw new Error(failure.message);
		}
		await sql`update password_resets set attempts = ${Number(row.attempts) + 1} where id = ${row.id}`;
		throw new Error(failure.message);
	}
	await sql`update password_resets set used_at = now() where id = ${row.id}`;
}
/** Code from the mailbox plus a new password. Replaces a password that someone else may have chosen. */
async function applyMailedCode(sql, email, code, password) {
	assertPassword(password);
	const address = email.trim().toLowerCase();
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) throw new Error("Vul een geldig schooladres in.");
	if ((await sql`select email from mail_confirms where email = ${address} and expires_at > now() limit 1`)[0]) {
		await takeConfirm(sql, address, code);
		await writeCredential(sql, address, password);
		return { email: address };
	}
	await takeResetCode(sql, address, code);
	await writeCredential(sql, address, password);
	return { email: address };
}
//#endregion
export { publicOrigin as n, sendSchoolMail as r, password_server_exports as t };
