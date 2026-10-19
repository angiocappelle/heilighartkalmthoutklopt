-- Echte schoollinks. Bestaande adressen van een beheerder blijven staan.

update external_links set url = 'https://hhartkalmthout.be/' where id = 'link-site' and url is null;
update external_links set url = 'https://hhartkalmthout.be/kalender/' where id = 'link-year' and url is null;

insert into external_links (id, label, url, placement, show_in_menu, sort_order) values
('link-praktisch', 'Praktisch', 'https://hhartkalmthout.be/praktisch/', 'praktisch', true, 9),
('link-studie', 'Studieaanbod', 'https://hhartkalmthout.be/studieaanbod/', 'studieaanbod', true, 10),
('link-info', 'Infomomenten', 'https://hhartkalmthout.be/infomomenten/', 'infomomenten', true, 11)
on conflict (id) do nothing;
