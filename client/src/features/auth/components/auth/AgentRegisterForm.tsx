import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useRegisterAgent } from "../../../agent/hooks/agent-transit/useRegisterAgent";
import { agentRegisterSchema, type AgentRegisterFormData } from "../../../agent/validations/agent-auth.validation";


const fieldClass = "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-50";

export default function AgentRegisterForm() {
  const navigate = useNavigate();
  const { mutate, isPending } = useRegisterAgent();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<AgentRegisterFormData>({
    resolver: zodResolver(agentRegisterSchema),
    defaultValues: { name: "", email: "", phone: "", password: "", confirmPassword: "" },
  });

  const password = watch("password");
  const score = [password.length >= 8, /[A-Z]/.test(password), /[a-z]/.test(password), /[0-9]/.test(password)].filter(Boolean).length;
  const strength = score <= 1 ? "Weak" : score === 2 ? "Fair" : score === 3 ? "Good" : "Strong";
  const strengthColor = score <= 1 ? "bg-red-500" : score === 2 ? "bg-amber-500" : "bg-emerald-600";

  const onSubmit = (values: AgentRegisterFormData) => {
    mutate(
      {
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        password: values.password,
        phone: values.phone?.trim() || undefined,
      },
      {
        onSuccess: (response) => {
          toast.success(response.message || "Agent account created successfully.");
          navigate("/agent/login", { replace: true });
        },
        onError: (error: unknown) => {
          const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
          toast.error(message || "Unable to create your Agent account.");
        },
      },
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div>
        <label htmlFor="agent-name" className="mb-2 block text-sm font-semibold text-slate-700">Full name</label>
        <input id="agent-name" autoComplete="name" placeholder="Enter your full name" disabled={isPending} className={fieldClass} {...register("name")} />
        {errors.name && <p className="mt-1.5 text-xs text-red-600" role="alert">{errors.name.message}</p>}
      </div>

      <div>
        <label htmlFor="agent-email" className="mb-2 block text-sm font-semibold text-slate-700">Email address</label>
        <input id="agent-email" type="email" autoComplete="email" placeholder="name@example.com" disabled={isPending} className={fieldClass} {...register("email")} />
        {errors.email && <p className="mt-1.5 text-xs text-red-600" role="alert">{errors.email.message}</p>}
      </div>

      <div>
        <label htmlFor="agent-phone" className="mb-2 block text-sm font-semibold text-slate-700">Phone number <span className="font-normal text-slate-400">(optional)</span></label>
        <input id="agent-phone" type="tel" autoComplete="tel" placeholder="Enter phone number" disabled={isPending} className={fieldClass} {...register("phone")} />
        {errors.phone && <p className="mt-1.5 text-xs text-red-600" role="alert">{errors.phone.message}</p>}
      </div>

      <div>
        <label htmlFor="agent-password" className="mb-2 block text-sm font-semibold text-slate-700">Password</label>
        <div className="relative">
          <input id="agent-password" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="At least 8 characters" disabled={isPending} className={`${fieldClass} pr-12`} {...register("password")} />
          <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-500 hover:text-emerald-700">
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {password.length > 0 && (
          <div className="mt-2">
            <div className="h-1.5 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full transition-all ${strengthColor}`} style={{ width: `${score * 25}%` }} /></div>
            <p className="mt-1 text-xs text-slate-500">Password strength: <span className="font-semibold text-slate-700">{strength}</span></p>
          </div>
        )}
        {errors.password && <p className="mt-1.5 text-xs text-red-600" role="alert">{errors.password.message}</p>}
      </div>

      <div>
        <label htmlFor="agent-confirm-password" className="mb-2 block text-sm font-semibold text-slate-700">Confirm password</label>
        <div className="relative">
          <input id="agent-confirm-password" type={showConfirmPassword ? "text" : "password"} autoComplete="new-password" placeholder="Re-enter your password" disabled={isPending} className={`${fieldClass} pr-12`} {...register("confirmPassword")} />
          <button type="button" onClick={() => setShowConfirmPassword((value) => !value)} aria-label={showConfirmPassword ? "Hide confirmation password" : "Show confirmation password"} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-500 hover:text-emerald-700">
            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {errors.confirmPassword && <p className="mt-1.5 text-xs text-red-600" role="alert">{errors.confirmPassword.message}</p>}
      </div>

      <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-3 text-xs leading-5 text-emerald-900">
        Your account will be registered with the Agent role. Access to records and actions is controlled by the system.
      </div>

      <button type="submit" disabled={isPending} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-800 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-60">
        {isPending && <Loader2 size={18} className="animate-spin" />}
        {isPending ? "Creating account..." : "Create Agent account"}
      </button>

      <p className="pt-1 text-center text-sm text-slate-500">
        Already registered? <Link to="/agent/login" className="font-bold text-emerald-700 hover:text-emerald-900">Sign in</Link>
      </p>
    </form>
  );
}
