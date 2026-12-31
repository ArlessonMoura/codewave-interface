import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockAuthState = {
  user: { id: "stu-1", email: "aluno@neon.com" },
  profile: { full_name: "", role: "student" },
  isAdminMaster: false,
  isDevPreview: true,
  accessState: {
    status: "blocked_overdue",
    isBlocked: true,
    blockReason:
      "Seu acesso foi suspenso automaticamente após ultrapassar o limite de 10 dias de atraso na mensalidade.",
    daysOverdue: 12,
  },
  refreshProfile: vi.fn(),
  signOut: vi.fn(),
};

vi.mock("@/context/AuthContext", () => ({
  useAuth: () => mockAuthState,
}));

import { TechCatalog } from "@/components/dashboard/TechCatalog";
import { LessonRenderer } from "@/components/lesson/LessonRenderer";
import { StudioExplorer } from "@/components/studio/StudioExplorer";
import BlockedAccessPage from "@/pages/BlockedAccessPage";
import CompleteProfilePage from "@/pages/CompleteProfilePage";

describe("UI Estudante: Catálogo, Menor (< 18), Bloqueio e Renderização de Aula", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("TechCatalog exibe vitrine travada no bloco Especial e calcula progresso em O(1) via Set", () => {
    const sampleTracks = [
      {
        slug: "react",
        name: "React",
        block: "Front-end",
        extra: false,
        img: "data:image/svg+xml;base64,PHN2Zy8+",
        modules: [{ id: "m1", topics: ["JSX", "Hooks"] }],
      },
      {
        slug: "aws",
        name: "AWS",
        block: "Especial",
        extra: true,
        img: "data:image/svg+xml;base64,PHN2Zy8+",
        modules: [{ id: "m2", topics: ["IAM"] }],
      },
    ];

    render(
      <MemoryRouter>
        <TechCatalog
          technologies={sampleTracks}
          activeCategoryId="all"
          activeCategoryLabel="Visão Geral"
          canAccessExtra={false}
          completedSet={new Set(["m1::topic-0"])}
        />
      </MemoryRouter>
    );

    expect(screen.getByText("React")).toBeInTheDocument();
    expect(screen.getByText("01/02 CONCLUÍDOS")).toBeInTheDocument();
    expect(screen.getByText("AWS")).toBeInTheDocument();
    expect(screen.getByText("VITRINE")).toBeInTheDocument();
  });

  it("CompleteProfilePage exibe bloco obrigatório de Responsável Legal (LGPD) apenas para menores de 18 anos (BR-020)", async () => {
    const user = userEvent.setup();
    const yearNow = new Date().getFullYear();

    render(
      <MemoryRouter>
        <CompleteProfilePage />
      </MemoryRouter>
    );

    const birthInput = screen.getByLabelText(/data_de_nascimento/i);

    // Maior de idade -> bloco de responsável oculto
    await user.clear(birthInput);
    await user.type(birthInput, `${yearNow - 22}-05-10`);
    expect(
      screen.queryByText(/AUTORIZAÇÃO_DE_RESPONSÁVEL_LEGAL/i)
    ).not.toBeInTheDocument();

    // Menor de idade -> bloco de responsável obrigatório aparece
    await user.clear(birthInput);
    await user.type(birthInput, `${yearNow - 15}-05-10`);
    expect(
      screen.getByText(/AUTORIZAÇÃO_DE_RESPONSÁVEL_LEGAL/i)
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/cpf_do_responsável/i)).toBeInTheDocument();
  });

  it("BlockedAccessPage exibe motivo do bloqueio por inadimplência e contato WhatsApp (BR-021)", () => {
    render(
      <MemoryRouter>
        <BlockedAccessPage />
      </MemoryRouter>
    );

    expect(screen.getByText(/ACESSO_SUSPENSO/i)).toBeInTheDocument();
    expect(screen.getByText(/10 dias de atraso/i)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /REGULARIZAR_PELO_WHATSAPP/i })
    ).toBeInTheDocument();
  });

  it("LessonRenderer sanitiza XSS/iframe malicioso e renderiza bloco interativo de Quiz (BR-025, RNF-013)", async () => {
    const user = userEvent.setup();
    const quizPayload = encodeURIComponent(
      JSON.stringify({
        question: "Qual hook gerencia estado no React?",
        options: ["useState", "useSql"],
        correctIndex: 0,
      })
    );
    const html = `
      <h1>Introdução</h1>
      <script>window.__xss = true;</script>
      <iframe src="https://evil.invalid/hack"></iframe>
      <div data-cw-block="form" data-cw-form-id="q1" data-cw-form-type="quiz" data-cw-form-payload="${quizPayload}"></div>
    `;

    const { container } = render(
      <LessonRenderer html={html} lessonId="les-1" trackSlug="react" />
    );

    expect(container.querySelector("script")).toBeNull();
    expect(container.querySelector("iframe")).toBeNull();
    expect(screen.getByText("Introdução")).toBeInTheDocument();
    expect(
      screen.getByText("Qual hook gerencia estado no React?")
    ).toBeInTheDocument();

    await user.click(screen.getByText("useState"));
    await user.click(screen.getByRole("button", { name: /CONFERIR_RESPOSTA/i }));
    await waitFor(() => {
      expect(screen.getByText(/Acertou!/i)).toBeInTheDocument();
    });
  });

  it("LessonRenderer injeta botão COPIAR em blocos de código e copia em 1 clique", async () => {
    const user = userEvent.setup();
    const writeSpy = vi.spyOn(navigator.clipboard, "writeText");

    render(
      <LessonRenderer html="<h2>Exemplo</h2><pre><code>npm run dev</code></pre>" />
    );

    const copyBtn = await screen.findByRole("button", {
      name: /Copiar bloco de código/i,
    });
    await user.click(copyBtn);

    expect(writeSpy).toHaveBeenCalledWith("npm run dev");
    await waitFor(() => {
      expect(copyBtn).toHaveTextContent("COPIADO");
    });
  });
});

