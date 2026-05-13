import type { LucideIcon } from 'lucide-react';
import { Sparkles } from 'lucide-react';
import { Card, CardBody } from '@/components/h2o/ui/card';
import { Badge } from '@/components/h2o/ui/badge';

interface PagePlaceholderProps {
  title: string;
  description: string;
  icon: LucideIcon;
  features: string[];
}

export function PagePlaceholder({ title, description, icon: Icon, features }: PagePlaceholderProps) {
  return (
    <Card>
      <CardBody>
        <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-sky-500 text-white shadow-lg shadow-indigo-500/30">
            <Icon className="h-7 w-7" />
          </div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-900">{title}</h2>
          <p className="max-w-lg text-sm text-slate-500">{description}</p>
          <Badge tone="violet">
            <Sparkles className="h-3 w-3" /> Coming soon
          </Badge>

          <div className="mt-4 grid w-full max-w-2xl gap-2 sm:grid-cols-2">
            {features.map((f) => (
              <div
                key={f}
                className="rounded-lg bg-slate-50 px-3 py-2 text-left text-xs text-slate-700 ring-1 ring-slate-100"
              >
                • {f}
              </div>
            ))}
          </div>
        </div>
      </CardBody>
    </Card>
  );
}
