import { generateTrackingScript } from '@/lib/analytics/tracker';

interface AnalyticsScriptProps {
  profileId: string;
}

export function AnalyticsScript({ profileId }: AnalyticsScriptProps) {
  const script = generateTrackingScript(profileId);

  return (
    <script
      dangerouslySetInnerHTML={{ __html: script }}
      data-analytics="link2me"
    />
  );
}
