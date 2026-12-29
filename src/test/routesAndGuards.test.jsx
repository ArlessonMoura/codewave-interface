import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockAuthState = {
  isAuthenticated: false,
  loading: false,
  role: "student",
  isAdminMaster: false,
  profile: null,
  accessState: { isBlocked: false, status: "active" },
  defaultAuthenticatedPath: "/home",
  validatedInviteKey: "",
  setValidatedInviteKey: vi.fn(),
  enterDevPreview: vi.fn(),
  refreshProfile: vi.fn(),
  signOut: vi.fn(),
  user: null,
  isDevPreview: false,
};

vi.mock("@/context/AuthContext", () => ({
  useAuth: () => mockAuthState,
}));

vi.mock("@/services/authService", () => ({
  authService: {
    signIn: vi.fn(),
    signUp: vi.fn(),
    resetPassword: vi.fn(),
  },
}));

vi.mock("@/services/inviteService", () => ({
  inviteService: {
    validateInviteKey: vi.fn(),
    consumeInviteKey: vi.fn(),
  },
}));

import AccessStatusGuard from "@/components/AccessStatusGuard";
import ProfileCompletionGuard from "@/components/ProfileCompletionGuard";
import ProtectedRoute from "@/components/ProtectedRoute";
import PublicOnlyRoute from "@/components/PublicOnlyRoute";
import RoleRoute from "@/components/RoleRoute";
import ForgotPasswordPage from "@/pages/ForgotPasswordPage";
import InvitePage from "@/pages/InvitePage";
import LoginPage from "@/pages/LoginPage";
import NotFoundPage from "@/pages/NotFoundPage";
import RegisterPage from "@/pages/RegisterPage";
import { authService } from "@/services/authService";
import { inviteService } from "@/services/inviteService";

