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
import { useState } from "react";

function CreateProfileForm() {

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState(''); 
  
  function handleSubmit(e) {
    e.preventDefault()
    if (password !== confirmPassword) {
      alert('As senhas não coincidem.')
      return
    }
    console.log(email, password)
  }

  return (    
    <Card className="w-4/5 h-11/12 bg-black/60 border-cyan-500/30 shadow-[0_0_30px_rgba(34,211,238,0.35)]       hover:shadow-[0_0_50px_rgba(34,211,238,0.5)] transition-all duration-500 flex flex-col overflow-hidden">
      <CardHeader className="text-center space-y-4 shrink-0">
        <CardTitle className="text-4xl font-black tracking-tighter text-fuchsia-500 drop-shadow-[0_0_10px_rgba(217,70,239,0.8)]">
          NOVO_PERFIL
        </CardTitle>
        <CardDescription className="text-lg leading-relaxed text-fuchsia-200/60 uppercase tracking-widest">
          Inicie_sua_jornada_na_Trilha_Neon
        </CardDescription>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col justify-center py-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid gap-3">
            <Label htmlFor="email" className="text-sm font-mono uppercase tracking-widest text-fuchsia-400">
              email_usuário
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="user@neon.com"
              required
              maxLength={50}
              className="h-14 text-xl px-6 bg-black/40 border-fuchsia-500/20 text-white placeholder:text-white/20 focus-visible:ring-fuchsia-500 focus-visible:ring-offset-0 focus-visible:border-fuchsia-500 focus-visible:shadow-[0_0_15px_rgba(217,70,239,0.4)] transition-all duration-300"
              value={email.toLowerCase()}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="grid gap-3">
            <Label htmlFor="password" className="text-sm font-mono uppercase tracking-widest text-fuchsia-400">
              chave_acesso
            </Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              required
              minLength={6}
              maxLength={10}
              className="h-14 text-xl px-6 bg-black/40 border-fuchsia-500/20 text-white placeholder:text-white/20 focus-visible:ring-fuchsia-500 focus-visible:ring-offset-0 focus-visible:border-fuchsia-500 focus-visible:shadow-[0_0_15px_rgba(217,70,239,0.4)] transition-all duration-300"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="grid gap-3">
            <Label htmlFor="confirmPassword" className="text-sm font-mono uppercase tracking-widest text-fuchsia-400">
              confirmar_chave
            </Label>
            <Input
              id="confirmPassword"
              type="password"
              placeholder="••••••••"
              required
              minLength={6}
              maxLength={10}
              className="h-14 text-xl px-6 bg-black/40 border-fuchsia-500/20 text-white placeholder:text-white/20 focus-visible:ring-fuchsia-500 focus-visible:ring-offset-0 focus-visible:border-fuchsia-500 focus-visible:shadow-[0_0_15px_rgba(217,70,239,0.4)] transition-all duration-300"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
        </form>
      </CardContent>

      <CardFooter className="flex flex-col gap-4 mt-auto pb-8">
        <Button
          type="submit"
          className="w-full h-16 text-xl font-black uppercase tracking-[0.2em] bg-fuchsia-600 text-white border-none shadow-[0_0_20px_rgba(217,70,239,0.5)] hover:bg-fuchsia-500 hover:shadow-[0_0_35px_rgba(217,70,239,0.8)] hover:-translate-y-1 transition-all duration-300"
        >
          FINALIZAR_REGISTRO
        </Button>
      </CardFooter>
    </Card>
  );
}

export default CreateProfileForm