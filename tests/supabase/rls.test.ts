import { beforeAll, describe, expect, it } from "vitest";
import { createRlsDb, type RlsDb } from "./harness";

let t: RlsDb;
let adminId: string;
let activeId: string;
let pendingId: string;
let subjectId: string;
let docId: string;

beforeAll(async () => {
  t = await createRlsDb();
  adminId = await t.signUp("admin@example.com", "Admin");
  activeId = await t.signUp("lea@example.com", "Lea");
  pendingId = await t.signUp("nouveau@example.com", "Nouveau");
  await t.admin(async () => {
    await t.db.query("update public.profiles set role = 'admin', status = 'active' where id = $1", [adminId]);
    await t.db.query("update public.profiles set status = 'active' where id = $1", [activeId]);
    subjectId = (
      await t.db.query<{ id: string }>(
        "insert into public.subjects (name, slug, color) values ('Algorithmique et Prog C', 'algo-c', '#3366ff') returning id",
      )
    ).rows[0].id;
    docId = (
      await t.db.query<{ id: string }>(
        `insert into public.documents (title, type, subject_id, file_path, mime, sha256, text, source)
         values ('Cours sur les pointeurs', 'course', $1, 'uploads/imported/pointeurs.pdf', 'application/pdf', 'abc', 'Les pointeurs en C', 'github')
         returning id`,
        [subjectId],
      )
    ).rows[0].id;
    await t.db.query("insert into storage.objects (bucket_id, name, owner) values ('files', 'uploads/imported/pointeurs.pdf', null)");
  });
}, 60_000);

describe("visiteur (anon)", () => {
  it("ne lit aucun contenu", async () => {
    await t.as(null);
    for (const table of ["documents", "exercises", "subjects", "posts", "threads", "homeworks", "profiles"]) {
      expect(await t.count(`select 1 from public.${table}`), table).toBe(0);
    }
    expect(await t.count("select 1 from storage.objects")).toBe(0);
  });

  it("ne peut rien insérer", async () => {
    await t.as(null);
    await expect(t.db.query("insert into public.subjects (name, slug) values ('x', 'x')")).rejects.toThrow();
  });
});

describe("compte en attente", () => {
  it("ne lit que son propre profil", async () => {
    await t.as(pendingId);
    expect(await t.count("select 1 from public.documents")).toBe(0);
    expect(await t.count("select 1 from storage.objects")).toBe(0);
    const r = await t.db.query<{ id: string; status: string }>("select id, status from public.profiles");
    expect(r.rows).toEqual([{ id: pendingId, status: "pending" }]);
  });

  it("ne peut pas se valider lui-même", async () => {
    await t.as(pendingId);
    const attempt = t.db.query("update public.profiles set status = 'active' where id = $1", [pendingId]);
    await attempt.then(
      (r) => expect(r.affectedRows ?? 0).toBe(0),
      (e: Error) => expect(e.message).toMatch(/administrateur|permission|denied/i),
    );
    await t.admin(async () => {
      const r = await t.db.query<{ status: string }>("select status from public.profiles where id = $1", [pendingId]);
      expect(r.rows[0].status).toBe("pending");
    });
  });
});

