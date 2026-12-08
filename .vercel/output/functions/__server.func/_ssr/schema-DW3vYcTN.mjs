import { r as __exportAll } from "../_runtime.mjs";
import { t as __exportAll$1 } from "./rolldown-runtime-D7D4PA-g.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/schema-DW3vYcTN.js
var schema_DW3vYcTN_exports = /* @__PURE__ */ __exportAll({
	n: () => schema_exports,
	t: () => ensureSchoolSchema
});
var schema_exports = /* @__PURE__ */ __exportAll$1({ ensureSchoolSchema: () => ensureSchoolSchema });
var ready = null;
/** Idempotent. Preview applies new SQL only on a process start, so profile calls this too. */
function ensureSchoolSchema() {
	ready ??= apply().catch((error) => {
		ready = null;
		throw error;
	});
	return ready;
}
async function apply() {
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	await sql`alter table students add column if not exists email text not null default ''`;
	await sql`alter table students add column if not exists user_id text`;
	await sql`alter table students add column if not exists photo text not null default ''`;
	await sql`create unique index if not exists students_email_idx on students (lower(email)) where email <> ''`;
	await sql`create unique index if not exists students_user_idx on students (user_id) where user_id is not null`;
	await sql`alter table teachers add column if not exists user_id text`;
	await sql`create unique index if not exists teachers_user_idx on teachers (user_id) where user_id is not null`;
	await sql`
    create table if not exists user_settings (
      user_id text primary key,
      phone text not null default '',
      language text not null default 'nl',
      notify_mail boolean not null default true,
      notify_planner boolean not null default true,
      notify_grades boolean not null default true,
      updated_at timestamptz not null default now()
    )
  `;
	await sql`
    create table if not exists guardians (
      id text primary key,
      student_id text not null references students (id) on delete cascade,
      slot smallint not null check (slot between 1 and 3),
      name text not null,
      email text not null,
      user_id text,
      unique (student_id, slot)
    )
  `;
	await sql`create index if not exists guardians_email_idx on guardians (lower(email))`;
	await sql`create index if not exists guardians_user_idx on guardians (user_id)`;
	await sql.query(`
    do $$
    declare con record;
    begin
      for con in
        select c.conname
        from pg_constraint c
        join pg_class t on t.oid = c.conrelid
        where t.relname = 'guardians' and c.contype = 'c'
      loop
        execute format('alter table guardians drop constraint %I', con.conname);
      end loop;
    end $$;
  `);
	await sql`alter table guardians add constraint guardians_slot_check check (slot between 1 and 3)`;
	await sql`
    create table if not exists planner_items (
      id text primary key,
      class_id text not null references school_classes (id) on delete cascade,
      title text not null,
      body text not null default '',
      due_on date,
      created_by text not null,
      created_at timestamptz not null default now()
    )
  `;
	await sql`
    create table if not exists grades (
      id text primary key,
      student_id text not null references students (id) on delete cascade,
      subject text not null,
      score numeric(5, 1) not null,
      max_score numeric(5, 1) not null default 10,
      note text not null default '',
      graded_on date not null default current_date
    )
  `;
	await sql`create index if not exists grades_student_idx on grades (student_id)`;
	await sql`alter table teachers add column if not exists code text not null default ''`;
	await sql`create unique index if not exists teachers_code_idx on teachers (lower(code)) where code <> ''`;
	await sql`alter table user_settings add column if not exists feed_token text`;
	await sql`alter table user_settings add column if not exists notify_tasks boolean not null default true`;
	await sql`alter table user_settings add column if not exists notify_tests boolean not null default true`;
	await sql`alter table user_settings add column if not exists notify_pupil boolean not null default true`;
	await sql`alter table user_settings add column if not exists quiet_from text not null default ''`;
	await sql`alter table user_settings add column if not exists quiet_until text not null default ''`;
	await sql`alter table school_flags add column if not exists mail_inbox boolean not null default true`;
	await sql`alter table school_flags add column if not exists mail_tasks boolean not null default true`;
	await sql`alter table school_flags add column if not exists mail_tests boolean not null default true`;
	await sql`alter table school_flags add column if not exists mail_pupil boolean not null default true`;
	await sql`alter table school_flags add column if not exists mail_grades boolean not null default true`;
	await sql`alter table school_flags add column if not exists quiet_from text not null default '21:00'`;
	await sql`alter table school_flags add column if not exists quiet_until text not null default '07:00'`;
	await sql`
    create table if not exists mail_later (
      id text primary key,
      email text not null,
      subject text not null,
      body text not null,
      html text not null,
      send_after timestamptz not null
    )
  `;
	await sql`alter table user_settings add column if not exists preview_kind text not null default ''`;
	await sql`alter table user_settings add column if not exists preview_id text not null default ''`;
	await sql`alter table user_settings add column if not exists nav_pins text not null default ''`;
	await sql`create unique index if not exists user_settings_feed_idx on user_settings (feed_token) where feed_token is not null`;
	await sql`
    create table if not exists schedule_slots (
      id text primary key,
      class_id text not null references school_classes (id) on delete cascade,
      subject_id text references subjects (id) on delete set null,
      teacher_id text references teachers (id) on delete set null,
      subject_label text not null,
      teacher_label text not null default '',
      room text not null default '',
      day_of_week smallint not null check (day_of_week between 1 and 5),
      period smallint not null check (period between 1 and 12),
      unique (class_id, day_of_week, period)
    )
  `;
	await sql`create index if not exists schedule_teacher_idx on schedule_slots (teacher_id, day_of_week, period)`;
	await sql`alter table planner_items add column if not exists kind text not null default 'task'`;
	await sql`alter table planner_items add column if not exists slot_id text`;
	await sql`alter table planner_items add column if not exists occurs_on date`;
	await sql`alter table planner_items add column if not exists topic text not null default ''`;
	await sql`alter table planner_items add column if not exists homework text not null default ''`;
	await sql`alter table planner_items add column if not exists link_url text not null default ''`;
	await sql`alter table planner_items add column if not exists teacher_id text`;
	await sql`alter table planner_items add column if not exists scale text not null default ''`;
	await sql`
    create table if not exists planner_files (
      id text primary key,
      item_id text not null references planner_items (id) on delete cascade,
      name text not null,
      mime text not null,
      content text not null
    )
  `;
	await sql`
    create table if not exists evaluation_periods (
      id text primary key,
      name text not null,
      starts_on date not null,
      ends_on date not null,
      published boolean not null default false,
      approved_at timestamptz
    )
  `;
	await sql`
    create table if not exists assessments (
      id text primary key,
      class_id text not null references school_classes (id) on delete cascade,
      subject_id text not null references subjects (id) on delete cascade,
      teacher_id text references teachers (id) on delete set null,
      period_id text not null references evaluation_periods (id) on delete cascade,
      title text not null,
      kind text not null default 'test',
      max_score numeric(6, 1) not null default 20,
      weight numeric(4, 1) not null default 1,
      assessed_on date not null default current_date
    )
  `;
	await sql`create index if not exists assessments_book_idx on assessments (class_id, subject_id, period_id)`;
	await sql`
    create table if not exists score_entries (
      id text primary key,
      assessment_id text not null references assessments (id) on delete cascade,
      student_id text not null references students (id) on delete cascade,
      score numeric(6, 1),
      comment text not null default '',
      unique (assessment_id, student_id)
    )
  `;
	await sql`alter table school_classes add column if not exists grade text not null default ''`;
	await sql`alter table school_classes add column if not exists closed_on text not null default ''`;
	await sql`alter table school_classes add column if not exists stroom text not null default ''`;
	await sql`alter table school_classes add column if not exists finaliteit text not null default ''`;
	await sql`alter table school_classes add column if not exists richting text not null default ''`;
	await sql`alter table evaluation_periods add column if not exists year_label text not null default ''`;
	await sql`
    create table if not exists school_years (
      id text primary key,
      label text not null,
      phase text not null,
      starts_on date not null,
      ends_on date not null
    )
  `;
	await sql`
    create table if not exists year_classes (
      id text primary key,
      year_id text not null references school_years (id) on delete cascade,
      name text not null,
      grade text not null default ''
    )
  `;
	await sql`
    create table if not exists year_students (
      id text primary key,
      year_id text not null references school_years (id) on delete cascade,
      class_id text references year_classes (id) on delete set null,
      source_student_id text,
      first_name text not null,
      last_name text not null,
      student_number text not null default '',
      email text not null default ''
    )
  `;
	await sql`
    create table if not exists year_memberships (
      year_id text not null references school_years (id) on delete cascade,
      student_id text not null,
      class_id text not null,
      class_name text not null,
      primary key (year_id, student_id)
    )
  `;
	await sql`
    create table if not exists class_tutors (
      class_id text not null references school_classes (id) on delete cascade,
      slot smallint not null check (slot in (1, 2)),
      teacher_id text not null references teachers (id) on delete cascade,
      primary key (class_id, slot)
    )
  `;
	await sql`
    create table if not exists subject_comments (
      period_id text not null references evaluation_periods (id) on delete cascade,
      student_id text not null references students (id) on delete cascade,
      subject_id text not null references subjects (id) on delete cascade,
      body text not null default '',
      primary key (period_id, student_id, subject_id)
    )
  `;
	await sql`
    create table if not exists report_layout (
      id text primary key,
      school_year text not null default '',
      title text not null default 'Voortgangsrapport',
      footer_left text not null default '',
      footer_right text not null default '',
      fail_below integer not null default 50,
      show_hours boolean not null default true,
      as_percent boolean not null default true,
      council_label text not null default 'Klassenraad commentaar:',
      tutor_label text not null default 'Handtekening klassenleraar',
      parent_label text not null default 'Handtekening ouders'
    )
  `;
	await sql`alter table report_layout add column if not exists preset text not null default 'classic'`;
	await sql`alter table report_layout add column if not exists blocks text not null default 'header,vakken,totaal,noot,klassenraad,handtekeningen,voet'`;
	await sql`
    create table if not exists mfa_secrets (
      user_id text primary key,
      secret text not null default '',
      enabled boolean not null default false,
      verified_until timestamptz
    )
  `;
	await sql`
    create table if not exists mfa_policy (
      id text primary key,
      mode text not null default 'required'
    )
  `;
	await sql`
    insert into mfa_policy (id, mode) values ('school', 'required')
    on conflict (id) do update set mode = 'required' where mfa_policy.mode = 'pilot'
  `;
	await sql`
    create table if not exists toolbox_link (
      id text primary key,
      host text not null default '',
      username text not null default '',
      password text not null default '',
      every text not null default 'weekly',
      last_sync_at timestamptz,
      last_report text not null default ''
    )
  `;
	await sql`
    create table if not exists report_cards (
      period_id text not null references evaluation_periods (id) on delete cascade,
      student_id text not null references students (id) on delete cascade,
      conduct text not null default '',
      primary key (period_id, student_id)
    )
  `;
	await sql`
    create table if not exists care_members (
      user_id text primary key,
      added_at timestamptz not null default now()
    )
  `;
	await sql`alter table staff_roles add column if not exists duty text not null default 'beheerder'`;
	await sql`
    create table if not exists care_notes (
      id text primary key,
      student_id text not null references students (id) on delete cascade,
      author_id text not null,
      author_name text not null,
      category text not null,
      title text not null,
      body text not null default '',
      confidential boolean not null default false,
      noted_on date not null default current_date,
      created_at timestamptz not null default now()
    )
  `;
	await sql`create index if not exists care_notes_student_idx on care_notes (student_id, noted_on)`;
	await sql`alter table care_notes add column if not exists audience text not null default 'family'`;
	await sql`update care_notes set audience = 'internal' where confidential = true and audience = 'family'`;
	await sql`
    create table if not exists report_phrases (
      id text primary key,
      owner_id text not null,
      body text not null,
      shared boolean not null default false,
      created_at timestamptz not null default now()
    )
  `;
	await sql`
    create table if not exists care_measures (
      id text primary key,
      student_id text not null references students (id) on delete cascade,
      author_id text not null,
      kind text not null,
      title text not null,
      detail text not null default '',
      shared boolean not null default false,
      active boolean not null default true,
      created_at timestamptz not null default now()
    )
  `;
	await sql`create index if not exists care_measures_student_idx on care_measures (student_id)`;
	await sql`
    create table if not exists attendance_rolls (
      id text primary key,
      slot_id text,
      class_id text not null references school_classes (id) on delete cascade,
      occurs_on date not null,
      period smallint not null,
      subject_label text not null default '',
      teacher_id text,
      confirmed_at timestamptz,
      confirmed_by text,
      unique (class_id, occurs_on, period)
    )
  `;
	await sql`
    create table if not exists attendance_marks (
      id text primary key,
      roll_id text not null references attendance_rolls (id) on delete cascade,
      student_id text not null references students (id) on delete cascade,
      status text not null default 'present',
      minutes_late smallint,
      note text not null default '',
      updated_by text,
      updated_at timestamptz not null default now(),
      unique (roll_id, student_id)
    )
  `;
	await sql`create index if not exists attendance_marks_student_idx on attendance_marks (student_id)`;
	await sql`
    create table if not exists absence_notices (
      id text primary key,
      student_id text not null references students (id) on delete cascade,
      starts_on date not null,
      ends_on date not null,
      reason text not null,
      file_name text not null default '',
      file_mime text not null default '',
      file_content text not null default '',
      created_by text not null,
      created_at timestamptz not null default now()
    )
  `;
	await sql`create index if not exists absence_notices_student_idx on absence_notices (student_id, starts_on)`;
	await sql`
    create table if not exists course_posts (
      id text primary key,
      class_id text not null references school_classes (id) on delete cascade,
      subject_id text not null references subjects (id) on delete cascade,
      title text not null,
      body text not null default '',
      created_at timestamptz not null default now()
    )
  `;
	await sql`
    create table if not exists course_folders (
      id text primary key,
      class_id text not null references school_classes (id) on delete cascade,
      subject_id text not null references subjects (id) on delete cascade,
      parent_id text references course_folders (id) on delete cascade,
      name text not null,
      visible_from date
    )
  `;
	await sql`
    create table if not exists course_files (
      id text primary key,
      folder_id text not null references course_folders (id) on delete cascade,
      name text not null,
      mime text not null default '',
      content text not null default '',
      link_url text not null default ''
    )
  `;
	await sql`alter table course_files add column if not exists visible boolean not null default true`;
	await sql`alter table course_files add column if not exists visible_from date`;
	await sql`alter table course_files add column if not exists visible_until date`;
	await sql`
    create table if not exists course_tasks (
      id text primary key,
      class_id text not null references school_classes (id) on delete cascade,
      subject_id text not null references subjects (id) on delete cascade,
      title text not null,
      instructions text not null default '',
      due_at text not null,
      group_work boolean not null default false,
      max_score numeric(5, 1) not null default 20,
      file_name text not null default '',
      file_mime text not null default '',
      file_content text not null default '',
      planner_item_id text,
      created_by text not null
    )
  `;
	await sql`
    create table if not exists course_submissions (
      id text primary key,
      task_id text not null references course_tasks (id) on delete cascade,
      student_id text not null references students (id) on delete cascade,
      file_name text not null,
      file_mime text not null default '',
      file_content text not null default '',
      submitted_at text not null,
      late boolean not null default false,
      feedback text not null default '',
      score numeric(5, 1),
      return_name text not null default '',
      return_mime text not null default '',
      return_content text not null default '',
      unique (task_id, student_id)
    )
  `;
	await sql`
    create table if not exists course_quizzes (
      id text primary key,
      class_id text not null references school_classes (id) on delete cascade,
      subject_id text not null references subjects (id) on delete cascade,
      title text not null,
      mode text not null default 'practice',
      minutes integer,
      questions text not null default '[]',
      created_by text not null
    )
  `;
	await sql`
    create table if not exists course_attempts (
      id text primary key,
      quiz_id text not null references course_quizzes (id) on delete cascade,
      student_id text not null references students (id) on delete cascade,
      answers text not null default '{}',
      score numeric(5, 1) not null,
      max_score numeric(5, 1) not null,
      finished_at timestamptz not null default now(),
      unique (quiz_id, student_id)
    )
  `;
	await sql`alter table course_posts add column if not exists owner_teacher_id text not null default ''`;
	await sql`alter table course_posts add column if not exists audience text not null default 'class'`;
	await sql`alter table course_posts alter column class_id drop not null`;
	await sql`alter table course_folders add column if not exists owner_teacher_id text not null default ''`;
	await sql`alter table course_folders add column if not exists audience text not null default 'class'`;
	await sql`alter table course_folders alter column class_id drop not null`;
	await sql`alter table course_tasks add column if not exists owner_teacher_id text not null default ''`;
	await sql`alter table course_tasks add column if not exists audience text not null default 'class'`;
	await sql`alter table course_tasks alter column class_id drop not null`;
	await sql`alter table course_quizzes add column if not exists owner_teacher_id text not null default ''`;
	await sql`alter table course_quizzes add column if not exists audience text not null default 'class'`;
	await sql`alter table course_quizzes alter column class_id drop not null`;
	await sql`
    create table if not exists course_links (
      id text primary key,
      class_id text references school_classes (id) on delete cascade,
      subject_id text not null references subjects (id) on delete cascade,
      owner_teacher_id text not null default '',
      audience text not null default 'class',
      title text not null,
      url text not null,
      note text not null default '',
      created_at timestamptz not null default now()
    )
  `;
	await sql`create index if not exists course_links_subject_idx on course_links (subject_id, owner_teacher_id)`;
	await sql`alter table course_posts add column if not exists grade text not null default ''`;
	await sql`alter table course_folders add column if not exists grade text not null default ''`;
	await sql`alter table course_tasks add column if not exists grade text not null default ''`;
	await sql`alter table course_quizzes add column if not exists grade text not null default ''`;
	await sql`alter table course_links add column if not exists grade text not null default ''`;
	await sql`alter table planner_items alter column class_id drop not null`;
	await sql`alter table planner_items add column if not exists owner_user_id text not null default ''`;
	await sql`alter table planner_items add column if not exists audience text not null default 'class'`;
	await sql`
    create table if not exists planner_meeting_members (
      item_id text not null references planner_items (id) on delete cascade,
      teacher_id text not null references teachers (id) on delete cascade,
      primary key (item_id, teacher_id)
    )
  `;
	await sql`
    create table if not exists planner_pupil_members (
      item_id text not null references planner_items (id) on delete cascade,
      student_id text not null references students (id) on delete cascade,
      primary key (item_id, student_id)
    )
  `;
	await sql`alter table mfa_secrets add column if not exists verified_session text not null default ''`;
	await sql`alter table mfa_secrets add column if not exists pending_secret text not null default ''`;
	await sql`
    create table if not exists mfa_sessions (
      user_id text not null,
      session_id text not null,
      seen_at timestamptz not null default now(),
      primary key (user_id, session_id)
    )
  `;
	await sql`alter table report_layout add column if not exists logo text not null default ''`;
	await sql`
    update school_classes
    set grade = substring(name from '([0-9]+)')
    where grade = '' and name ~ '[0-9]'
  `;
	await sql`alter table students add column if not exists phone text not null default ''`;
	await sql`alter table students add column if not exists language text not null default 'nl'`;
	await sql`alter table students add column if not exists notify_mail boolean not null default true`;
	await sql`alter table students add column if not exists notify_planner boolean not null default true`;
	await sql`alter table students add column if not exists notify_grades boolean not null default true`;
	await sql`alter table teachers add column if not exists photo text not null default ''`;
	await sql`alter table teachers add column if not exists phone text not null default ''`;
	await sql`alter table teachers add column if not exists language text not null default 'nl'`;
	await sql`alter table teachers add column if not exists notify_mail boolean not null default true`;
	await sql`alter table teachers add column if not exists notify_planner boolean not null default true`;
	await sql`alter table teachers add column if not exists notify_grades boolean not null default true`;
	await sql`
    create table if not exists password_resets (
      id text primary key,
      email text not null,
      token_hash text not null,
      expires_at timestamptz not null,
      used_at timestamptz,
      created_at timestamptz not null default now()
    )
  `;
	await sql`create index if not exists password_resets_hash_idx on password_resets (token_hash)`;
	await sql`alter table password_resets add column if not exists code_hash text not null default ''`;
	await sql`alter table password_resets add column if not exists attempts integer not null default 0`;
	await sql`alter table outbound_mail alter column reset_id drop not null`;
	await sql`
    create table if not exists mail_confirms (
      email text primary key,
      code_hash text not null,
      expires_at timestamptz not null,
      attempts integer not null default 0,
      created_at timestamptz not null default now()
    )
  `;
	await sql`
    create table if not exists outbound_mail (
      id text primary key,
      reset_id text not null,
      to_email text not null,
      subject text not null,
      body text not null,
      link text not null,
      status text not null,
      detail text not null default '',
      created_at timestamptz not null default now()
    )
  `;
	await sql`
    create table if not exists mail_link (
      id text primary key,
      host text not null default '',
      port integer not null default 587,
      username text not null default '',
      password text not null default '',
      from_address text not null default ''
    )
  `;
	await sql`insert into mail_link (id) values ('school') on conflict do nothing`;
	await sql`
    create table if not exists audit_log (
      id text primary key,
      at timestamptz not null default now(),
      actor_id text not null default '',
      actor_name text not null default '',
      area text not null,
      action text not null,
      target text not null default '',
      detail text not null default ''
    )
  `;
	await sql`create index if not exists audit_log_at_idx on audit_log (at desc)`;
	await sql`
    create table if not exists mfa_recovery (
      id text primary key,
      user_id text not null,
      code_hash text not null,
      used_at timestamptz
    )
  `;
	await sql`create index if not exists mfa_recovery_user_idx on mfa_recovery (user_id)`;
	await sql`alter table assessments add column if not exists visible_on date`;
	await sql`alter table evaluation_periods add column if not exists frozen boolean not null default false`;
	await sql`alter table evaluation_periods add column if not exists weight numeric(5, 1) not null default 1`;
	await sql`alter table evaluation_periods add column if not exists report_kind text not null default 'trimester'`;
	await sql`alter table year_classes add column if not exists source_class_id text not null default ''`;
	await sql`drop index if exists school_classes_name_idx`;
	await sql`alter table students add column if not exists leaves_on date`;
	await sql`
    create table if not exists period_sources (
      period_id text not null references evaluation_periods (id) on delete cascade,
      source_id text not null references evaluation_periods (id) on delete cascade,
      primary key (period_id, source_id)
    )
  `;
	await sql`alter table score_entries add column if not exists status text not null default ''`;
	await sql`alter table score_entries add column if not exists letter text not null default ''`;
	await sql`
    create table if not exists score_rules (
      subject_id text primary key references subjects (id) on delete cascade,
      dw_share integer not null default 50,
      no_exam boolean not null default false,
      report_base integer not null default 20,
      round_mode text not null default 'math',
      round_to text not null default 'tenth'
    )
  `;
	await sql`
    create table if not exists score_rule_classes (
      class_id text not null references school_classes (id) on delete cascade,
      subject_id text not null references subjects (id) on delete cascade,
      dw_share integer not null default 50,
      no_exam boolean not null default false,
      report_base integer not null default 20,
      round_mode text not null default 'math',
      round_to text not null default 'tenth',
      primary key (class_id, subject_id)
    )
  `;
	await sql`
    create table if not exists report_subject_flags (
      class_id text not null references school_classes (id) on delete cascade,
      subject_id text not null references subjects (id) on delete cascade,
      show text not null default 'ja',
      primary key (class_id, subject_id)
    )
  `;
	await sql`
    create table if not exists school_flags (
      id text primary key,
      hide_scores boolean not null default false
    )
  `;
	await sql`insert into school_flags (id) values ('school') on conflict do nothing`;
	await sql`alter table school_flags add column if not exists school_name text not null default 'Instituut Heilig Hart'`;
	await sql`alter table school_flags add column if not exists school_address text not null default 'Kapellensteenweg 190, 2920 Kalmthout'`;
	await sql`alter table school_flags add column if not exists school_phone text not null default ''`;
	await sql`alter table school_flags add column if not exists school_website text not null default 'hhartkalmthout.be'`;
	await sql`alter table students add column if not exists left_on text not null default ''`;
	await sql`alter table attendance_marks add column if not exists code text not null default ''`;
	await sql`alter table attendance_marks add column if not exists parent_told boolean not null default false`;
	await sql`alter table messages add column if not exists ack boolean not null default false`;
	await sql`alter table mailbox add column if not exists acked_at timestamptz`;
	await sql`alter table school_flags add column if not exists absence_limit integer not null default 9`;
	await sql`alter table school_flags add column if not exists discipline_years integer not null default 5`;
	await sql`alter table school_flags add column if not exists remark_years integer not null default 2`;
	await sql`alter table school_flags add column if not exists anonymize_years integer not null default 2`;
	await sql`alter table school_flags add column if not exists retention_ran text not null default ''`;
	await sql`alter table school_flags add column if not exists calculator_on boolean not null default false`;
	await sql`
    create table if not exists join_requests (
      id text primary key,
      email text not null,
      outlook_name text not null default '',
      first_name text not null default '',
      last_name text not null default '',
      kind text not null,
      class_hint text not null default '',
      oid text not null default '',
      status text not null default 'pending',
      created_at timestamptz not null default now(),
      decided_at timestamptz,
      decided_by text not null default ''
    )
  `;
	await sql`create index if not exists join_requests_email_idx on join_requests (email, status)`;
	await sql`
    create table if not exists incidents (
      id text primary key,
      student_id text not null references students (id) on delete cascade,
      noted_on date not null,
      kind text not null,
      fact text not null,
      sanction text not null default '',
      detention_on date,
      author_name text not null default ''
    )
  `;
	await sql`
    create table if not exists care_alerts (
      id text primary key,
      student_id text not null references students (id) on delete cascade,
      kind text not null,
      detail text not null default '',
      created_on date not null
    )
  `;
	await sql`
    create table if not exists lesson_remarks (
      id text primary key,
      slot_id text not null,
      occurs_on date not null,
      student_id text not null references students (id) on delete cascade,
      author_id text not null default '',
      body text not null,
      created_at timestamptz not null default now(),
      unique (slot_id, occurs_on, student_id)
    )
  `;
	await sql`create unique index if not exists lesson_remarks_one_idx on lesson_remarks (slot_id, occurs_on, student_id)`;
	await sql`
    create table if not exists contact_evenings (
      id text primary key,
      title text not null,
      occurs_on date not null,
      starts_at text not null,
      ends_at text not null,
      slot_minutes smallint not null default 15,
      open boolean not null default true,
      created_at timestamptz not null default now()
    )
  `;
	await sql`
    create table if not exists contact_teachers (
      evening_id text not null references contact_evenings (id) on delete cascade,
      teacher_id text not null references teachers (id) on delete cascade,
      primary key (evening_id, teacher_id)
    )
  `;
	await sql`
    create table if not exists contact_bookings (
      id text primary key,
      evening_id text not null references contact_evenings (id) on delete cascade,
      teacher_id text not null references teachers (id) on delete cascade,
      student_id text not null references students (id) on delete cascade,
      starts_at text not null,
      guardian_user_id text not null,
      created_at timestamptz not null default now(),
      unique (evening_id, teacher_id, starts_at),
      unique (evening_id, teacher_id, student_id)
    )
  `;
	await sql`alter table notices add column if not exists image text not null default ''`;
	await sql`
    create table if not exists contact_blocks (
      id text primary key,
      evening_id text not null references contact_evenings (id) on delete cascade,
      teacher_id text not null references teachers (id) on delete cascade,
      starts_at text not null,
      ends_at text not null
    )
  `;
	await sql`create index if not exists contact_blocks_evening_idx on contact_blocks (evening_id, teacher_id)`;
	await sql`alter table contact_bookings add column if not exists parent_name text not null default ''`;
	await sql`
    create table if not exists contact_pause_requests (
      id text primary key,
      evening_id text not null references contact_evenings (id) on delete cascade,
      teacher_id text not null references teachers (id) on delete cascade,
      starts_at text not null,
      ends_at text not null,
      status text not null default 'open',
      created_at timestamptz not null default now()
    )
  `;
	await sql`create index if not exists contact_pause_evening_idx on contact_pause_requests (evening_id, teacher_id)`;
	await sql`
    create table if not exists bookable_items (
      id text primary key,
      kind text not null,
      name text not null,
      detail text not null default ''
    )
  `;
	await sql`
    insert into bookable_items (id, kind, name, detail) values
      ('lokaal-informatica', 'lokaal', 'Informaticazaal', 'Computers'),
      ('lokaal-poly', 'lokaal', 'Polyvalente zaal', ''),
      ('lokaal-stem', 'lokaal', 'STEM-lokaal', ''),
      ('kar-laptop', 'kar', 'Laptopkar', 'Kar met laptops'),
      ('kar-ipad', 'kar', 'iPad-kar', 'Kar met iPads'),
      ('kar-mac', 'kar', 'MacBooks', 'Kar met MacBooks'),
      ('mat-beamer-1', 'materiaal', 'Beamer 1', 'Mobiele beamer'),
      ('mat-beamer-2', 'materiaal', 'Beamer 2', 'Mobiele beamer')
    on conflict (id) do nothing
  `;
	await sql`alter table bookable_items add column if not exists room_code text not null default ''`;
	await sql`
    create table if not exists bookings (
      id text primary key,
      item_id text not null references bookable_items (id) on delete cascade,
      user_id text not null,
      who_name text not null default '',
      starts_on date not null,
      slot text not null,
      note text not null default '',
      created_at timestamptz not null default now()
    )
  `;
	await sql`create index if not exists bookings_item_idx on bookings (item_id, starts_on)`;
	await sql`
    create table if not exists ict_tickets (
      id text primary key,
      user_id text not null,
      who_name text not null default '',
      device text not null,
      place text not null default '',
      problem text not null,
      status text not null default 'open',
      desk text not null default 'ict',
      created_at timestamptz not null default now()
    )
  `;
	await sql`alter table ict_tickets add column if not exists desk text not null default 'ict'`;
	await sql`
    create table if not exists deliberations (
      student_id text not null references students (id) on delete cascade,
      period_id text not null,
      attest text not null default '',
      clause text not null default '',
      warning text not null default '',
      holiday_task text not null default '',
      author_name text not null default '',
      updated_at timestamptz not null default now(),
      primary key (student_id, period_id)
    )
  `;
	await sql`
    create table if not exists entra_link (
      id text primary key,
      tenant text not null default '',
      client_id text not null default '',
      client_secret text not null default '',
      enabled boolean not null default false
    )
  `;
	await sql`insert into entra_link (id) values ('school') on conflict do nothing`;
	await sql`alter table entra_link add column if not exists sharepoint_url text not null default ''`;
	await sql`alter table entra_link add column if not exists teams_url text not null default ''`;
	await sql`
    create table if not exists smartschool_link (
      id text primary key,
      platform text not null default '',
      client_id text not null default '',
      client_secret text not null default '',
      enabled boolean not null default false
    )
  `;
	await sql`insert into smartschool_link (id) values ('school') on conflict do nothing`;
	await sql`
    create table if not exists microsoft_sessions (
      session_id text primary key,
      user_id text not null,
      created_at timestamptz not null default now()
    )
  `;
	await sql`alter table planner_items add column if not exists period smallint not null default 0`;
	await sql`create index if not exists planner_items_slot_day_idx on planner_items (slot_id, occurs_on)`;
	await sql`create index if not exists planner_items_day_kind_idx on planner_items (occurs_on, kind)`;
	await sql`create index if not exists planner_files_item_idx on planner_files (item_id)`;
	await sql`
    create table if not exists subject_colors (
      user_id text not null,
      subject_key text not null,
      color text not null,
      primary key (user_id, subject_key)
    )
  `;
	await sql`alter table mailbox add column if not exists owner_kind text not null default 'account'`;
	await sql`alter table mailbox add column if not exists owner_id text not null default ''`;
	await sql`update mailbox set owner_kind = 'account', owner_id = user_id where owner_id = ''`;
	await sql`alter table messages add column if not exists sender_kind text not null default 'account'`;
	await sql`alter table messages add column if not exists sender_person_id text not null default ''`;
	const mailboxKey = await sql`
    select conname as name, pg_get_constraintdef(oid) as def
    from pg_constraint
    where conrelid = 'mailbox'::regclass and contype = 'p'
  `;
	const mailboxDef = String(mailboxKey[0]?.def ?? "").toLowerCase();
	if (![
		"owner_kind",
		"owner_id",
		"message_id",
		"folder"
	].every((column) => new RegExp(`\\b${column}\\b`).test(mailboxDef))) {
		await sql`
      delete from mailbox box
      using (
        select owner_kind, owner_id, message_id, folder, user_id
        from (
          select owner_kind, owner_id, message_id, folder, user_id,
            row_number() over (
              partition by owner_kind, owner_id, message_id, folder
              order by (case when user_id = owner_id then 0 else 1 end), user_id
            ) as n
          from mailbox
        ) ranked
        where n > 1
      ) extra
      where box.owner_kind = extra.owner_kind
        and box.owner_id = extra.owner_id
        and box.message_id = extra.message_id
        and box.folder = extra.folder
        and box.user_id = extra.user_id
    `;
		const keyName = mailboxKey[0]?.name ?? "";
		if (/^mailbox_[a-z0-9_]+$/.test(keyName)) await sql.query(`alter table mailbox drop constraint if exists ${keyName}`);
		else {
			await sql`alter table mailbox drop constraint if exists mailbox_pkey`;
			await sql`alter table mailbox drop constraint if exists mailbox_owner_pkey`;
		}
		await sql`alter table mailbox add constraint mailbox_owner_pkey primary key (owner_kind, owner_id, message_id, folder)`;
	}
	await sql`create index if not exists mailbox_owner_idx on mailbox (owner_kind, owner_id, folder)`;
	await sql`
    create or replace function owner_in(kind text, id text, accounts text[], students text[], teachers text[], parents text[])
    returns boolean
    language sql
    immutable
    as $$
      select (kind = 'account' and id = any(accounts))
          or (kind = 'student' and id = any(students))
          or (kind = 'teacher' and id = any(teachers))
          or (kind = 'parent' and id = any(parents))
    $$
  `;
	await sql`
    insert into mailbox (user_id, message_id, folder, owner_kind, owner_id)
    select r.person_id, r.message_id, 'inbox', r.kind, r.person_id
    from message_recipients r
    join messages m on m.id = r.message_id
    where m.sent_at is not null and r.kind in ('student', 'teacher', 'parent')
    on conflict (owner_kind, owner_id, message_id, folder) do nothing
  `;
	await sql`
    create table if not exists message_files (
      id text primary key,
      message_id text not null references messages (id) on delete cascade,
      name text not null,
      mime text not null,
      content text not null
    )
  `;
	await sql`create index if not exists message_files_message_idx on message_files (message_id)`;
	await sql`
    create table if not exists mail_groups (
      id text primary key,
      name text not null,
      created_at timestamptz not null default now()
    )
  `;
	await sql`
    create table if not exists mail_group_members (
      group_id text not null references mail_groups (id) on delete cascade,
      kind text not null,
      person_id text not null,
      primary key (group_id, kind, person_id)
    )
  `;
	await sql`
    create table if not exists signup_claims (
      email text primary key,
      code_hash text not null,
      created_at timestamptz not null default now()
    )
  `;
	await sql`
    create table if not exists mfa_attempts (
      id text primary key,
      user_id text not null,
      tried_at timestamptz not null default now()
    )
  `;
	await sql`create index if not exists mfa_attempts_user_idx on mfa_attempts (user_id, tried_at)`;
	await sql`
    create table if not exists login_attempts (
      id text primary key,
      email text not null,
      tried_at timestamptz not null default now()
    )
  `;
	await sql`create index if not exists login_attempts_email_idx on login_attempts (email, tried_at)`;
	await sql`
    create table if not exists curriculum_goals (
      id text primary key,
      llinkid text not null unique,
      leerplan_code text not null default '',
      doel_code text not null default '',
      titel text not null default '',
      omschrijving text not null default '',
      vak text not null default '',
      graad text not null default '',
      sleutelcompetentie text not null default '',
      is_minimumdoel boolean not null default true
    )
  `;
	await sql`create index if not exists curriculum_goals_vak_idx on curriculum_goals (vak, graad)`;
	await sql`create index if not exists curriculum_goals_llinkid_idx on curriculum_goals (llinkid)`;
	await sql`alter table curriculum_goals add column if not exists plan_id text not null default ''`;
	await sql`alter table curriculum_goals add column if not exists source_kind text not null default 'onbevestigd'`;
	await sql`alter table curriculum_goals add column if not exists review_state text not null default 'controle'`;
	await sql`alter table curriculum_goals add column if not exists version_label text not null default ''`;
	await sql`alter table curriculum_goals add column if not exists source_url text not null default ''`;
	await sql`alter table curriculum_goals add column if not exists school_id text not null default 'school'`;
	await sql`alter table curriculum_goals drop constraint if exists curriculum_goals_llinkid_key`;
	await sql`create unique index if not exists curriculum_goals_plan_code_idx on curriculum_goals (school_id, plan_id, llinkid)`;
	await sql`
    update curriculum_goals
    set leerplan_code = 'startset, niet officieel'
    where coalesce(plan_id, '') = ''
      and source_kind = 'onbevestigd'
      and review_state is distinct from 'gecontroleerd'
      and leerplan_code like 'Katholiek Onderwijs Vlaanderen — %'
      and llinkid like 'LLK-%'
  `;
	await sql`
    create table if not exists curriculum_plans (
      id text primary key,
      school_id text not null default 'school',
      subject_id text not null default '',
      subject_name text not null,
      graad text not null default '',
      stroom text not null default '',
      finaliteit text not null default '',
      richting text not null default '',
      title text not null,
      plan_code text not null default '',
      version_label text not null default '',
      valid_from text not null default '',
      valid_until text not null default '',
      source_url text not null,
      status text not null default 'bron',
      confirmed_by text not null default '',
      confirmed_name text not null default '',
      confirmed_at timestamptz not null default now(),
      superseded_by text not null default '',
      active boolean not null default true
    )
  `;
	await sql`create index if not exists curriculum_plans_school_idx on curriculum_plans (school_id, subject_id)`;
	await sql`
    create table if not exists lesson_briefs (
      slot_id text not null,
      occurs_on date not null,
      pupil_text text not null default '',
      teacher_note text not null default '',
      sheet_id text not null default '',
      primary key (slot_id, occurs_on)
    )
  `;
	await sql`
    create table if not exists lesson_links (
      id text primary key,
      slot_id text not null,
      occurs_on date not null,
      kind text not null default 'andere',
      title text not null default '',
      url text not null default '',
      code text not null default '',
      audience text not null default 'class',
      sort smallint not null default 0
    )
  `;
	await sql`create index if not exists lesson_links_slot_idx on lesson_links (slot_id, occurs_on, sort)`;
	await sql`
    create table if not exists lesson_goals (
      slot_id text not null,
      occurs_on date not null,
      goal_id text not null references curriculum_goals (id) on delete cascade,
      primary key (slot_id, occurs_on, goal_id)
    )
  `;
	await sql`
    create table if not exists item_goals (
      item_id text not null,
      goal_id text not null references curriculum_goals (id) on delete cascade,
      primary key (item_id, goal_id)
    )
  `;
	await sql`
    create table if not exists lesson_sheets (
      id text primary key,
      subject_label text not null default '',
      title text not null,
      theme text not null default '',
      duration text not null default '1',
      start_note text not null default '',
      material text not null default '',
      instap text not null default '',
      instap_min smallint not null default 5,
      kern text not null default '',
      kern_min smallint not null default 30,
      slot_text text not null default '',
      slot_min smallint not null default 10,
      differentiation text not null default '',
      pupil_text text not null default '',
      teacher_note text not null default '',
      attachments text not null default '',
      owner_id text not null default '',
      created_at timestamptz not null default now()
    )
  `;
	await sql`
    create table if not exists sheet_links (
      id text primary key,
      sheet_id text not null references lesson_sheets (id) on delete cascade,
      kind text not null default 'andere',
      title text not null default '',
      url text not null default '',
      code text not null default '',
      audience text not null default 'class',
      sort smallint not null default 0
    )
  `;
	await sql`
    create table if not exists sheet_goals (
      sheet_id text not null references lesson_sheets (id) on delete cascade,
      goal_id text not null references curriculum_goals (id) on delete cascade,
      primary key (sheet_id, goal_id)
    )
  `;
	await sql`alter table lesson_goals add column if not exists plan_id text not null default ''`;
	await sql`alter table lesson_goals add column if not exists plan_version text not null default ''`;
	await sql`alter table item_goals add column if not exists plan_id text not null default ''`;
	await sql`alter table item_goals add column if not exists plan_version text not null default ''`;
	await sql`alter table sheet_goals add column if not exists plan_id text not null default ''`;
	await sql`alter table sheet_goals add column if not exists plan_version text not null default ''`;
	const { ownerEmail, ensureOwnerAccount } = await import("./owner.server-BqT7sJRg.mjs");
	const owner = ownerEmail();
	if (owner) {
		await ensureOwnerAccount(sql);
		await sql`update students set user_id = null where lower(email) = ${owner} or user_id in (select id from "user" where lower(email) = ${owner})`;
		await sql`update students set email = '' where lower(email) = ${owner}`;
		await sql`update guardians set user_id = null where lower(email) = ${owner} or user_id in (select id from "user" where lower(email) = ${owner})`;
		await sql`update "user" set "emailVerified" = true where lower(email) = ${owner}`;
	}
}
//#endregion
export { schema_DW3vYcTN_exports as n, ensureSchoolSchema as t };
