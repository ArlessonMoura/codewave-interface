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


function EditProfileForm() {

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');  
  function handleSubmit(e) {
    e.preventDefault()
    console.log(email, password)
  }

    return (    
      <Card className="w-4/5 h-11/12 bg-black/60 border-cyan-500/30 shadow-[0_0_30px_rgba(34,211,238,0.35)] hover:shadow-[0_0_50px_rgba(34,211,238,0.5)] transition-all duration-500 flex flex-col overflow-hidden">
        <CardHeader className="text-center space-y-4 shrink-0">
          <CardTitle className="text-4xl font-black tracking-tighter text-fuchsia-500 drop-shadow-[0_0_10px_rgba(217,70,239,0.8)]">
            EDITAR_PERFIL
          </CardTitle>
          <CardDescription className="text-lg leading-relaxed text-fuchsia-200/60 uppercase tracking-widest">
            Atualize_suas_credenciais_de_acesso
          </CardDescription>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col justify-center py-12">
          <form onSubmit={handleSubmit} className="space-y-12">
            <div className="grid gap-4">
              <Label htmlFor="email" className="text-sm font-mono uppercase tracking-widest text-fuchsia-400">
                email_usuário
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="user@neon.com"
                required
                maxLength={50}
                className="h-16 text-xl px-6 bg-black/40 border-fuchsia-500/20 text-white placeholder:text-white/20 focus-visible:ring-fuchsia-500 focus-visible:ring-offset-0 focus-visible:border-fuchsia-500 focus-visible:shadow-[0_0_15px_rgba(217,70,239,0.4)] transition-all duration-300"
                value={email.toLowerCase()}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="grid gap-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-sm font-mono uppercase tracking-widest text-fuchsia-400">
                  nova_chave_acesso
                </Label>
                <span className="text-[10px] font-mono text-cyan-500/60 tracking-tighter uppercase">
                  [limite: 6-10 chars]
                </span>
              </div>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                required
                minLength={6}
                maxLength={10}
                className="h-16 text-xl px-6 bg-black/40 border-fuchsia-500/20 text-white placeholder:text-white/20 focus-visible:ring-fuchsia-500 focus-visible:ring-offset-0 focus-visible:border-fuchsia-500 focus-visible:shadow-[0_0_15px_rgba(217,70,239,0.4)] transition-all duration-300"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </form>
        </CardContent>

        <CardFooter className="flex flex-col gap-6 mt-auto pb-8">
          <Button
            type="submit"
            className="w-full h-16 text-xl font-black uppercase tracking-[0.2em] bg-fuchsia-600 text-white border-none shadow-[0_0_20px_rgba(217,70,239,0.5)] hover:bg-fuchsia-500 hover:shadow-[0_0_35px_rgba(217,70,239,0.8)] hover:-translate-y-1 transition-all duration-300"
          >
            ATUALIZAR_DADOS
          </Button>
        </CardFooter>
      </Card>            
  
  );
}

export default EditProfileForm