describe("compte actif", () => {
  it("enregistre la fin de son tutoriel, pas celle d'un autre", async () => {
    await t.as(activeId);
    await t.db.query("update public.profiles set tutorial_done_at = now() where id = $1", [activeId]);
    await t.db.query("update public.profiles set tutorial_done_at = now() where id = $1", [adminId]);
    await t.as("service");
    const r = await t.db.query<{ id: string; done: boolean }>(
      "select id, tutorial_done_at is not null as done from public.profiles where id in ($1, $2)",
      [activeId, adminId],
    );
    expect(Object.fromEntries(r.rows.map((x) => [x.id, x.done]))).toEqual({ [activeId]: true, [adminId]: false });
  });

  it("lit tous les documents et les fichiers", async () => {
    await t.as(activeId);
    expect(await t.count("select 1 from public.documents")).toBe(1);
    expect(await t.count("select 1 from storage.objects where bucket_id = 'files'")).toBe(1);
  });

  it("ne lit que sa propre progression et son propre calendrier", async () => {
    await t.admin(async () => {
      const ex = await t.db.query<{ id: string }>(
        "insert into public.exercises (document_id, number, title, statement, group_key) values ($1, 1, 'Ex 1', 'Écrire swap', 'g1') returning id",
        [docId],
      );
      await t.db.query("insert into public.progress (user_id, exercise_id, status) values ($1, $2, 'doing'), ($3, $2, 'mastered')", [
        activeId,
        ex.rows[0].id,
        adminId,
      ]);
      await t.db.query(
        "insert into public.calendar_links (user_id, encrypted_url, events) values ($1, 'x', '[]'), ($2, 'y', '[]')",
        [activeId, adminId],
      );
    });
    await t.as(activeId);
    expect(await t.count("select 1 from public.progress")).toBe(1);
    expect(await t.count("select 1 from public.calendar_links")).toBe(1);
  });

  it("ne peut pas se donner le rôle admin", async () => {
    await t.as(activeId);
    await t.db.query("update public.profiles set role = 'admin' where id = $1", [activeId]).catch(() => undefined);
    await t.admin(async () => {
      const r = await t.db.query<{ role: string }>("select role from public.profiles where id = $1", [activeId]);
      expect(r.rows[0].role).toBe("member");
    });
  });

  it("dépose un fichier seulement sous uploads/<son id>/", async () => {
    await t.as(activeId);
    await t.db.query("insert into storage.objects (bucket_id, name) values ('files', $1)", [`uploads/${activeId}/a.pdf`]);
    await expect(
      t.db.query("insert into storage.objects (bucket_id, name) values ('files', 'uploads/imported/pirate.pdf')"),
    ).rejects.toThrow();
  });

  it("la recherche trouve le document (accents ignorés) avec de quoi filtrer", async () => {
    await t.as(activeId);
    const r = await t.db.query<Record<string, unknown>>("select * from public.search('POINTEURS')");
    expect(r.rows).toContainEqual(
      expect.objectContaining({ entity: "document", id: docId, doc_type: "course", subject_id: subjectId, title: "Cours sur les pointeurs" }),
    );
    expect(r.rows[0].created_at).toBeTruthy();
  });

  it("l'extrait surligne avec <mark> et échappe le HTML du document", async () => {
    await t.admin(async () => {
      await t.db.query(
        `insert into public.documents (title, type, file_path, mime, sha256, text, source)
         values ('Piège', 'note', 'x.md', 'text/markdown', 'xss', 'malloc <script>alert(1)</script> fin', 'upload')`,
      );
    });
    await t.as(activeId);
    const r = await t.db.query<{ snippet: string }>("select snippet from public.search('malloc') where title = 'Piège'");
    expect(r.rows[0].snippet).toContain("<mark>malloc</mark>");
    expect(r.rows[0].snippet).not.toContain("<script>");
    expect(r.rows[0].snippet).toContain("&lt;script&gt;");
  });
});

