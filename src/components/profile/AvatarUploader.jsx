import { useRef, useState } from "react";
import PropTypes from "prop-types";
import { Camera, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { profileService } from "@/services/profileService";

function getInitials(name, email) {
  const source = (name || email || "TN").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function AvatarUploader({ onUploaded, compact = false }) {
  const { user, profile, isDevPreview, refreshProfile } = useAuth();
  const fileInputRef = useRef(null);
  const [localPreview, setLocalPreview] = useState(null);
  const [busy, setBusy] = useState(false);

  const currentUrl =
    localPreview !== null ? localPreview : (profile?.avatar_url ?? "");
  const initials = getInitials(profile?.full_name, user?.email);

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setBusy(true);
    try {
      const url = await profileService.uploadAvatar(
        isDevPreview ? null : user?.id,
        file
      );
      setLocalPreview(url);
      if (!isDevPreview) {
        await refreshProfile();
      }
      onUploaded?.(url);
      toast.success("AVATAR_ATUALIZADO_COM_SUCESSO");
    } catch (err) {
      toast.error(
        err?.message === "FORMATO_AVATAR_INVÁLIDO"
          ? "USE_PNG_JPG_WEBP_OU_GIF"
          : err?.message === "AVATAR_MUITO_GRANDE"
            ? "FOTO_DEVE_TER_NO_MÁXIMO_2MB"
            : "ERRO_AO_ENVIAR_AVATAR"
      );
    } finally {
      setBusy(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleRemove() {
    setBusy(true);
    try {
      if (!isDevPreview && user?.id) {
        await profileService.removeAvatar(user.id);
        await refreshProfile();
      }
      setLocalPreview("");
      onUploaded?.(null);
      toast.success("AVATAR_REMOVIDO");
    } catch {
      toast.error("ERRO_AO_REMOVER_AVATAR");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className={`flex flex-wrap items-center gap-4 rounded-xl border border-secondary/30 bg-black/35 ${
        compact ? "p-3.5" : "p-4"
      }`}
    >
      <Avatar
        className={`${
          compact ? "size-16" : "size-20"
        } rounded-2xl ring-2 ring-secondary/60`}
      >
        {currentUrl && (
          <AvatarImage
            src={currentUrl}
            alt="Foto de perfil"
            className="rounded-2xl object-cover"
          />
        )}
        <AvatarFallback className="rounded-2xl bg-gradient-to-br from-primary/40 to-secondary/35 font-mono text-2xl font-bold text-foreground">
          {initials}
        </AvatarFallback>
      </Avatar>

      <div className="min-w-0 flex-1 space-y-2">
        <div>
          <p className="font-mono text-sm font-bold uppercase tracking-[0.14em] text-secondary">
            FOTO_DE_PERFIL (AVATAR)
          </p>
          <p className="text-sm text-foreground/80">
            Envie uma foto do seu computador ou celular (PNG, JPG, WebP ou GIF
            até 2 MB).
          </p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          className="hidden"
          onChange={handleFileChange}
        />

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            disabled={busy}
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-10 border-secondary/50 bg-secondary/12 px-4 font-mono text-xs font-bold uppercase tracking-[0.14em] text-secondary hover:bg-secondary/22"
          >
            <Camera className="size-4" />
            {busy ? "ENVIANDO..." : "ESCOLHER_FOTO"}
          </Button>

          {currentUrl && (
            <Button
              type="button"
              disabled={busy}
              variant="ghost"
              onClick={handleRemove}
              className="min-h-10 px-3 font-mono text-xs uppercase text-red-300 hover:bg-destructive/15"
            >
              <Trash2 className="size-4" />
              REMOVER
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

AvatarUploader.propTypes = {
  onUploaded: PropTypes.func,
  compact: PropTypes.bool,
};
