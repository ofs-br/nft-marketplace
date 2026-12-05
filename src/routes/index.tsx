import { createFileRoute } from "@tanstack/react-router";
import { catalogSearchSchema } from "@/shared/contracts/catalog";
import {
  DesktopHome,
  MobileHome,
} from "@/features/home/components/home-layouts";

export const Route = createFileRoute("/")({
  validateSearch: (search) => catalogSearchSchema.parse(search),
  component: HomePage,
});

function HomePage() {
  const search = Route.useSearch();
  return (
    <>
      <DesktopHome search={search} />
      <MobileHome search={search} />
    </>
  );
}