describe("administrateur", () => {
  it("seul l'admin change la catégorie d'un document", async () => {
    await t.as(adminId);
    await t.db.query("update public.documents set category = 'exams' where id = $1", [docId]);
    await expect(t.db.query("update public.documents set category = 'nimporte' where id = $1", [docId])).rejects.toThrow();
    await t.as("service");
    await t.db.query("update public.documents set author_id = $1 where id = $2", [activeId, docId]);
    await t.as(activeId);
    await expect(t.db.query("update public.documents set category = 'course' where id = $1", [docId])).rejects.toThrow();
    await t.db.query("update public.documents set title = title where id = $1", [docId]); // le reste reste modifiable
    await t.as("service");
    const r = await t.db.query<{ category: string }>("select category from public.documents where id = $1", [docId]);
    expect(r.rows).toEqual([{ category: "exams" }]);
    await t.db.query("update public.documents set category = null, author_id = null where id = $1", [docId]);
  });

  it("liste les demandes en attente avec leur e-mail ; un membre ne voit rien", async () => {
    await t.as(adminId);
    const r = await t.db.query<{ name: string; email: string }>("select name, email from public.pending_requests()");
    expect(r.rows).toContainEqual({ name: "Nouveau", email: "nouveau@example.com" });
    await t.as(activeId);
    const m = await t.db.query("select * from public.pending_requests()");
    expect(m.rows).toEqual([]);
  });

  it("valide un compte en attente", async () => {
    const other = await t.signUp("autre@example.com", "Autre");
    await t.as(adminId);
    const r = await t.db.query("update public.profiles set status = 'active' where id = $1", [other]);
    expect(r.affectedRows).toBe(1);
  });
});

describe("contraintes", () => {
  it("pseudo unique sans tenir compte de la casse", async () => {
    await expect(t.signUp("lea2@example.com", "LEA")).rejects.toThrow();
  });

  it("la recherche ne renvoie rien à un visiteur", async () => {
    await t.as(null);
    const r = await t.db.query("select * from public.search('pointeurs')");
    expect(r.rows).toEqual([]);
  });

  it("créer un exercice met sa vérification en file", async () => {
    await t.admin(async () => {
      const ex = await t.db.query<{ id: string }>(
        "insert into public.exercises (document_id, number, title, statement, group_key) values ($1, 2, 'Ex 2', 'Somme', 'g2') returning id",
        [docId],
      );
      const c = await t.db.query<{ status: string }>("select status from public.exercise_checks where exercise_id = $1", [
        ex.rows[0].id,
      ]);
      expect(c.rows).toEqual([{ status: "pending" }]);
    });
  });

  it("claim_check est réservé à service_role et prend une vérification en attente", async () => {
    await t.as(activeId);
    await expect(t.db.query("select * from public.claim_check()")).rejects.toThrow();
    await t.as("service");
    const r = await t.db.query<{ status: string; attempts: number }>("select status, attempts from public.claim_check()");
    expect(r.rows[0]).toMatchObject({ status: "running", attempts: 1 });
  });
});

describe("professeurs et calendriers", () => {
  it("un compte validé relève les professeurs, sans doublon, en fusionnant les matières", async () => {
    await t.as(activeId);
    await t.db.query("select public.register_teachers($1::jsonb)", [
      JSON.stringify([{ name: "M. DUPONT JEAN", subjects: ["Maths"] }]),
    ]);
    await t.db.query("select public.register_teachers($1::jsonb)", [
      JSON.stringify([{ name: "m. dupont jean", subjects: ["Algo", "Maths"] }]),
    ]);
    const r = await t.db.query<{ name: string; subjects: string[] }>("select name, subjects from public.teachers");
    expect(r.rows).toEqual([{ name: "M. DUPONT JEAN", subjects: ["Algo", "Maths"] }]);
  });

  it("un membre renseigne un e-mail valide ; un e-mail invalide est refusé", async () => {
    await t.as(activeId);
    await t.db.query("update public.teachers set email = 'jean.dupont@ecole.fr'");
    await expect(t.db.query("update public.teachers set email = 'pas-un-mail'")).rejects.toThrow();
  });

  it("un compte en attente ne lit ni ne relève rien ; seul l'admin supprime", async () => {
    await t.as(pendingId);
    expect(await t.count("select 1 from public.teachers")).toBe(0);
    await expect(
      t.db.query("select public.register_teachers($1::jsonb)", [JSON.stringify([{ name: "Mme X", subjects: [] }])]),
    ).rejects.toThrow();
    await t.as(activeId);
    await t.db.query("delete from public.teachers");
    expect(await t.count("select 1 from public.teachers")).toBe(1);
    await t.as(adminId);
    await t.db.query("delete from public.teachers");
    expect(await t.count("select 1 from public.teachers")).toBe(0);
  });

  it("un membre peut avoir un calendrier Boostcamp et un calendrier Outlook", async () => {
    await t.as("service");
    await t.db.query(
      "insert into public.calendar_links (user_id, source, encrypted_url) values ($1, 'outlook', 'b')",
      [activeId],
    );
    await expect(
      t.db.query("insert into public.calendar_links (user_id, source, encrypted_url) values ($1, 'gmail', 'c')", [activeId]),
    ).rejects.toThrow();
    await t.as(activeId);
    expect(await t.count("select 1 from public.calendar_links")).toBe(2);
  });
});

