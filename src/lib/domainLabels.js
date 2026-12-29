export const ACCESS_STATUS_LABELS = {
  active: "Ativo",
  grace_period: "Em atraso (tolerância)",
  blocked_overdue: "Bloqueado por inadimplência",
  blocked_manual: "Bloqueado pela coordenação",
  alumni_active: "Concluinte (+1 ano)",
  expired_post_grad: "Prazo pós-curso encerrado",
};

export const GUARDIAN_STATUS_LABELS = {
  pending: "Pendente",
  verified: "Aprovado",
  rejected: "Recusado",
};

export const COHORT_STATUS_LABELS = {
  open: "Inscrições abertas",
  active: "Em andamento",
  completed: "Concluída",
  archived: "Arquivada",
};

export const AUDIT_ACTION_LABELS = {
  create: "Criação",
  update: "Atualização",
  override: "Alteração de acesso",
  discount: "Desconto manual",
  soft_delete: "Arquivamento",
  hard_delete: "Exclusão definitiva",
  publish: "Publicação",
};

export function getAccessStatusLabel(status) {
  return ACCESS_STATUS_LABELS[status] ?? "Ativo";
}

export function getGuardianStatusLabel(status) {
  return GUARDIAN_STATUS_LABELS[status] ?? "Pendente";
}

export function getCohortStatusLabel(status) {
  return COHORT_STATUS_LABELS[status] ?? status;
}

export function getAuditActionLabel(action) {
  return AUDIT_ACTION_LABELS[action] ?? action;
}
