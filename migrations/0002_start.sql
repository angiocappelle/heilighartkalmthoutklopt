-- Schoolbrede startpagina. Geen persoonsgegevens: namen en postvak horen later bij accounts.

create table if not exists courses (
  id text primary key,
  name text not null,
  group_label text not null default '',
  sort_order integer not null
);

create table if not exists external_links (
  id text primary key,
  label text not null,
  url text,
  placement text not null,
  show_in_menu boolean not null default false,
  sort_order integer not null
);

create index if not exists external_links_placement_idx on external_links (placement, sort_order);

create table if not exists notices (
  id text primary key,
  region text not null,
  layout text not null,
  title text not null,
  body text not null default '',
  sort_order integer not null
);

create index if not exists notices_region_idx on notices (region, sort_order);

create table if not exists notice_actions (
  id text primary key,
  notice_id text not null references notices (id),
  label text not null,
  kind text not null,
  link_placement text,
  sort_order integer not null
);

create table if not exists duty_columns (
  position integer primary key,
  heading text not null,
  detail text not null
);

create table if not exists week_cells (
  week_index integer not null,
  day_index integer not null,
  day_label text not null,
  body text not null default '',
  primary key (week_index, day_index)
);

insert into notices (id, region, layout, title, body, sort_order) values
(
  'myro',
  'left',
  'myro',
  'MYRO',
  $body$Beste ouders

Punten en rapporten bekijken — reserveren voor oudercontact.

(schoolafkorting = IHHK). Opgelet! U dient hiervoor wel de browserweergave te activeren.$body$,
  1
),
(
  'wachtlijst',
  'left',
  'links',
  'Wachtlijst',
  '',
  2
),
(
  'incident',
  'left',
  'incident',
  'Melding ''geweld door derden''.',
  'Klik op het icoon om een melding te doen.',
  3
),
(
  'toolbox',
  'left',
  'title',
  'Toolbox voor personeel',
  '',
  4
),
(
  'sharepoint',
  'center',
  'banner',
  'SharePoint',
  'Sharepoint van onze school. Volg hier oa onze wekelijkse berichten, de nieuwsbrieven, ...',
  1
),
(
  'activities',
  'right',
  'zip-links',
  'Activiteiten en schoolkalender',
  $body$In het begin van het jaar krijgt iedereen een jaarkalender mee.
Voor een maandelijkse update van de activiteiten verwijzen wij naar de schoolwebsite.$body$,
  1
),
(
  'evacuation',
  'right',
  'file',
  'Aandachtspunten evacuatie:',
  '',
  2
),
(
  'trips',
  'right',
  'solo-link',
  'Uitstappen',
  '',
  3
)
on conflict (id) do nothing;

insert into notice_actions (id, notice_id, label, kind, link_placement, sort_order) values
('myro-open', 'myro', 'Klik hier', 'link', 'myro', 1),
('myro-online', 'myro', 'online omgeving van MyRo', 'link', 'myro', 2),
('wachtlijst-open', 'wachtlijst', 'Klik hier…', 'link', 'wachtlijst', 1),
('incident-report', 'incident', 'Melding doen', 'icon', null, 1),
('incident-procedure', 'incident', 'Klik hier om de procedure eventueel na te lezen.', 'link', 'incident-procedure', 2),
('activities-year', 'activities', 'Klik hier', 'link', 'year-calendar', 1),
('activities-site', 'activities', 'klik hier', 'link', 'school-site', 2),
('evacuation-file', 'evacuation', 'brochure leerkrachten september 2023.pdf', 'link', 'evacuation', 1),
('trips-fill', 'trips', 'Uitstappen invullen per graad.', 'link', 'trips', 1),
('sharepoint-open', 'sharepoint', 'Sharepoint van onze school', 'link', 'sharepoint', 1)
on conflict (id) do nothing;

insert into external_links (id, label, url, placement, show_in_menu, sort_order) values
('link-myro', 'MyRo', null, 'myro', true, 1),
('link-sharepoint', 'SharePoint', null, 'sharepoint', true, 2),
('link-site', 'Schoolwebsite', null, 'school-site', true, 3),
('link-year', 'Jaarkalender', null, 'year-calendar', true, 4),
('link-evac', 'Evacuatiebrochure', null, 'evacuation', true, 5),
('link-wachtlijst', 'Wachtlijst', null, 'wachtlijst', false, 6),
('link-procedure', 'Procedure geweld door derden', null, 'incident-procedure', false, 7),
('link-trips', 'Uitstappen per graad', null, 'trips', false, 8)
on conflict (id) do nothing;

insert into duty_columns (position, heading, detail) values
(0, 'ORDE SPEELPLAATS', E'woensdag 12u\nvrijdag 15.30u'),
(1, '4HWB + MT', E'BEC / DWA\nBEC'),
(2, 'ORDE SPEELPLAATS', E'woensdag 12u\nvrijdag 15.30u'),
(3, '4HWA', E'VML\nDWA')
on conflict (position) do nothing;

insert into week_cells (week_index, day_index, day_label, body) values
(0, 0, 'MAANDAG 12/10', ''),
(0, 1, 'DINSDAG 13/10', ''),
(0, 2, 'WOENSDAG 14/10', ''),
(0, 3, 'DONDERDAG 15/10', '12u voorstelling OVERKOP Arktos'),
(0, 4, 'VRIJDAG 16/10', ''),
(1, 0, 'MAANDAG 19/10', 'start verkoop wafelslag'),
(1, 1, 'DINSDAG 20/10', E'10.20u punten voortgangsrapport\nnm: BK1ste en 2de graad (Iln afstandsonderwijs)'),
(1, 2, 'WOENSDAG 21/10', E'nm: BK 6de jaar\n20u: 6de jaar toneel Guernica, Guernica (KRV-FRL)'),
(1, 3, 'DONDERDAG 22/10', ''),
(1, 4, 'VRIJDAG 23/10', E'Dag van de jeugdbeweging\nDR (nm)\n16u voortgangsrapporten online')
on conflict (week_index, day_index) do nothing;
