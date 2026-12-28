import { LoginForm } from "@/features/auth/components/login-form";
import { cn } from "@/lib/utils";

export function LoginFormPanel({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-1 flex-col items-center justify-center bg-[#F4F7FB] px-4 py-10 sm:px-8 lg:py-12",
        className,
      )}
    >
      <div className="w-full max-w-md rounded-2xl border border-[#D8E0E9] bg-white p-6 shadow-sm sm:p-8">
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#172536]">
          Iniciar sesión
        </h1>
        <div className="login-scope mt-6">
          <LoginForm />
        </div>
      </div>
    </div>
  );
}