describe("UI Studio Code Wave: Explorer CRUD, Upload e Prompt IA (RF-024)", () => {
  it("StudioExplorer cria nova trilha e copia prompt de arte SVG para IA", async () => {
    const user = userEvent.setup();
    const writeSpy = vi.spyOn(navigator.clipboard, "writeText");
    const onCreateTrack = vi.fn().mockResolvedValue({ id: "trk-docker" });
    const tree = [
      {
        id: "trk-1",
        slug: "react",
        name: "React",
        block: "Front-end",
        img: "",
        modules: [
          {
            id: "mod-1",
            title: "Fundamentos",
            lessons: [{ id: "les-1", title: "JSX", status: "published" }],
          },
        ],
      },
    ];

    render(
      <StudioExplorer
        tree={tree}
        selectedLessonId="les-1"
        onSelectLesson={vi.fn()}
        onCreateTrack={onCreateTrack}
        onCreateModule={vi.fn()}
        onCreateLesson={vi.fn()}
        onDeleteLesson={vi.fn()}
      />
    );

    await user.click(screen.getByRole("button", { name: /^Disciplina$/i }));
    await user.type(
      screen.getByPlaceholderText(/Nome da disciplina/i),
      "Docker"
    );

    await user.click(
      screen.getByRole("button", { name: /Copiar prompt IA \(SVG\)/i })
    );
    expect(writeSpy).toHaveBeenCalledWith(
      expect.stringContaining("Docker")
    );

    await user.click(screen.getByRole("button", { name: /^Criar$/i }));
    await waitFor(() => {
      expect(onCreateTrack).toHaveBeenCalledWith({
        name: "Docker",
        blockId: "blk-fundamentos",
        block: "Fundamentos",
        img: "",
      });
    });
  });

  it("StudioExplorer permite criar novo bloco escolhendo ícone vetorial", async () => {
    const user = userEvent.setup();
    const onCreateBlock = vi.fn().mockResolvedValue({ id: "blk-cloud" });

    render(
      <StudioExplorer
        tree={[]}
        selectedLessonId={null}
        onSelectLesson={vi.fn()}
        onCreateBlock={onCreateBlock}
        onCreateTrack={vi.fn()}
        onCreateModule={vi.fn()}
        onCreateLesson={vi.fn()}
        onDeleteLesson={vi.fn()}
      />
    );

    await user.click(screen.getByRole("button", { name: /\+ Bloco/i }));
    await user.type(
      screen.getByPlaceholderText(/Nome do bloco/i),
      "DevOps & Cloud"
    );
    await user.click(screen.getByRole("button", { name: /Ícone Nuvem/i }));
    await user.click(screen.getByRole("button", { name: /^Criar$/i }));

    await waitFor(() => {
      expect(onCreateBlock).toHaveBeenCalledWith({
        name: "DevOps & Cloud",
        label: "DevOps & Cloud",
        iconName: "cloud",
        iconUrl: "",
        isExtra: false,
      });
    });
  });

  it("StudioExplorer permite criar nova Trilha com nome e subtítulo", async () => {
    const user = userEvent.setup();
    const onCreateJourney = vi.fn().mockResolvedValue({ id: "jrn-ia" });

    render(
      <StudioExplorer
        tree={[]}
        selectedLessonId={null}
        onSelectLesson={vi.fn()}
        onCreateJourney={onCreateJourney}
        onCreateTrack={vi.fn()}
        onCreateModule={vi.fn()}
        onCreateLesson={vi.fn()}
        onDeleteLesson={vi.fn()}
      />
    );

    await user.click(screen.getByRole("button", { name: /^Trilha$/i }));
    await user.type(
      screen.getByPlaceholderText(/Nome da trilha/i),
      "Trilha Roughnecks"
    );
    await user.click(screen.getByRole("button", { name: /^Criar$/i }));

    await waitFor(() => {
      expect(onCreateJourney).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Trilha Roughnecks",
          status: "published",
        })
      );
    });
  });
});
