-- =============================================================================
-- Migration 012: Alinhamento de Marca — Code Wave (Escola) e Trilha Neon (Jornada Full Stack)
-- =============================================================================

update public.journeys
set
  name = 'Trilha Neon',
  subtitle = 'Bootcamp Full Stack: do terminal ao deploy',
  description = 'Jornada carro-chefe da Escola Code Wave: Fundamentos, Front-end, Back-end e Módulo Especial com aulas ao vivo no Google Meet e projetos práticos no GitHub.',
  badge_label = 'CARRO-CHEFE',
  updated_at = now()
where slug = 'bootcamp-full-stack';
