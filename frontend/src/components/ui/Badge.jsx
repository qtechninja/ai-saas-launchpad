export default function Badge({ children, variant = 'primary', className = '' }) {
  const variants = {
    primary: 'badge-primary',
    success: 'badge-success',
    warning: 'badge-warning',
    danger: 'badge-danger',
    gray: 'badge bg-gray-100 text-gray-700',
  };

  return (
    <span className={`${variants[variant] || variants.primary} ${className}`}>
      {children}
    </span>
  );
}

export function RiskBadge({ level }) {
  const config = {
    high: { variant: 'danger', label: 'High Risk' },
    medium: { variant: 'warning', label: 'Medium Risk' },
    low: { variant: 'success', label: 'Low Risk' },
  };
  const { variant, label } = config[level] || config.medium;
  return <Badge variant={variant}>{label}</Badge>;
}

export function EffortBadge({ effort }) {
  const config = {
    low: { variant: 'success', label: 'Low Effort' },
    medium: { variant: 'warning', label: 'Medium Effort' },
    high: { variant: 'danger', label: 'High Effort' },
  };
  const { variant, label } = config[effort] || config.medium;
  return <Badge variant={variant}>{label}</Badge>;
}

export function PlanBadge({ plan }) {
  return plan === 'pro'
    ? <Badge variant="primary">Pro</Badge>
    : <Badge variant="gray">Free</Badge>;
}