describe("annuaire des élèves", () => {
  it("liste les comptes validés ; l'e-mail seulement pour qui l'a choisi", async () => {
    await t.as(activeId);
    await t.db.query("update public.profiles set show_email = true where id = $1", [activeId]);
    const r = await t.db.query<{ name: string; email: string | null }>("select name, email from public.directory_students()");
    expect(r.rows.map((x) => x.name)).not.toContain("Nouveau");
    expect(r.rows.find((x) => x.name === "Lea")?.email).toBe("lea@example.com");
    expect(r.rows.find((x) => x.name === "Admin")?.email).toBeNull();
  });

  it("un compte en attente ne voit personne", async () => {
    await t.as(pendingId);
    expect(await t.count("select * from public.directory_students()")).toBe(0);
  });
});

describe("professeurs masqués", () => {
  it("seul l'admin masque ; un prof masqué n'est pas recréé par le relevé", async () => {
    await t.as(activeId);
    await t.db.query("select public.register_teachers($1::jsonb)", [JSON.stringify([{ name: "Mme MASQUEE ANNE", subjects: ["A"] }])]);
    await expect(t.db.query("update public.teachers set hidden = true where name = 'Mme MASQUEE ANNE'")).rejects.toThrow();
    await t.as(adminId);
    await t.db.query("update public.teachers set hidden = true where name = 'Mme MASQUEE ANNE'");
    await t.as(activeId);
    await t.db.query("select public.register_teachers($1::jsonb)", [JSON.stringify([{ name: "Mme MASQUEE ANNE", subjects: ["B"] }])]);
    const r = await t.db.query<{ hidden: boolean }>("select hidden from public.teachers where lower(name) = 'mme masquee anne'");
    expect(r.rows).toEqual([{ hidden: true }]);
  });
});

