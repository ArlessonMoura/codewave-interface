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
import useAppTransition from "./hooks/useAppTransition";

function LoginForm() {
  const { navigateWithTransition } = useAppTransition()

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  function handleSubmit(e) {
    e.preventDefault()
    console.log(email, password)
    const success = true;

    if (success) {
      navigateWithTransition("/home")
    }
    
  }

  return (    
    <Card className="w-4/5 h-11/12 bg-black/60 border-fuchsia-500/30 shadow-[0_0_30px_rgba(34,211,238,0.35)] hover:shadow-[0_0_50px_rgba(34,211,238,0.5)]"> 

      <CardHeader className="text-center space-y-4">
        <CardTitle className="text-4xl font-black tracking-tighter text-fuchsia-500 drop-shadow-[0_0_10px_rgba(217,70,239,0.8)]">
          LOGIN
        </CardTitle>
        <CardDescription className="text-lg leading-relaxed text-fuchsia-200/60 uppercase tracking-widest">
          Acesse_a_interface_da_Trilha_Neon
        </CardDescription>            
      </CardHeader>

      <CardContent className="flex-1 flex flex-col justify-center py-12">
        <form id="login-form" onSubmit={handleSubmit} className="space-y-12">          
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
                chave_acesso
              </Label>
              <a href="#" className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors underline-offset-4 hover:underline">
                Esqueceu a chave?
              </a>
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

      <CardFooter className="flex flex-col gap-6 mt-auto">
        <Button
          form="login-form" 
          type="submit" 
          className="w-full h-16 text-xl font-black uppercase tracking-[0.2em] bg-fuchsia-600 text-white border-none shadow-[0_0_20px_rgba(217,70,239,0.5)] hover:bg-fuchsia-500 hover:shadow-[0_0_35px_rgba(217,70,239,0.8)] hover:-translate-y-1 transition-all duration-300"
        >
          EXECUTAR_LOGIN
        </Button>

        <Button 
          variant="outline" 
          className="w-full h-14 text-lg font-bold uppercase tracking-widest border-cyan-500/50 text-cyan-400 bg-transparent hover:bg-cyan-500/10 hover:text-cyan-300 hover:shadow-[0_0_15px_rgba(6,182,212,0.3)] transition-all duration-300"
        >
          CRIAR_NOVO_PERFIL
        </Button>          
      </CardFooter>
    </Card>     
  );
}

export default LoginForm