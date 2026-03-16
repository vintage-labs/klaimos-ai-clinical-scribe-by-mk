// =============================================================================
// BillingSettings — src/components/settings/BillingSettings.tsx
// Billing and subscription management with plan comparison and invoice history.
// =============================================================================

import { useState, useCallback } from 'react'
type PlanTier = 'free' | 'plus' | 'pro' | 'team' | 'enterprise'
import { Button, Badge } from '@/components/ui'
import { cn, formatDate } from '@/lib/utils'
import {
  CreditCard,
  CheckCircle2,
  Crown,
  Zap,
  Users,
  Download,
} from 'lucide-react'

interface PlanInfo {
  tier: PlanTier
  name: string
  price: string
  period: string
  icon: React.ReactNode
  features: string[]
  highlight?: boolean
}

const PLANS: PlanInfo[] = [
  {
    tier: 'free',
    name: 'Free',
    price: '$0',
    period: 'forever',
    icon: <Zap size={20} />,
    features: [
      '5 AI actions per month',
      'Basic templates',
      'Single user',
      'Community support',
    ],
  },
  {
    tier: 'plus',
    name: 'Plus',
    price: '$29',
    period: '/month',
    icon: <Crown size={20} />,
    features: [
      'Unlimited AI actions',
      'All templates',
      '1 user',
      'Priority email support',
      'Custom voice presets',
    ],
  },
  {
    tier: 'pro',
    name: 'Pro',
    price: '$59',
    period: '/month',
    icon: <CreditCard size={20} />,
    highlight: true,
    features: [
      'Everything in Plus',
      'EHR integration',
      'Clinical coding (ICD/CPT)',
      'Evidence engine',
      'Priority support',
      'API access',
    ],
  },
  {
    tier: 'team',
    name: 'Team',
    price: '$99',
    period: '/month',
    icon: <Users size={20} />,
    features: [
      'Everything in Pro',
      'Team collaboration',
      'Shared templates',
      'Admin dashboard',
      'Audit logs',
      'Dedicated support',
    ],
  },
]

const MOCK_INVOICES = [
  {
    id: 'inv-001',
    date: '2026-03-01T00:00:00Z',
    amount: '$59.00',
    status: 'paid' as const,
    plan: 'Pro',
  },
  {
    id: 'inv-002',
    date: '2026-02-01T00:00:00Z',
    amount: '$59.00',
    status: 'paid' as const,
    plan: 'Pro',
  },
  {
    id: 'inv-003',
    date: '2026-01-01T00:00:00Z',
    amount: '$59.00',
    status: 'paid' as const,
    plan: 'Pro',
  },
]

