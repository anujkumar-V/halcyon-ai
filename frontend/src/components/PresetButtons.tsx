import React from "react";
import { Zap } from "lucide-react";

export interface CrashPreset {
  id: string;
  name: string;
  badge: string;
  service: string;
  rawLog: string;
  vendorHint?: string;
  affectedUsers: number;
}

export const CRASH_PRESETS: CrashPreset[] = [
  {
    id: "stripe-outage",
    name: "Stripe Webhook 500 Spike",
    badge: "Vendor Outage + Secret Scrub",
    service: "payments-worker",
    vendorHint: "stripe",
    affectedUsers: 1420,
    rawLog: `2026-11-28 03:14:02.109 ERROR [stripe.webhook] StripeConnectionError: Connection to api.stripe.com:443 timed out after 30000ms.
Request ID: req_98f12aa31b5c
Authentication: Bearer sk_live_994821a8b9f012c4481
Target Account: acct_1N0B876X99184B
Customer Email: enterprise.buyer@megacorp.com
Payload: {"order_id": "ord_8829104", "amount": 450000, "currency": "usd", "client_secret": "pi_3MtwxX_secret_99812"}
Stack Trace:
  File "/srv/app/services/billing.py", line 142, in process_charge
    charge = stripe.Charge.create(amount=payload['amount'], currency='usd')
  File "/usr/local/lib/python3.11/site-packages/stripe/api_requestor.py", line 194, in request
    raise error.APIConnectionError("Connection to api.stripe.com timed out")
stripe.error.APIConnectionError: Connection to api.stripe.com:443 timed out.`,
  },
  {
    id: "postgres-pool",
    name: "Postgres Connection Pool Exhausted",
    badge: "Internal Code Bug",
    service: "checkout-api",
    affectedUsers: 3840,
    rawLog: `2026-11-28 03:22:15.892 FATAL [db.pool] sqlalchemy.exc.TimeoutError: QueuePool limit of size 20 overflow 10 reached, connection timed out, timeout 30.00
Database URI: postgres://db_master:SuperSecretPass2026!@pg-cluster.internal.acme.com:5432/orders_db
Pending transactions: 48 active, 112 queued
Exception in ASGI application:
  File "/srv/app/routes/checkout.py", line 88, in complete_order
    async with get_db_session() as session:
  File "/usr/local/lib/python3.11/site-packages/sqlalchemy/pool/base.py", line 378, in connect
    return _ConnectionFairy._checkout(self)
sqlalchemy.exc.TimeoutError: QueuePool limit reached. Threads leaking connections without session.close().`,
  },
  {
    id: "aws-edge-timeout",
    name: "AWS / Cloudflare Edge 524 Timeout",
    badge: "Cloud Infra Outage",
    service: "gateway-edge",
    vendorHint: "aws",
    affectedUsers: 6200,
    rawLog: `2026-11-28 03:41:59.431 CRITICAL [edge.proxy] Cloudflare 524 A timeout occurred between edge gateway and origin.
Origin Region: aws-us-east-1
AWS Access Key ID: AKIAIOSFODNN7EXAMPLE
S3 Endpoint: https://s3.us-east-1.amazonaws.com/assets.production.acme
HTTP Error 503: SlowDown - Please reduce your request rate.
Traceback (most recent call last):
  File "boto3/resources/factory.py", line 520, in do_action
    response = action(self, *args, **kwargs)
botocore.exceptions.ClientError: An error occurred (SlowDown) when calling the GetObject operation: Reduce request rate.`,
  },
];

interface PresetButtonsProps {
  onSelect: (preset: CrashPreset) => void;
  disabled?: boolean;
}

export const PresetButtons: React.FC<PresetButtonsProps> = ({
  onSelect,
  disabled,
}) => {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
        <span className="flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-amber-400" />
          1-Click 3 AM Crash Presets (For Judges):
        </span>
        <span className="text-[11px] text-zinc-500">
          Auto-populates real secrets & stack traces
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {CRASH_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(preset)}
            className="group text-left p-3 rounded-lg border border-zinc-800 bg-zinc-900/60 hover:bg-zinc-800/80 hover:border-zinc-700 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700/60 group-hover:border-zinc-600">
                {preset.badge}
              </span>
            </div>
            <div className="text-xs font-medium text-zinc-200 group-hover:text-white truncate">
              {preset.name}
            </div>
            <div className="text-[11px] font-mono text-zinc-500 mt-1 truncate">
              svc: {preset.service}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