describe("canal Telegram", () => {
  it("un document ou un devoir ajouté entre dans la file ; le site ne la lit pas", async () => {
    await t.as(activeId);
    await t.db.query(
      "insert into public.homeworks (subject_id, title, due_date) values ($1, 'Contrôle C', '2026-12-01')",
      [subjectId],
    );
    await expect(t.db.query("select * from public.channel_outbox")).rejects.toThrow();
    await t.as("service");
    const r = await t.db.query<{ kind: string }>("select kind from public.channel_outbox order by id");
    expect(r.rows.map((x) => x.kind)).toContain("homework");
    expect(r.rows.map((x) => x.kind)).toContain("document");
  });

  it("un devoir peut être un projet final ; l'onglet Contrôles n'accepte plus que des contrôles", async () => {
    await t.as(activeId);
    const r = await t.db.query<{ is_final_project: boolean }>(
      "insert into public.homeworks (subject_id, title, due_date, is_final_project) values ($1, 'Projet web', '2026-12-14', true) returning is_final_project",
      [subjectId],
    );
    expect(r.rows).toEqual([{ is_final_project: true }]);
    await expect(
      t.db.query("insert into public.exams (kind, subject_id, exam_date) values ('projet', $1, '2026-12-14')", [subjectId]),
    ).rejects.toThrow();
  });

  it("devoirs : plusieurs pièces jointes, et « fait » propre à chaque élève", async () => {
    await t.as(activeId);
    const hwId = (
      await t.db.query<{ id: string }>(
        "insert into public.homeworks (subject_id, title, due_date) values ($1, 'TD pointeurs', '2026-12-03') returning id",
        [subjectId],
      )
    ).rows[0].id;
    const add = (path: string) =>
      t.db.query("insert into public.homework_attachments (homework_id, path, name, mime, size) values ($1, $2, 'td.pdf', 'application/pdf', 5)", [hwId, path]);
    await add(`uploads/${activeId}/a.pdf`);
    await add(`uploads/${activeId}/b.pdf`);
    await expect(add(`uploads/${adminId}/c.pdf`)).rejects.toThrow();
    expect(await t.count("select 1 from public.homework_attachments where homework_id = $1", [hwId])).toBe(2);

    await t.db.query("insert into public.homework_done (homework_id) values ($1)", [hwId]);
    await expect(t.db.query("insert into public.homework_done (homework_id, user_id) values ($1, $2)", [hwId, adminId])).rejects.toThrow();
    await t.as(adminId);
    expect(await t.count("select 1 from public.homework_done")).toBe(0); // ne voit pas les coches des autres
    await t.db.query("insert into public.homework_done (homework_id) values ($1)", [hwId]);
    await t.db.query("delete from public.homework_done where homework_id = $1", [hwId]); // ne retire que la sienne
    await t.as(activeId);
    expect(await t.count("select 1 from public.homework_done where homework_id = $1", [hwId])).toBe(1);
    await t.as(pendingId);
    expect(await t.count("select 1 from public.homework_attachments")).toBe(0);

    await t.as("service");
    await t.db.query("delete from public.homeworks where id = $1", [hwId]);
    expect(await t.count("select 1 from public.homework_attachments where homework_id = $1", [hwId])).toBe(0);
    expect(await t.count("select 1 from public.homework_done where homework_id = $1", [hwId])).toBe(0);
  });
});

describe("contrôles", () => {
  it("un membre ajoute un contrôle (annoncé) ; ceux de l'emploi du temps ne se touchent pas depuis le site", async () => {
    await t.as(activeId);
    const id = (
      await t.db.query<{ id: string }>(
        "insert into public.exams (kind, subject_id, title, exam_date, start_time) values ('controle', $1, 'DS pointeurs', '2026-12-02', '09:00') returning id",
        [subjectId],
      )
    ).rows[0].id;
    await expect(
      t.db.query("insert into public.exams (source, edt_uid, subject_label, exam_date) values ('edt', 'u1', 'Maths', '2026-12-03')"),
    ).rejects.toThrow();
    await t.as("service");
    await t.db.query("insert into public.exams (source, edt_uid, subject_label, exam_date, author_id) values ('edt', 'u1', 'Maths', '2026-12-03', null)");
    const queued = await t.db.query<{ ref: string }>("select ref from public.channel_outbox where kind = 'exam'");
    expect(queued.rows.map((x) => x.ref)).toEqual([id]);
    await t.as(activeId);
    expect(await t.count("select 1 from public.exams")).toBe(2);
    await t.db.query("delete from public.exams where source = 'edt'");
    expect(await t.count("select 1 from public.exams where source = 'edt'")).toBe(1);
    await t.as(pendingId);
    expect(await t.count("select 1 from public.exams")).toBe(0);
    await t.as(adminId);
    await t.db.query("delete from public.exams where id = $1", [id]);
    expect(await t.count("select 1 from public.exams where source = 'manual'")).toBe(0);
  });

  it("pièces jointes : tout membre en joint (dans son dossier), seul l'auteur ou l'admin les retire", async () => {
    await t.as("service");
    const examId = (await t.db.query<{ id: string }>("select id from public.exams where edt_uid = 'u1'")).rows[0].id;
    await t.as(activeId);
    const add = (path: string) =>
      t.db.query("insert into public.exam_attachments (exam_id, path, name, mime, size) values ($1, $2, 'sujet.pdf', 'application/pdf', 10) returning id", [examId, path]);
    const attId = (await add(`uploads/${activeId}/abc.pdf`)).rows[0] as { id: string };
    await add(`uploads/${activeId}/def.pdf`);
    await expect(add(`uploads/${adminId}/vol.pdf`)).rejects.toThrow();
    await t.as(pendingId);
    expect(await t.count("select 1 from public.exam_attachments")).toBe(0);
    await t.as(adminId);
    expect(await t.count("select 1 from public.exam_attachments")).toBe(2);
    const other = await t.signUp("joint@example.com", "Joint");
    await t.admin(() => t.db.query("update public.profiles set status = 'active' where id = $1", [other]));
    await t.as(other);
    await t.db.query("delete from public.exam_attachments where id = $1", [attId.id]);
    expect(await t.count("select 1 from public.exam_attachments")).toBe(2);
    await t.as(activeId);
    await t.db.query("delete from public.exam_attachments where id = $1", [attId.id]);
    expect(await t.count("select 1 from public.exam_attachments")).toBe(1);
    await t.as("service");
    await t.db.query("delete from public.exams where id = $1", [examId]);
    expect(await t.count("select 1 from public.exam_attachments")).toBe(0);
  });
});