export function BillingSettings() {
  const [currentPlan] = useState<PlanTier>('pro')
  const [upgradeSuccess, setUpgradeSuccess] = useState(false)

  const handleUpgrade = useCallback((tier: PlanTier) => {
    // Mock upgrade
    setUpgradeSuccess(true)
    setTimeout(() => setUpgradeSuccess(false), 3000)
  }, [])

  return (
    <div className="space-y-8">
      <div>
        <h3 className="font-heading text-lg font-semibold text-text-primary">
          Billing & Subscription
        </h3>
        <p className="text-sm text-text-secondary">
          Manage your subscription plan and view billing history.
        </p>
      </div>

      {/* ── Current plan banner ───────────────────────────────────────── */}
      <div className="flex items-center justify-between rounded-lg border border-primary-200 bg-primary-50 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-100">
            <CreditCard size={20} className="text-primary-600" />
          </div>
          <div>
            <p className="font-medium text-text-primary">
              Current Plan:{' '}
              <span className="text-primary-600 capitalize">{currentPlan}</span>
            </p>
            <p className="text-xs text-text-secondary">
              Next billing date: April 1, 2026
            </p>
          </div>
        </div>
        <Badge variant="default">Active</Badge>
      </div>

      {/* ── Plan comparison ──────────────────────────────────────────── */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PLANS.map((plan) => {
          const isCurrent = currentPlan === plan.tier
          const isUpgrade =
            !isCurrent &&
            PLANS.findIndex((p) => p.tier === plan.tier) >
              PLANS.findIndex((p) => p.tier === currentPlan)

          return (
            <div
              key={plan.tier}
              className={cn(
                'relative flex flex-col rounded-lg border-2 p-4 transition-all',
                isCurrent
                  ? 'border-primary-500 bg-primary-50/50 ring-1 ring-primary-500'
                  : plan.highlight
                    ? 'border-primary-200 bg-surface'
                    : 'border-border bg-surface'
              )}
            >
              {/* Current badge */}
              {isCurrent && (
                <Badge variant="default" className="absolute -top-2.5 left-3 text-[10px]">
                  Current Plan
                </Badge>
              )}

              {/* Most popular badge */}
              {plan.highlight && !isCurrent && (
                <Badge variant="accent" className="absolute -top-2.5 left-3 text-[10px]">
                  Most Popular
                </Badge>
              )}

              {/* Icon + name */}
              <div className="flex items-center gap-2 mt-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-secondary">
                  {plan.icon}
                </div>
                <span className="font-heading text-base font-semibold">
                  {plan.name}
                </span>
              </div>

              {/* Price */}
              <div className="mt-3">
                <span className="font-heading text-2xl font-bold text-text-primary">
                  {plan.price}
                </span>
                <span className="text-sm text-text-secondary">{plan.period}</span>
              </div>

              {/* Features */}
              <ul className="mt-4 flex-1 space-y-2">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-xs text-text-secondary">
                    <CheckCircle2
                      size={13}
                      className="mt-0.5 shrink-0 text-success-600"
                    />
                    {feature}
                  </li>
                ))}
              </ul>

              {/* Action */}
              <div className="mt-4">
                {isCurrent ? (
                  <Button size="sm" variant="outline" className="w-full" disabled>
                    Current Plan
                  </Button>
                ) : isUpgrade ? (
                  <Button
                    size="sm"
                    className="w-full"
                    onClick={() => handleUpgrade(plan.tier)}
                  >
                    Upgrade
                  </Button>
                ) : (
                  <Button size="sm" variant="outline" className="w-full" disabled>
                    Downgrade
                  </Button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* ── Upgrade success ──────────────────────────────────────────── */}
      {upgradeSuccess && (
        <div className="flex items-center gap-2 rounded-lg bg-success-50 px-4 py-3 text-sm text-success-700 animate-fade-in">
          <CheckCircle2 size={16} />
          Plan upgrade initiated. You will receive a confirmation email shortly.
        </div>
      )}

      {/* ── Billing history ──────────────────────────────────────────── */}
      <div className="space-y-3">
        <h4 className="font-medium text-text-primary">Billing History</h4>

        <div className="rounded-lg border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-secondary">
                <th className="px-4 py-2.5 text-left text-xs font-medium text-text-secondary">
                  Date
                </th>
                <th className="px-4 py-2.5 text-left text-xs font-medium text-text-secondary">
                  Plan
                </th>
                <th className="px-4 py-2.5 text-left text-xs font-medium text-text-secondary">
                  Amount
                </th>
                <th className="px-4 py-2.5 text-left text-xs font-medium text-text-secondary">
                  Status
                </th>
                <th className="px-4 py-2.5 text-right text-xs font-medium text-text-secondary">
                  Invoice
                </th>
              </tr>
            </thead>
            <tbody>
              {MOCK_INVOICES.map((invoice) => (
                <tr key={invoice.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-2.5 text-text-primary">
                    {formatDate(invoice.date)}
                  </td>
                  <td className="px-4 py-2.5 text-text-secondary">{invoice.plan}</td>
                  <td className="px-4 py-2.5 text-text-primary font-medium">
                    {invoice.amount}
                  </td>
                  <td className="px-4 py-2.5">
                    <Badge variant="success" className="text-[10px]">
                      {invoice.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <Button size="sm" variant="ghost">
                      <Download size={13} />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
