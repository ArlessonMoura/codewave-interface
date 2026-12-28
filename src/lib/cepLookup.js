export function onlyDigits(value = "") {
  return String(value).replace(/\D/g, "");
}

export function formatCep(value = "") {
  const digits = onlyDigits(value).slice(0, 8);
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

export function formatPhoneBr(value = "") {
  const digits = onlyDigits(value).slice(0, 11);
  if (!digits) return "";
  if (digits.length < 3) return `(${digits}`;
  const ddd = digits.slice(0, 2);
  const rest = digits.slice(2);
  const splitIdx = digits.length > 10 || rest.startsWith("9") ? 5 : 4;
  const part1 = rest.slice(0, splitIdx);
  const part2 = rest.slice(splitIdx);
  return `(${ddd}) ${part1}${part2 ? `-${part2}` : ""}`;
}

export function formatCpf(value = "") {
  const digits = onlyDigits(value).slice(0, 11);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
  if (digits.length <= 9) {
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
  }
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
}

export function isValidCpf(rawValue = "") {
  const cpf = onlyDigits(rawValue);
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) {
    return false;
  }

  let sum = 0;
  for (let i = 0; i < 9; i += 1) {
    sum += Number(cpf[i]) * (10 - i);
  }
  let check1 = (sum * 10) % 11;
  if (check1 === 10) check1 = 0;
  if (check1 !== Number(cpf[9])) return false;

  sum = 0;
  for (let i = 0; i < 10; i += 1) {
    sum += Number(cpf[i]) * (11 - i);
  }
  let check2 = (sum * 10) % 11;
  if (check2 === 10) check2 = 0;
  return check2 === Number(cpf[10]);
}

/**
 * Consulta endereço brasileiro por CEP via ViaCEP com timeout de 6s.
 * Em caso de indisponibilidade, retorna null sem lançar erro para permitir preenchimento manual.
 */
export async function lookupAddressByCep(rawCep) {
  const digits = onlyDigits(rawCep);
  if (digits.length !== 8) return null;

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 6000);

  try {
    const response = await fetch(`https://viacep.com.br/ws/${digits}/json/`, {
      signal: controller.signal,
    });
    if (!response.ok) return null;
    const data = await response.json();
    if (!data || data.erro) return null;

    return {
      street: data.logradouro ?? "",
      neighborhood: data.bairro ?? "",
      city: data.localidade ?? "",
      state: (data.uf ?? "").toUpperCase().slice(0, 2),
    };
  } catch {
    return null;
  } finally {
    window.clearTimeout(timeoutId);
  }
}