describe("délégué(e)", () => {
  it("supprime les devoirs et contrôles des autres et change la catégorie d'un document, sans pouvoir gérer les comptes", async () => {
    const delegateId = await t.signUp("deleguee.role@example.com", "DelegueRole");
    const otherId = await t.signUp("membre.role@example.com", "MembreRole");
    let hwA = "";
    let hwB = "";
    let examId = "";
    await t.admin(async () => {
      await t.db.query("update public.profiles set role = 'delegate', status = 'active' where id = $1", [delegateId]);
      await t.db.query("update public.profiles set status = 'active' where id = $1", [otherId]);
      const hw = (sql: string) => t.db.query<{ id: string }>(sql, [subjectId, activeId]).then((r) => r.rows[0].id);
      hwA = await hw("insert into public.homeworks (subject_id, title, due_date, author_id) values ($1, 'TD A', '2026-12-10', $2) returning id");
      hwB = await hw("insert into public.homeworks (subject_id, title, due_date, author_id) values ($1, 'TD B', '2026-12-11', $2) returning id");
      examId = (
        await t.db.query<{ id: string }>(
          "insert into public.exams (source, subject_id, exam_date, author_id) values ('manual', $1, '2026-12-12', $2) returning id",
          [subjectId, activeId],
        )
      ).rows[0].id;
    });
    const count = async (table: string, id: string) => {
      await t.as("service");
      return (await t.db.query(`select 1 from public.${table} where id = $1`, [id])).rows.length;
    };

    // Un simple membre ne supprime pas le devoir d'un autre.
    await t.as(otherId);
    await t.db.query("delete from public.homeworks where id = $1", [hwA]);
    expect(await count("homeworks", hwA)).toBe(1);

    await t.as(delegateId);
    await t.db.query("delete from public.homeworks where id = $1", [hwA]);
    await t.db.query("delete from public.exams where id = $1", [examId]);
    expect(await count("homeworks", hwA)).toBe(0);
    expect(await count("exams", examId)).toBe(0);
    expect(await count("homeworks", hwB)).toBe(1);

    await t.as(delegateId);
    await t.db.query("update public.documents set category = 'notes' where id = $1", [docId]);
    // Les comptes restent à l'administrateur : valider une demande ne fait rien.
    await t.db.query("update public.profiles set status = 'active' where id = $1", [pendingId]).catch(() => undefined);
    await t.as("service");
    expect((await t.db.query<{ status: string }>("select status from public.profiles where id = $1", [pendingId])).rows[0].status).toBe("pending");
    expect((await t.db.query<{ category: string }>("select category from public.documents where id = $1", [docId])).rows[0].category).toBe("notes");
    await t.db.query("update public.documents set category = null where id = $1", [docId]);
  });
});

