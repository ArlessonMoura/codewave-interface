-- =============================================================================
-- Migration 008 (v2.0): Grade Flexível de Aulas por Dia e Integração Google Calendar
-- Permite definir dias da semana com horários independentes de início e fim,
-- fuso horário e link do Google Meet por turma.
-- =============================================================================

alter table public.cohorts
  add column if not exists class_schedule jsonb not null default '[]'::jsonb,
  add column if not exists timezone text not null default 'America/Sao_Paulo',
  add column if not exists meeting_url text;
