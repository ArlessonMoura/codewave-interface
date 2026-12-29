import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { mergeAttributes, Node } from "@tiptap/core";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import TaskItem from "@tiptap/extension-task-item";
import TaskList from "@tiptap/extension-task-list";
import Underline from "@tiptap/extension-underline";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  AlertTriangle,
  Bold,
  CheckSquare,
  ClipboardList,
  Code,
  Heading1,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Lightbulb,
  Link2,
  List,
  ListOrdered,
  MousePointerClick,
  Pilcrow,
  Quote,
  Rocket,
  Underline as UnderlineIcon,
  Upload,
  Video,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ALLOWED_IFRAME_HOSTS,
  normalizeEmbedUrl,
} from "@/lib/sanitizeHtml";

// =============================================================================
// Extensões Tiptap customizadas para saída HTML canônica (.cw-lesson-prose)
// =============================================================================

const IframeEmbedNode = Node.create({
  name: "iframeEmbed",
  group: "block",
  atom: true,
  addAttributes() {
    return {
      src: { default: null },
      title: { default: "Conteúdo incorporado" },
    };
  },
  parseHTML() {
    return [{ tag: "iframe[src]" }];
  },
  renderHTML({ HTMLAttributes }) {
    return [
      "iframe",
      mergeAttributes(HTMLAttributes, {
        loading: "lazy",
        allowfullscreen: "true",
      }),
    ];
  },
});

const CtaButtonNode = Node.create({
  name: "ctaButton",
  group: "block",
  atom: true,
  addAttributes() {
    return {
      href: { default: "https://" },
      label: { default: "ACESSAR_RECURSO" },
    };
  },
  parseHTML() {
    return [{ tag: "a.cw-btn-cta[href]" }];
  },
  renderHTML({ HTMLAttributes }) {
    return [
      "p",
      {},
      [
        "a",
        {
          class: "cw-btn-cta",
          href: HTMLAttributes.href,
          target: "_blank",
          rel: "noopener noreferrer",
        },
        HTMLAttributes.label,
      ],
    ];
  },
});

const CalloutNode = Node.create({
  name: "cwCallout",
  group: "block",
  content: "inline*",
  addAttributes() {
    return {
      variant: { default: "tip" },
    };
  },
  parseHTML() {
    return [{ tag: "div[data-cw-callout]" }];
  },
  renderHTML({ HTMLAttributes }) {
    const variant = HTMLAttributes.variant || "tip";
    return [
      "div",
      {
        class: `cw-callout-${variant}`,
        "data-cw-callout": variant,
      },
      0,
    ];
  },
});

const InteractiveFormNode = Node.create({
  name: "cwFormBlock",
  group: "block",
  atom: true,
  addAttributes() {
    return {
      formId: { default: "" },
      formType: { default: "quiz" },
      payloadEncoded: { default: "{}" },
      summaryLabel: { default: "Formulário interativo" },
    };
  },
  parseHTML() {
    return [
      {
        tag: 'div[data-cw-block="form"]',
        getAttrs: (el) => ({
          formId: el.getAttribute("data-cw-form-id") || `form-${Date.now()}`,
          formType: el.getAttribute("data-cw-form-type") || "quiz",
          payloadEncoded: el.getAttribute("data-cw-form-payload") || "{}",
          summaryLabel: el.textContent || "Formulário interativo",
        }),
      },
    ];
  },
  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      {
        "data-cw-block": "form",
        "data-cw-form-id": HTMLAttributes.formId,
        "data-cw-form-type": HTMLAttributes.formType,
        "data-cw-form-payload": HTMLAttributes.payloadEncoded,
        class: "cw-callout-tip",
      },
      HTMLAttributes.summaryLabel,
    ];
  },
});

