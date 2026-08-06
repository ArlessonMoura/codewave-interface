import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from 'react';

const handleFinalRegister = async (e) => {
    e.preventDefault();
    // Aqui entra sua lógica de Auth do Supabase e depois 
    // um Update na tabela invite_keys para setar is_used: true
  };

function SendInviteToken() {
  const [inviteKey, setInviteKey] = useState(''); 
  let loading = false; 
  
  return (
    <Card className="w-4/5 h-11/12 bg-black/60 border-fuchsia-500/30 shadow-[0_0_30px_rgba(34,211,238,0.35)] hover:shadow-[0_0_50px_rgba(34,211,238,0.5)] transition-all duration-500">
      <CardHeader className="text-center space-y-4">
        <CardTitle className="text-4xl font-black tracking-tighter text-fuchsia-500 drop-shadow-[0_0_10px_rgba(217,70,239,0.8)]">
          ACESSO
        </CardTitle>
        <CardDescription className="text-lg leading-relaxed text-fuchsia-200/60 uppercase tracking-widest">
          Insira_seu_token_de_convite
        </CardDescription>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col justify-center py-12">
        <form onSubmit={handleFinalRegister} className="space-y-12">
          <div className="grid gap-4">
            <Label className="text-sm font-mono uppercase tracking-widest text-fuchsia-400 text-center">
              token_de_convite_criptografado
            </Label>
            <Input
              className="h-16 text-2xl px-6 bg-black/40 border-fuchsia-500/20 text-white text-center tracking-[0.5em] placeholder:text-white/10 focus-visible:ring-fuchsia-500 focus-visible:border-fuchsia-500 focus-visible:shadow-[0_0_15px_rgba(217,70,239,0.4)] transition-all duration-300"
              placeholder="XXXXXXXXXX"
              maxLength={10}
              minLength={10}
              required
              value={inviteKey.toUpperCase()}
              onChange={(e) => setInviteKey(e.target.value)}
            />
          </div>
        </form>
      </CardContent>

      <CardFooter className="flex flex-col gap-6 mt-auto">
        <Button
          disabled={loading}
          type="submit"
          onClick={handleFinalRegister}
          className="w-full h-16 font-black uppercase tracking-[0.2em] bg-fuchsia-600 text-white border-none shadow-[0_0_20px_rgba(217,70,239,0.5)] hover:bg-fuchsia-500 hover:shadow-[0_0_35px_rgba(217,70,239,0.8)] hover:-translate-y-1 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "VALIDANDO..." : "VERIFICAR_AUTORIZAÇÃO"}
        </Button>
      </CardFooter>
    </Card>
  );
    
}

export default SendInviteToken;