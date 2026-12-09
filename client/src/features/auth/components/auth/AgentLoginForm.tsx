import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuthStore } from "../../../../store/auth.store";
import { queryClient } from "../../../../lib/react-query";
import { useLoginAgent } from "../../../agent/hooks/agent-transit/useLoginAgent";
import { agentLoginSchema, type AgentLoginFormData } from "../../../agent/validations/agent-auth.validation";

const fieldClass = "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-50";

export default function AgentLoginForm() {
  const navigate = useNavigate();
  const { mutate, isPending } = useLoginAgent();
  const [showPassword, setShowPassword] = useState(false);
  const login = useAuthStore((state) => state.login);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AgentLoginFormData>({
    resolver: zodResolver(agentLoginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (values: AgentLoginFormData) => {
    mutate(values, {
      onSuccess: (response) => {
        login(response.user, response.token);
        queryClient.removeQueries({ queryKey: ["current-user"] });
        toast.success("Agent login successful.");
        navigate("/agent-transits", { replace: true });
      },
      onError: () => {
        // Keep the message generic; the server does not reveal account existence or role details.
        toast.error("Invalid Agent email or password.");
      },
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <div>
        <label htmlFor="agent-login-email" className="mb-2 block text-sm font-semibold text-slate-700">Email address</label>
        <input id="agent-login-email" type="email" autoComplete="username" placeholder="Enter your email" disabled={isPending} className={fieldClass} {...register("email")} />
        {errors.email && <p className="mt-1.5 text-xs text-red-600" role="alert">{errors.email.message}</p>}
      </div>

      <div>
        <label htmlFor="agent-login-password" className="mb-2 block text-sm font-semibold text-slate-700">Password</label>
        <div className="relative">
          <input id="agent-login-password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" disabled={isPending} className={`${fieldClass} pr-12`} {...register("password")} />
          <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-500 hover:text-emerald-700">
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {errors.password && <p className="mt-1.5 text-xs text-red-600" role="alert">{errors.password.message}</p>}
      </div>

      <button type="submit" disabled={isPending} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-800 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-60">
        {isPending && <Loader2 size={18} className="animate-spin" />}
        {isPending ? "Signing in..." : "Sign in to Agent workspace"}
      </button>

      <p className="text-center text-sm text-slate-500">
        New Agent? <Link to="/agent/register" className="font-bold text-emerald-700 hover:text-emerald-900">Create an account</Link>
      </p>
    </form>
  );
}