export function RichLessonEditor({
  lessonKey,
  initialHtml,
  onChange,
  onUploadImage,
}) {
  const fileInputRef = useRef(null);
  const [activeToolModal, setActiveToolModal] = useState(null);

  // Campos dos painéis guiados
  const [linkText, setLinkText] = useState("");
  const [linkUrl, setLinkUrl] = useState("https://");
  const [btnLabel, setBtnLabel] = useState("ABRIR_DOCUMENTAÇÃO");
  const [btnUrl, setBtnUrl] = useState("https://");
  const [imgUrl, setImgUrl] = useState("");
  const [imgAlt, setImgAlt] = useState("");
  const [uploadingImg, setUploadingImg] = useState(false);
  const [embedUrl, setEmbedUrl] = useState("");
  const [embedTitle, setEmbedTitle] = useState("Vídeo da aula");

  // Campos de Formulário Interativo (TASK-031)
  const [formType, setFormType] = useState("quiz");
  const [formTitle, setFormTitle] = useState("");
  const [quizOptA, setQuizOptA] = useState("");
  const [quizOptB, setQuizOptB] = useState("");
  const [quizOptC, setQuizOptC] = useState("");
  const [quizCorrect, setQuizCorrect] = useState(0);
  const [checklistLines, setChecklistLines] = useState(
    "Criar repositório no GitHub\nImplementar requisitos do módulo\nTestar responsividade"
  );
  const [projectDesc, setProjectDesc] = useState(
    "Envie o link do repositório GitHub e, se publicado, a URL do deploy."
  );

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          target: "_blank",
          rel: "noopener noreferrer",
        },
      }),
      Image,
      TaskList,
      TaskItem.configure({ nested: true }),
      IframeEmbedNode,
      CtaButtonNode,
      CalloutNode,
      InteractiveFormNode,
    ],
    content: initialHtml || "<p></p>",
    editorProps: {
      attributes: {
        class:
          "cw-lesson-prose min-h-[420px] p-5 focus:outline-none text-base",
      },
    },
    onUpdate({ editor: ed }) {
      onChange({
        json: ed.getJSON(),
        html: ed.getHTML(),
      });
    },
  });

  // Atualiza conteúdo quando o Adm Master troca de aula no Explorer
  useEffect(() => {
    if (!editor) return;
    const current = editor.getHTML();
    if (initialHtml && current !== initialHtml) {
      editor.commands.setContent(initialHtml, false);
    }
  }, [lessonKey, initialHtml, editor]);

  if (!editor) return null;

  function insertLink(e) {
    e.preventDefault();
    const url = linkUrl.trim();
    if (!url.startsWith("http")) {
      toast.error("INFORME_UMA_URL_COMEÇANDO_COM_HTTPS://");
      return;
    }
    if (linkText.trim()) {
      editor
        .chain()
        .focus()
        .insertContent(`<a href="${url}" target="_blank" rel="noopener noreferrer">${linkText.trim()}</a> `)
        .run();
    } else {
      editor.chain().focus().setLink({ href: url }).run();
    }
    setLinkText("");
    setLinkUrl("https://");
    setActiveToolModal(null);
  }

  function insertCtaButton(e) {
    e.preventDefault();
    const url = btnUrl.trim();
    if (!url.startsWith("http")) {
      toast.error("INFORME_UMA_URL_VÁLIDA_PARA_O_BOTÃO");
      return;
    }
    editor
      .chain()
      .focus()
      .insertContent({
        type: "ctaButton",
        attrs: { href: url, label: btnLabel.trim() || "ACESSAR" },
      })
      .run();
    setActiveToolModal(null);
  }

  async function handleImageFileUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const url = await onUploadImage(file);
      if (url) {
        editor
          .chain()
          .focus()
          .setImage({ src: url, alt: imgAlt.trim() || file.name })
          .run();
        toast.success("IMAGEM_INSERIDA_NA_AULA");
        setActiveToolModal(null);
      }
    } catch {
      toast.error("ERRO_AO_ENVIAR_IMAGEM");
    } finally {
      setUploadingImg(false);
      e.target.value = "";
    }
  }

  function insertImageByUrl(e) {
    e.preventDefault();
    if (!imgUrl.trim().startsWith("http") && !imgUrl.trim().startsWith("/img/")) {
      toast.error("INFORME_UMA_URL_HTTPS_OU_/IMG/...");
      return;
    }
    editor
      .chain()
      .focus()
      .setImage({ src: imgUrl.trim(), alt: imgAlt.trim() || "Imagem da aula" })
      .run();
    setImgUrl("");
    setImgAlt("");
    setActiveToolModal(null);
  }

  function insertIframe(e) {
    e.preventDefault();
    const safeEmbed = normalizeEmbedUrl(embedUrl);
    if (!safeEmbed) {
      toast.error(
        "DOMÍNIO_NÃO_PERMITIDO — USE YOUTUBE, VIMEO, LOOM, CODEPEN, STACKBLITZ OU FIGMA"
      );
      return;
    }
    editor
      .chain()
      .focus()
      .insertContent({
        type: "iframeEmbed",
        attrs: { src: safeEmbed, title: embedTitle.trim() || "Vídeo da aula" },
      })
      .run();
    setEmbedUrl("");
    setActiveToolModal(null);
    toast.success("VÍDEO_OU_IFRAME_INCORPORADO");
  }

  function insertInteractiveForm(e) {
    e.preventDefault();
    const formId = `form-${Date.now()}`;
    let payload;
    let summaryLabel;

    if (formType === "quiz") {
      const options = [quizOptA, quizOptB, quizOptC]
        .map((s) => s.trim())
        .filter(Boolean);
      if (!formTitle.trim() || options.length < 2) {
        toast.error("PREENCHA_A_PERGUNTA_E_AO_MENOS_2_ALTERNATIVAS");
        return;
      }
      payload = {
        question: formTitle.trim(),
        options,
        correctIndex: Math.min(Number(quizCorrect), options.length - 1),
      };
      summaryLabel = `[QUIZ INTERATIVO] ${formTitle.trim()}`;
    } else if (formType === "checklist") {
      const items = checklistLines
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      if (items.length === 0) {
        toast.error("ADICIONE_AO_MENOS_UM_ITEM_NO_CHECKLIST");
        return;
      }
      payload = {
        title: formTitle.trim() || "Checklist prático da aula",
        items,
      };
      summaryLabel = `[CHECKLIST INTERATIVO] ${payload.title} (${items.length} itens)`;
    } else {
      payload = {
        title: formTitle.trim() || "Entrega do projeto prático",
        description: projectDesc.trim(),
      };
      summaryLabel = `[ENTREGA DE PROJETO] ${payload.title}`;
    }

    editor
      .chain()
      .focus()
      .insertContent({
        type: "cwFormBlock",
        attrs: {
          formId,
          formType,
          payloadEncoded: encodeURIComponent(JSON.stringify(payload)),
          summaryLabel,
        },
      })
      .run();

    setFormTitle("");
    setQuizOptA("");
    setQuizOptB("");
    setQuizOptC("");
    setActiveToolModal(null);
    toast.success("FORMULÁRIO_INTERATIVO_ADICIONADO");
  }

  function insertCallout(variant, defaultText) {
    editor
      .chain()
      .focus()
      .insertContent({
        type: "cwCallout",
        attrs: { variant },
        content: [{ type: "text", text: defaultText }],
      })
      .run();
  }

  const toolBtn = (active) =>
    `inline-flex h-9 items-center gap-1.5 rounded-md border px-2.5 font-mono text-xs transition-colors ${
      active
        ? "border-secondary bg-secondary/20 text-secondary"
        : "border-secondary/25 bg-black/40 text-foreground/90 hover:border-secondary/60 hover:text-secondary"
    }`;

  return (
    <div className="flex h-full flex-col bg-[#0c061d]/90">
      {/* Toolbar Intuitiva de Presets (100% em Português + Baixa Visão Friendly) */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-secondary/25 bg-[#080316] p-2.5">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          className={toolBtn(editor.isActive("heading", { level: 1 }))}
          title="Título principal (H1)"
        >
          <Heading1 className="size-4" />
          <span>Título</span>
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={toolBtn(editor.isActive("heading", { level: 2 }))}
          title="Seção (H2)"
        >
          <Heading2 className="size-4" />
          <span>Seção</span>
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          className={toolBtn(editor.isActive("heading", { level: 3 }))}
          title="Subtítulo (H3)"
        >
          <Heading3 className="size-4" />
          <span>Subtítulo</span>
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().setParagraph().run()}
          className={toolBtn(editor.isActive("paragraph"))}
          title="Parágrafo"
        >
          <Pilcrow className="size-4" />
          <span>Texto</span>
        </button>

        <span className="mx-1 h-5 w-px bg-secondary/25" aria-hidden="true" />

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={toolBtn(editor.isActive("bold"))}
          title="Negrito"
        >
          <Bold className="size-4" />
          <span>Negrito</span>
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          className={toolBtn(editor.isActive("underline"))}
          title="Sublinhado"
        >
          <UnderlineIcon className="size-4" />
          <span>Sublinhado</span>
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={toolBtn(editor.isActive("italic"))}
          title="Itálico"
        >
          <Italic className="size-4" />
        </button>

        <span className="mx-1 h-5 w-px bg-secondary/25" aria-hidden="true" />

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={toolBtn(editor.isActive("bulletList"))}
          title="Lista com marcadores"
        >
          <List className="size-4" />
          <span>Lista</span>
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={toolBtn(editor.isActive("orderedList"))}
          title="Lista numerada"
        >
          <ListOrdered className="size-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleTaskList().run()}
          className={toolBtn(editor.isActive("taskList"))}
          title="Lista de tarefas"
        >
          <CheckSquare className="size-4" />
        </button>

        <span className="mx-1 h-5 w-px bg-secondary/25" aria-hidden="true" />

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          className={toolBtn(editor.isActive("codeBlock"))}
          title="Bloco de código"
        >
          <Code className="size-4" />
          <span>Código</span>
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={toolBtn(editor.isActive("blockquote"))}
          title="Citação"
        >
          <Quote className="size-4" />
        </button>
        <button
          type="button"
          onClick={() => insertCallout("tip", "Dica importante: escreva aqui.")}
          className={toolBtn(false)}
          title="Caixa de dica"
        >
          <Lightbulb className="size-4 text-secondary" />
          <span>Dica</span>
        </button>
        <button
          type="button"
          onClick={() => insertCallout("warn", "Atenção: detalhe crítico.")}
          className={toolBtn(false)}
          title="Caixa de atenção"
        >
          <AlertTriangle className="size-4 text-amber-300" />
        </button>
        <button
          type="button"
          onClick={() =>
            insertCallout("project", "Desafio prático: aplique este conceito.")
          }
          className={toolBtn(false)}
          title="Caixa de projeto prático"
        >
          <Rocket className="size-4 text-primary" />
        </button>

        <span className="mx-1 h-5 w-px bg-secondary/25" aria-hidden="true" />

        <button
          type="button"
          onClick={() =>
            setActiveToolModal(activeToolModal === "link" ? null : "link")
          }
          className={toolBtn(activeToolModal === "link")}
        >
          <Link2 className="size-4" />
          <span>Link</span>
        </button>
        <button
          type="button"
          onClick={() =>
            setActiveToolModal(activeToolModal === "button" ? null : "button")
          }
          className={toolBtn(activeToolModal === "button")}
        >
          <MousePointerClick className="size-4" />
          <span>Botão</span>
        </button>
        <button
          type="button"
          onClick={() =>
            setActiveToolModal(activeToolModal === "image" ? null : "image")
          }
          className={toolBtn(activeToolModal === "image")}
        >
          <ImagePlus className="size-4" />
          <span>Imagem</span>
        </button>
        <button
          type="button"
          onClick={() =>
            setActiveToolModal(activeToolModal === "iframe" ? null : "iframe")
          }
          className={toolBtn(activeToolModal === "iframe")}
        >
          <Video className="size-4" />
          <span>Vídeo / Iframe</span>
        </button>
        <button
          type="button"
          onClick={() =>
            setActiveToolModal(activeToolModal === "form" ? null : "form")
          }
          className={toolBtn(activeToolModal === "form")}
        >
          <ClipboardList className="size-4 text-[#c4ff00]" />
          <span>Formulário</span>
        </button>
      </div>

      {/* Painéis Guiados de Inserção (Link / Botão / Imagem / Vídeo / Formulário) */}
      {activeToolModal === "link" && (
        <form
          onSubmit={insertLink}
          className="flex flex-wrap items-end gap-2.5 border-b border-secondary/30 bg-black/55 p-3.5"
        >
          <div className="grid flex-1 gap-1">
            <Label className="font-mono text-xs text-secondary">
              Texto do link (opcional se houver seleção)
            </Label>
            <Input
              placeholder="Documentação oficial MDN"
              value={linkText}
              onChange={(e) => setLinkText(e.target.value)}
              className="ova-input-hud h-10 text-sm"
            />
          </div>
          <div className="grid flex-1 gap-1">
            <Label className="font-mono text-xs text-secondary">URL *</Label>
            <Input
              required
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              className="ova-input-hud h-10 text-sm"
            />
          </div>
          <Button type="submit" className="ova-btn-cyber h-10 font-mono text-xs">
            INSERIR_LINK
          </Button>
        </form>
      )}

      {activeToolModal === "button" && (
        <form
          onSubmit={insertCtaButton}
          className="flex flex-wrap items-end gap-2.5 border-b border-secondary/30 bg-black/55 p-3.5"
        >
          <div className="grid flex-1 gap-1">
            <Label className="font-mono text-xs text-secondary">
              Rótulo do botão *
            </Label>
            <Input
              required
              value={btnLabel}
              onChange={(e) => setBtnLabel(e.target.value)}
              className="ova-input-hud h-10 text-sm"
            />
          </div>
          <div className="grid flex-1 gap-1">
            <Label className="font-mono text-xs text-secondary">
              Link de destino *
            </Label>
            <Input
              required
              type="url"
              value={btnUrl}
              onChange={(e) => setBtnUrl(e.target.value)}
              className="ova-input-hud h-10 text-sm"
            />
          </div>
          <Button type="submit" className="ova-btn-cyber h-10 font-mono text-xs">
            INSERIR_BOTÃO
          </Button>
        </form>
      )}

      {activeToolModal === "image" && (
        <div className="space-y-3 border-b border-secondary/30 bg-black/55 p-3.5">
          <div className="flex flex-wrap items-end gap-2.5">
            <div className="grid flex-1 gap-1">
              <Label className="font-mono text-xs text-secondary">
                Descrição acessível da imagem (alt)
              </Label>
              <Input
                placeholder="Ex.: Diagrama de requisição HTTP"
                value={imgAlt}
                onChange={(e) => setImgAlt(e.target.value)}
                className="ova-input-hud h-10 text-sm"
              />
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageFileUpload}
              className="hidden"
            />
            <Button
              type="button"
              disabled={uploadingImg}
              onClick={() => fileInputRef.current?.click()}
              className="ova-btn-cyber h-10 font-mono text-xs"
            >
              <Upload className="size-4" />
              {uploadingImg ? "ENVIANDO..." : "SUBIR_ARQUIVO"}
            </Button>
          </div>

          <form onSubmit={insertImageByUrl} className="flex flex-wrap gap-2">
            <Input
              placeholder="Ou cole a URL da imagem (https://... ou /img/...)"
              value={imgUrl}
              onChange={(e) => setImgUrl(e.target.value)}
              className="ova-input-hud h-10 flex-1 text-sm"
            />
            <Button
              type="submit"
              variant="outline"
              className="h-10 border-secondary/45 bg-secondary/10 font-mono text-xs text-secondary"
            >
              INSERIR_POR_URL
            </Button>
          </form>
        </div>
      )}

      {activeToolModal === "iframe" && (
        <form
          onSubmit={insertIframe}
          className="space-y-2.5 border-b border-secondary/30 bg-black/55 p-3.5"
        >
          <div className="flex flex-wrap items-end gap-2.5">
            <div className="grid flex-1 gap-1">
              <Label className="font-mono text-xs text-secondary">
                Link do vídeo ou incorporação (YouTube, Vimeo, Loom, CodePen, StackBlitz, Figma) *
              </Label>
              <Input
                required
                type="url"
                placeholder="https://www.youtube.com/watch?v=..."
                value={embedUrl}
                onChange={(e) => setEmbedUrl(e.target.value)}
                className="ova-input-hud h-10 text-sm"
              />
            </div>
            <div className="grid w-56 gap-1">
              <Label className="font-mono text-xs text-secondary">Título</Label>
              <Input
                value={embedTitle}
                onChange={(e) => setEmbedTitle(e.target.value)}
                className="ova-input-hud h-10 text-sm"
              />
            </div>
            <Button
              type="submit"
              className="ova-btn-cyber h-10 font-mono text-xs"
            >
              INCORPORAR
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Domínios autorizados (RNF-013):{" "}
            {ALLOWED_IFRAME_HOSTS.slice(0, 7).join(", ")}...
          </p>
        </form>
      )}

      {activeToolModal === "form" && (
        <form
          onSubmit={insertInteractiveForm}
          className="space-y-3 border-b border-secondary/30 bg-black/55 p-4"
        >
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: "quiz", label: "Quiz de fixação" },
              { id: "checklist", label: "Checklist prático" },
              { id: "project", label: "Entrega de projeto" },
            ].map((item) => (
              <Button
                key={item.id}
                type="button"
                size="sm"
                variant={formType === item.id ? "default" : "outline"}
                onClick={() => setFormType(item.id)}
                className={
                  formType === item.id
                    ? "ova-btn-cyber h-9 font-mono text-xs"
                    : "h-9 border-secondary/35 bg-black/35 font-mono text-xs text-foreground/80"
                }
              >
                {item.label}
              </Button>
            ))}
          </div>

          <Input
            required
            placeholder={
              formType === "quiz"
                ? "Pergunta do quiz"
                : formType === "checklist"
                  ? "Título do checklist prático"
                  : "Título da entrega do projeto"
            }
            value={formTitle}
            onChange={(e) => setFormTitle(e.target.value)}
            className="ova-input-hud h-10 text-sm"
          />

          {formType === "quiz" && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <Input
                required
                placeholder="Alternativa A"
                value={quizOptA}
                onChange={(e) => setQuizOptA(e.target.value)}
                className="ova-input-hud h-9 text-sm"
              />
              <Input
                required
                placeholder="Alternativa B"
                value={quizOptB}
                onChange={(e) => setQuizOptB(e.target.value)}
                className="ova-input-hud h-9 text-sm"
              />
              <Input
                placeholder="Alternativa C (opcional)"
                value={quizOptC}
                onChange={(e) => setQuizOptC(e.target.value)}
                className="ova-input-hud h-9 text-sm"
              />
              <div className="flex items-center gap-2 sm:col-span-3">
                <Label className="font-mono text-xs text-secondary">
                  Resposta correta:
                </Label>
                <select
                  value={quizCorrect}
                  onChange={(e) => setQuizCorrect(Number(e.target.value))}
                  className="ova-input-hud h-9 rounded-md px-3 text-sm text-foreground"
                >
                  <option value={0}>Alternativa A</option>
                  <option value={1}>Alternativa B</option>
                  <option value={2}>Alternativa C</option>
                </select>
              </div>
            </div>
          )}

          {formType === "checklist" && (
            <textarea
              rows={3}
              value={checklistLines}
              onChange={(e) => setChecklistLines(e.target.value)}
              placeholder="Um item por linha..."
              className="ova-input-hud w-full rounded-md p-2.5 text-sm text-foreground"
            />
          )}

          {formType === "project" && (
            <Input
              value={projectDesc}
              onChange={(e) => setProjectDesc(e.target.value)}
              placeholder="Instruções para entrega do projeto"
              className="ova-input-hud h-10 text-sm"
            />
          )}

          <div className="flex justify-end">
            <Button
              type="submit"
              className="ova-btn-cyber h-10 font-mono text-xs font-bold uppercase"
            >
              INSERIR_FORMULÁRIO_NA_AULA
            </Button>
          </div>
        </form>
      )}

      {/* Área Editável Principal */}
      <div className="flex-1 overflow-y-auto">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}

RichLessonEditor.propTypes = {
  lessonKey: PropTypes.string.isRequired,
  initialHtml: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  onUploadImage: PropTypes.func.isRequired,
};