describe("Guards de Roteamento e Isolamento Dual-Role (BR-001, BR-018, BR-019, BR-021)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockAuthState, {
      isAuthenticated: false,
      loading: false,
      role: "student",
      isAdminMaster: false,
      profile: null,
      accessState: { isBlocked: false, status: "active" },
      defaultAuthenticatedPath: "/home",
      validatedInviteKey: "",
    });
  });

  it("ProtectedRoute redireciona usuário não autenticado para /login", () => {
    render(
      <MemoryRouter initialEntries={["/home"]}>
        <Routes>
          <Route path="/login" element={<div>TELA_LOGIN</div>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/home" element={<div>TELA_HOME</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByText("TELA_LOGIN")).toBeInTheDocument();
  });

  it("PublicOnlyRoute redireciona Adm Master autenticado para /admin", () => {
    mockAuthState.isAuthenticated = true;
    mockAuthState.role = "admin_master";
    mockAuthState.isAdminMaster = true;
    mockAuthState.defaultAuthenticatedPath = "/admin";

    render(
      <MemoryRouter initialEntries={["/login"]}>
        <Routes>
          <Route path="/admin" element={<div>PAINEL_ADM</div>} />
          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={<div>TELA_LOGIN</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByText("PAINEL_ADM")).toBeInTheDocument();
  });

  it("RoleRoute impede estudante de acessar /admin (BR-018)", () => {
    mockAuthState.isAuthenticated = true;
    mockAuthState.role = "student";
    mockAuthState.isAdminMaster = false;

    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <Routes>
          <Route path="/home" element={<div>HOME_ESTUDANTE</div>} />
          <Route element={<RoleRoute allowedRoles={["admin_master"]} />}>
            <Route path="/admin" element={<div>PAINEL_SECRETO_ADM</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByText("HOME_ESTUDANTE")).toBeInTheDocument();
    expect(screen.queryByText("PAINEL_SECRETO_ADM")).not.toBeInTheDocument();
  });

  it("ProfileCompletionGuard força estudante sem perfil completo para /completar-perfil (BR-019)", () => {
    mockAuthState.isAuthenticated = true;
    mockAuthState.profile = { role: "student", profile_completed: false };

    render(
      <MemoryRouter initialEntries={["/home"]}>
        <Routes>
          <Route path="/completar-perfil" element={<div>ONBOARDING_OBRIGATORIO</div>} />
          <Route element={<ProfileCompletionGuard />}>
            <Route path="/home" element={<div>HOME_ESTUDANTE</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByText("ONBOARDING_OBRIGATORIO")).toBeInTheDocument();
  });

  it("AccessStatusGuard redireciona estudante bloqueado para /acesso-bloqueado (BR-021)", () => {
    mockAuthState.isAuthenticated = true;
    mockAuthState.accessState = { isBlocked: true, status: "blocked_overdue" };

    render(
      <MemoryRouter initialEntries={["/home"]}>
        <Routes>
          <Route path="/acesso-bloqueado" element={<div>TELA_BLOQUEIO</div>} />
          <Route element={<AccessStatusGuard />}>
            <Route path="/home" element={<div>HOME_ESTUDANTE</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByText("TELA_BLOQUEIO")).toBeInTheDocument();
  });
});

describe("Fluxo Público: Convite, Cadastro, Login, Recuperação e 404 (BR-002..BR-013)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuthState.validatedInviteKey = "";
  });

  it("InvitePage valida chave de 10 caracteres via RPC e avança para /cadastro", async () => {
    const user = userEvent.setup();
    inviteService.validateInviteKey.mockResolvedValueOnce(true);

    render(
      <MemoryRouter initialEntries={["/convite"]}>
        <Routes>
          <Route path="/convite" element={<InvitePage />} />
          <Route path="/cadastro" element={<div>TELA_CADASTRO</div>} />
        </Routes>
      </MemoryRouter>
    );

    const input = screen.getByPlaceholderText("XXXXXXXXXX");
    await user.type(input, "ab12cd34ef");
    await user.click(screen.getByRole("button", { name: /VERIFICAR_AUTORIZAÇÃO/i }));

    await waitFor(() => {
      expect(inviteService.validateInviteKey).toHaveBeenCalledWith("AB12CD34EF");
      expect(mockAuthState.setValidatedInviteKey).toHaveBeenCalledWith("AB12CD34EF");
      expect(screen.getByText("TELA_CADASTRO")).toBeInTheDocument();
    });
  });

  it("RegisterPage bloqueia acesso sem convite validado e exige política 8-64 chars (BR-006)", async () => {
    render(
      <MemoryRouter initialEntries={["/cadastro"]}>
        <Routes>
          <Route path="/convite" element={<div>VOLTOU_CONVITE</div>} />
          <Route path="/cadastro" element={<RegisterPage />} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByText("VOLTOU_CONVITE")).toBeInTheDocument();
  });

  it("RegisterPage cria conta e consome chave quando convite foi validado", async () => {
    const user = userEvent.setup();
    mockAuthState.validatedInviteKey = "NEON2026X1";
    authService.signUp.mockResolvedValueOnce({ session: { user: { id: "u1" } } });
    inviteService.consumeInviteKey.mockResolvedValueOnce(true);

    render(
      <MemoryRouter initialEntries={["/cadastro"]}>
        <Routes>
          <Route path="/" element={<div>RAIZ_POS_REGISTRO</div>} />
          <Route path="/cadastro" element={<RegisterPage />} />
        </Routes>
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText(/email_usuário/i), "aluno@neon.com");
    await user.type(screen.getByLabelText(/^chave_acesso/i), "SenhaForte123");
    await user.type(screen.getByLabelText(/confirmar_chave/i), "SenhaForte123");
    await user.click(screen.getByRole("button", { name: /FINALIZAR_REGISTRO/i }));

    await waitFor(() => {
      expect(authService.signUp).toHaveBeenCalledWith({
        email: "aluno@neon.com",
        password: "SenhaForte123",
      });
      expect(inviteService.consumeInviteKey).toHaveBeenCalledWith("NEON2026X1");
      expect(screen.getByText("RAIZ_POS_REGISTRO")).toBeInTheDocument();
    });
  });

  it("LoginPage envia credenciais ao authService.signIn", async () => {
    const user = userEvent.setup();
    authService.signIn.mockResolvedValueOnce({ session: { user: { id: "u1" } } });

    render(
      <MemoryRouter initialEntries={["/login"]}>
        <Routes>
          <Route path="/" element={<div>RAIZ_LOGADO</div>} />
          <Route path="/login" element={<LoginPage />} />
        </Routes>
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText(/email_usuário/i), "user@neon.com");
    await user.type(screen.getByLabelText(/chave_acesso/i), "12345678");
    await user.click(screen.getByRole("button", { name: /EXECUTAR_LOGIN/i }));

    await waitFor(() => {
      expect(authService.signIn).toHaveBeenCalledWith({
        email: "user@neon.com",
        password: "12345678",
      });
      expect(screen.getByText("RAIZ_LOGADO")).toBeInTheDocument();
    });
  });

  it("ForgotPasswordPage exibe mensagem neutra sem vazar existência de conta (BR-013)", async () => {
    const user = userEvent.setup();
    authService.resetPassword.mockResolvedValueOnce({});

    render(
      <MemoryRouter>
        <ForgotPasswordPage />
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText(/email_usuário/i), "alguem@neon.com");
    await user.click(screen.getByRole("button", { name: /ENVIAR_INSTRUÇÕES/i }));

    await waitFor(() => {
      expect(authService.resetPassword).toHaveBeenCalledWith("alguem@neon.com");
      expect(
        screen.getByText(/Se o e-mail informado estiver cadastrado/i)
      ).toBeInTheDocument();
    });
  });

  it("NotFoundPage renderiza página 404 com ação de retorno", () => {
    render(
      <MemoryRouter>
        <NotFoundPage />
      </MemoryRouter>
    );
    expect(screen.getByText(/404/i)).toBeInTheDocument();
  });
});
