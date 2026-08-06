// import { supabase } from '@/lib/supabase';
// import { useState } from "react";
// import { toast } from "sonner";




// export const UseSupabase = async (e) => {

//   const [loading, setLoading] = useState(false)

//   e.preventDefault();
//   setLoading(true);

//   try {
//     // 1. Verifica se a chave existe e não foi usada
//     const { data, error } = await supabase
//       .from('invite_keys')
//       .select('*')
//       .eq('key', inviteKey)
//       .eq('is_used', false)
//       .single();

//     if (error || !data) {
//       toast.error("CHAVE_INVÁLIDA_OU_JÁ_UTILIZADA");
//       setLoading(false);
//       return;
//     }

//     // 2. Chave válida! Avança para o registro
//     toast.success("ACESSO_AUTORIZADO");
//     setStep(2);
//   } catch (err) {
//     toast.error("ERRO_DE_CONEXÃO");
//   } finally {
//     setLoading(false);
//   }
// };