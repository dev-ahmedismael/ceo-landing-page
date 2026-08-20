"use client";

import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { BriefcaseBusiness, ClipboardList } from "lucide-react";
import { getWebsiteVacancies, VacancyResource } from "@/actions/workspace/vacancy.actions";
import { getAuthenticatedUser } from "@/actions/workspace/user.actions";
import VacancyCard from "@/components/layout/VacancyCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

const PER_PAGE = 12;

export default function VacanciesPage() {
  const t = useTranslations();
  const locale = useLocale();
  const searchParams = useSearchParams();
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  const [vacancies, setVacancies] = React.useState<VacancyResource[]>([]);
  const [lastPage, setLastPage] = React.useState(1);
  const [loading, setLoading] = React.useState(true);
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);

  React.useEffect(() => {
    let active = true;

    getAuthenticatedUser().then((result) => {
      if (active) setIsAuthenticated(result.success);
    });

    return () => {
      active = false;
    };
  }, []);

  React.useEffect(() => {
    let active = true;

    getWebsiteVacancies(page, PER_PAGE).then((result) => {
      if (!active) return;
      if (result.success) {
        setVacancies(result.data.data);
        setLastPage(result.data.meta?.last_page ?? 1);
      }
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [page]);

  const pageNumbers = React.useMemo(() => {
    const start = Math.max(1, page - 2);
    const end = Math.min(lastPage, start + 4);
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }, [page, lastPage]);

  return (
    <div className="min-h-[80vh] bg-background py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-10">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            {t("vacancies.vacancies", { defaultValue: "Vacancies" })}
          </h1>
          <Button variant="outline" className="gap-2">
            <a href={`/${locale}/vacancies/applications`} className="flex items-center gap-2">
              <ClipboardList className="h-4 w-4" />
              {t("vacancies.my_applications", { defaultValue: "My applications" })}
            </a>
          </Button>
        </header>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: PER_PAGE }).map((_, i) => (
              <Skeleton key={i} className="h-56 w-full rounded-xl" />
            ))}
          </div>
        ) : vacancies.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed py-20 text-center">
            <BriefcaseBusiness className="h-10 w-10 text-muted-foreground/60" />
            <p className="text-muted-foreground">
              {t("vacancies.no_vacancies", { defaultValue: "No vacancies available." })}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {vacancies.map((vacancy) => (
              <VacancyCard key={vacancy.id} vacancy={vacancy} isAuthenticated={isAuthenticated} />
            ))}
          </div>
        )}

        {!loading && lastPage > 1 && (
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href={`/${locale}/vacancies?page=${Math.max(1, page - 1)}`}
                />
              </PaginationItem>
              {pageNumbers.map((num) => (
                <PaginationItem key={num}>
                  <PaginationLink
                    href={`/${locale}/vacancies?page=${num}`}
                    isActive={num === page}
                  >
                    {num}
                  </PaginationLink>
                </PaginationItem>
              ))}
              <PaginationItem>
                <PaginationNext
                  href={`/${locale}/vacancies?page=${Math.min(lastPage, page + 1)}`}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        )}
      </div>
    </div>
  );
}
