import { PageLink } from "@/components/app/page-link";
import { PrivacyNotice } from "@/components/app/privacy-notice";

export default function PrivacyPage() {
  return (
    <div className="px-[min(0.75rem,3.75vw)] py-3 sm:py-12">
      <main>
        <PrivacyNotice />
      </main>
      <PageLink to="calculator" />
    </div>
  );
}
