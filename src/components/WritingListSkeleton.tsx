import Nav from "@/components/Nav";
import SiteFooter from "@/components/landing/SiteFooter";
import { THEMES } from "@/data/themes";

function SkeletonBlock({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`block animate-pulse rounded bg-[#E4DDD2] motion-reduce:animate-none ${className}`}
    />
  );
}

export default function WritingListSkeleton() {
  const theme = THEMES.product;

  return (
    <>
      <Nav theme={theme} activeSection="writing" />
      <main
        aria-busy="true"
        aria-label="Loading writings"
        className="min-h-screen bg-[#F2EEE6] pt-[92px] md:pt-[112px]"
      >
        <section className="mx-auto max-w-[1280px] px-5 pb-14 sm:px-6 md:px-8">
          <header className="pb-10 pt-4 md:pb-12 md:pt-6">
            <div className="mb-4 flex items-center gap-3">
              <SkeletonBlock className="h-px w-10" />
              <SkeletonBlock className="h-3 w-24 rounded-sm" />
            </div>
            <SkeletonBlock className="h-12 w-48 rounded-md md:h-14 md:w-60" />
            <div className="mt-4 space-y-2">
              <SkeletonBlock className="h-4 w-full max-w-[540px] rounded-sm" />
              <SkeletonBlock className="h-4 w-4/5 max-w-[430px] rounded-sm" />
            </div>
          </header>

          <ul className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 md:gap-6 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <li
                key={index}
                aria-hidden
                className="overflow-hidden rounded-[20px] border border-[#DAD3C8] bg-[#FBF9F5]"
              >
                <SkeletonBlock className="aspect-[16/9] rounded-none" />
                <div className="space-y-3 p-5 md:p-6">
                  <div className="flex items-center justify-between gap-4">
                    <SkeletonBlock className="h-3 w-16 rounded-sm" />
                    <SkeletonBlock className="h-3 w-20 rounded-sm" />
                  </div>
                  <SkeletonBlock className="h-6 w-11/12 rounded-sm" />
                  <SkeletonBlock className="h-4 w-full rounded-sm" />
                  <SkeletonBlock className="h-4 w-4/5 rounded-sm" />
                  <SkeletonBlock className="mt-2 h-3 w-24 rounded-sm" />
                </div>
              </li>
            ))}
          </ul>
        </section>

        <div className="h-px w-full bg-black/5" />
      </main>
      <SiteFooter />
    </>
  );
}
