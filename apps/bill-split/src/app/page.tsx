import { BillSplitter } from "@/components/app/bill-splitter";
import { PageLink } from "@/components/app/page-link";

export default function Home() {
  return (
    <div className="px-[min(0.75rem,3.75vw)] py-3 sm:py-12">
      <main>
        <BillSplitter />
      </main>
      <PageLink to="privacy" />
    </div>
  );
}
