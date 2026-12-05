import { z } from "zod"
import { signupRequestSchema } from "@/shared/contracts/auth"

export const signupFormSchema = signupRequestSchema
  .extend({
    name: z.string().trim().min(1, "Informe seu nome"),
    email: z.email("Informe um e-mail válido"),
    password: z.string().min(8, "A senha deve ter pelo menos 8 caracteres"),
    confirmPassword: z.string().min(1, "Confirme sua senha"),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "As senhas não conferem",
  })

export type SignupFormValues = z.infer<typeof signupFormSchema>
