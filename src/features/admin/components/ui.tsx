/**
 * Admin UI 프리미티브
 * Apple + Linear 스타일: 얇은 테두리, 낮은 채도, 넉넉한 여백
 * 모든 관리자 서브페이지가 이 컴포넌트들로 구성됩니다.
 */

interface AdminSectionProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  badge?: React.ReactNode;
}

/** 관리자 페이지의 기본 카드 컨테이너 */
export function AdminSection({ title, description, children, badge }: AdminSectionProps) {
  return (
    <section className="admin-glass flex flex-col gap-5 p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold tracking-wide">{title}</h2>
          {description && <p className="mt-1 text-xs admin-text-muted">{description}</p>}
        </div>
        {badge}
      </div>
      {children}
    </section>
  );
}

interface AdminInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

/** 관리자 패널용 인풋 — 일반 학생 인풋과 시각적으로 구분 */
export function AdminInput({ label, error, className = "", ...props }: AdminInputProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-xs font-medium admin-text-muted">{label}</label>}
      <input
        {...props}
        className={`admin-border rounded-lg border bg-transparent px-3 py-2 text-sm placeholder:admin-text-muted focus:outline-none focus:ring-1 focus:ring-[hsl(var(--admin-accent))] ${className}`}
      />
      {error && <p className="text-xs admin-danger">{error}</p>}
    </div>
  );
}

interface AdminTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export function AdminTextarea({ label, error, className = "", ...props }: AdminTextareaProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-xs font-medium admin-text-muted">{label}</label>}
      <textarea
        {...props}
        className={`admin-border rounded-lg border bg-transparent p-3 text-sm placeholder:admin-text-muted focus:outline-none focus:ring-1 focus:ring-[hsl(var(--admin-accent))] ${className}`}
      />
      {error && <p className="text-xs admin-danger">{error}</p>}
    </div>
  );
}

interface AdminSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
}

export function AdminSelect({ label, error, options, className = "", ...props }: AdminSelectProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-xs font-medium admin-text-muted">{label}</label>}
      <select
        {...props}
        className={`admin-border rounded-lg border bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[hsl(var(--admin-accent))] ${className}`}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-[hsl(222_16%_13%)]">
            {o.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs admin-danger">{error}</p>}
    </div>
  );
}

interface AdminButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "danger" | "ghost";
  size?: "sm" | "md";
}

export function AdminButton({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}: AdminButtonProps) {
  const base = "inline-flex items-center gap-2 rounded-lg font-medium transition-opacity hover:opacity-90 disabled:opacity-40";
  const variants = {
    primary: "bg-[hsl(var(--admin-accent))] text-[hsl(222_18%_9%)]",
    danger: "bg-red-500/90 text-white",
    ghost: "border admin-border admin-text-muted hover:bg-white/5",
  };
  const sizes = { sm: "px-3 py-1.5 text-xs", md: "px-4 py-2 text-sm" };

  return (
    <button {...props} className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}>
      {children}
    </button>
  );
}

interface StatusDotProps {
  status: "operational" | "degraded" | "down" | "active" | "inactive";
}

export function StatusDot({ status }: StatusDotProps) {
  const colors: Record<StatusDotProps["status"], string> = {
    operational: "bg-emerald-400",
    active: "bg-emerald-400",
    degraded: "bg-amber-400",
    down: "bg-red-500",
    inactive: "bg-zinc-600",
  };
  return (
    <span className="relative flex h-2 w-2">
      {(status === "operational" || status === "active") && (
        <span className={`absolute inline-flex h-full w-full animate-ping rounded-full ${colors[status]} opacity-40`} />
      )}
      <span className={`relative inline-flex h-2 w-2 rounded-full ${colors[status]}`} />
    </span>
  );
}

interface AdminToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
  description?: string;
}

/** 시각적으로 명확한 토글 스위치 */
export function AdminToggle({ checked, onChange, disabled, label, description }: AdminToggleProps) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4">
      {(label || description) && (
        <div>
          {label && <p className="text-sm font-medium">{label}</p>}
          {description && <p className="mt-0.5 text-xs admin-text-muted">{description}</p>}
        </div>
      )}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none disabled:opacity-40 ${
          checked ? "bg-[hsl(var(--admin-accent))]" : "bg-zinc-700"
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg transition-transform ${
            checked ? "translate-x-4" : "translate-x-0"
          }`}
        />
      </button>
    </label>
  );
}

export function AdminBadge({
  children,
  variant = "default",
}: {
  children: React.ReactNode;
  variant?: "default" | "success" | "warning" | "danger";
}) {
  const variants = {
    default: "border-zinc-700 text-zinc-400",
    success: "border-emerald-800 text-emerald-400",
    warning: "border-amber-800 text-amber-400",
    danger: "border-red-900 text-red-400",
  };
  return (
    <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${variants[variant]}`}>
      {children}
    </span>
  );
}
