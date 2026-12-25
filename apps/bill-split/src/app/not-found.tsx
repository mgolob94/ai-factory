import { NotFoundNotice } from "@/components/app/not-found-notice";
import { PageLink } from "@/components/app/page-link";

export default function NotFound() {
  return (
    <div className="px-[min(0.75rem,3.75vw)] py-3 sm:py-12">
      <main>
        <NotFoundNotice />
      </main>
      <PageLink to="calculator" />
    </div>
  );
}
