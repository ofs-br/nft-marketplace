import { Skeleton } from '@/components/shared/skeleton'

/**
 * Loading placeholder that reuses the final page grids and heights, so the
 * content does not shift when the detail query resolves (no CLS).
 */
export function NftDetailSkeleton() {
  return (
    <>
      <div className="hidden lg:block" aria-busy="true" aria-label="Carregando NFT">
        <Skeleton className="h-gutter-md w-1/6 rounded-sm" />

        <div className="mt-10 grid grid-cols-[minmax(0,var(--container-detail-gallery))_minmax(0,var(--container-detail-copy))] justify-between gap-gutter-xl">
          <div className="flex gap-7">
            <div className="flex w-artwork-thumb flex-col gap-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton
                  key={index}
                  className="h-artwork-thumb w-artwork-thumb rounded-md"
                />
              ))}
            </div>
            <Skeleton className="h-artwork-main w-artwork-main rounded-md" />
          </div>

          <div className="flex min-w-0 flex-col gap-5">
            <Skeleton className="h-control w-3/4 rounded-sm" />
            <Skeleton className="h-icon-md w-1/3 rounded-sm" />
            <Skeleton className="h-gutter-md w-full rounded-sm" />
            <Skeleton className="h-gutter-md w-5/6 rounded-sm" />
            <div className="flex gap-2 pt-2">
              {Array.from({ length: 3 }).map((_, index) => (
                <Skeleton
                  key={index}
                  className="h-detail-chip-height w-1/6 rounded-full"
                />
              ))}
            </div>
            <Skeleton className="h-detail-stepper-height w-1/3 rounded-full" />
            <div className="flex gap-2">
              <Skeleton className="h-control w-detail-action rounded-cta" />
              <Skeleton className="h-control w-detail-action rounded-cta" />
            </div>
            <Skeleton className="h-gutter-md w-3/5 rounded-sm" />
            <Skeleton className="h-gutter-md w-2/5 rounded-sm" />
          </div>
        </div>

        <div className="mt-16 space-y-4">
          <Skeleton className="h-control-sm w-1/3 rounded-sm" />
          <Skeleton className="h-gutter-md w-full rounded-sm" />
          <Skeleton className="h-gutter-md w-5/6 rounded-sm" />
        </div>
      </div>

      <div
        className="-mx-page-margin -mt-gutter-xl pb-4 lg:hidden"
        aria-busy="true"
        aria-label="Carregando NFT"
      >
        <div className="min-h-detail-hero bg-[image:var(--gradient-detail-hero)] px-7 pb-8 pt-6">
          <div className="flex items-center justify-between">
            <Skeleton className="h-detail-round w-detail-round rounded-full" />
            <Skeleton className="h-detail-round w-detail-round rounded-full" />
          </div>
          <Skeleton className="mt-4 aspect-square w-full rounded-3xl" />
        </div>

        <div className="-mt-detail-sheet-overlap relative rounded-t-sheet bg-card px-6 pb-6 pt-8">
          <Skeleton className="h-control w-2/3 rounded-sm" />
          <Skeleton className="mt-4 h-gutter-md w-full rounded-sm" />
          <Skeleton className="mt-2 h-gutter-md w-5/6 rounded-sm" />
          <div className="mt-6 flex gap-2">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton
                key={index}
                className="h-detail-chip-height w-1/4 rounded-full"
              />
            ))}
          </div>
          <Skeleton className="mt-6 h-gutter-md w-3/4 rounded-sm" />
          <Skeleton className="mt-2 h-gutter-md w-2/3 rounded-sm" />
        </div>

        <div className="mt-4 rounded-t-buybar bg-card px-6 pb-9 pt-5">
          <div className="flex items-center justify-between">
            <Skeleton className="h-detail-mobile-stepper-height w-1/3 rounded-full" />
            <Skeleton className="h-icon-sm w-1/4 rounded-sm" />
          </div>
          <Skeleton className="mt-4 h-detail-buy w-detail-buy-width rounded-buybar" />
        </div>
      </div>
    </>
  )
}
