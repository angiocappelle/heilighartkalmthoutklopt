-- De startset is geen officieel leerplan. Bestaande doelen blijven staan en worden niet geverifieerd.

update curriculum_goals
set leerplan_code = 'startset, niet officieel'
where coalesce(plan_id, '') = ''
  and source_kind = 'onbevestigd'
  and review_state is distinct from 'gecontroleerd'
  and leerplan_code like 'Katholiek Onderwijs Vlaanderen — %'
  and llinkid like 'LLK-%';