describe("compte Outlook lié", () => {
  it("chacun ne voit et ne modifie que le sien", async () => {
    await t.as(activeId);
    await t.db.query("insert into public.outlook_links (user_id, email) values ($1, 'lea.martin@edu.ece.fr')", [activeId]);
    await expect(t.db.query("insert into public.outlook_links (user_id, email) values ($1, 'x@edu.ece.fr')", [adminId])).rejects.toThrow();
    await t.as(adminId);
    expect((await t.db.query("select * from public.outlook_links")).rows).toEqual([]);
    await t.as(pendingId);
    await expect(t.db.query("insert into public.outlook_links (user_id, email) values ($1, 'n@edu.ece.fr')", [pendingId])).rejects.toThrow();
    await t.as(activeId);
    expect((await t.db.query<{ email: string }>("select email from public.outlook_links")).rows).toEqual([{ email: "lea.martin@edu.ece.fr" }]);
    await t.db.query("delete from public.outlook_links where user_id = $1", [activeId]);
  });
});

describe("invité (lecture seule)", () => {
  let guestId: string;

  beforeAll(async () => {
    guestId = await t.signInAnonymously();
  });

  it("reçoit un profil invité actif", async () => {
    await t.as("service");
    const r = await t.db.query<{ role: string; status: string }>("select role, status from public.profiles where id = $1", [guestId]);
    expect(r.rows[0]).toEqual({ role: "guest", status: "active" });
  });

  it("lit le contenu partagé et les fichiers", async () => {
    await t.as(guestId);
    expect(await t.count("select 1 from public.documents")).toBeGreaterThan(0);
    expect(await t.count("select 1 from public.subjects")).toBeGreaterThan(0);
    expect(await t.count("select 1 from storage.objects")).toBeGreaterThan(0);
  });

  it("n'ajoute rien", async () => {
    await t.as(guestId);
    await expect(
      t.db.query("insert into public.homeworks (subject_id, title, due_date) values ($1, 'Devoir invité', current_date)", [subjectId]),
    ).rejects.toThrow();
    await expect(
      t.db.query("insert into public.threads (target_type, target_id, question) values ('document', $1, 'Question ?')", [docId]),
    ).rejects.toThrow();
    await expect(t.db.query("insert into public.teachers (name) values ('Prof Invité')")).rejects.toThrow();
    await expect(
      t.db.query("insert into storage.objects (bucket_id, name) values ('files', $1)", [`uploads/${guestId}/x.pdf`]),
    ).rejects.toThrow();
  });

  it("ne modifie ni ne supprime rien, même son profil", async () => {
    await t.as(guestId);
    const del = await t.db.query("delete from public.documents where id = $1", [docId]);
    expect(del.affectedRows ?? 0).toBe(0);
    const upd = await t.db.query("update public.profiles set name = 'Pirate' where id = $1", [guestId]);
    expect(upd.affectedRows ?? 0).toBe(0);
    const obj = await t.db.query("delete from storage.objects where name = 'uploads/imported/pointeurs.pdf'");
    expect(obj.affectedRows ?? 0).toBe(0);
    await t.as("service");
    expect(await t.count("select 1 from public.documents where id = $1", [docId])).toBe(1);
  });

  it("n'apparaît pas dans l'annuaire", async () => {
    await t.as(activeId);
    const r = await t.db.query<{ id: string }>("select id from public.directory_students()");
    expect(r.rows.map((x) => x.id)).not.toContain(guestId);
  });

  it("un vrai compte reste en attente à l'inscription", async () => {
    const id = await t.signUp("nouvel.inscrit@example.com", "Nouvel Inscrit");
    await t.as("service");
    const r = await t.db.query<{ role: string; status: string }>("select role, status from public.profiles where id = $1", [id]);
    expect(r.rows[0]).toEqual({ role: "member", status: "pending" });
  });
});
