"use client";

import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { ClipboardList, ArrowLeft, FileText } from "lucide-react";
import { getMyJobApplications, JobApplicationResource } from "@/actions/workspace/job-application.actions";
import { getAuthenticatedUser } from "@/actions/workspace/user.actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";

const statusVariant: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  pending: "secondary",
  waiting: "secondary",
  on_hold: "outline",
  accepted: "default",
  rejected: "destructive",
};

export default function MyJobApplicationsPage() {
  const t = useTranslations();
  const locale = useLocale();

  const [applications, setApplications] = React.useState<JobApplicationResource[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [isAuthenticated, setIsAuthenticated] = React.useState<boolean | null>(null);

  React.useEffect(() => {
    let active = true;

    getAuthenticatedUser().then((result) => {
      if (!active) return;
      if (result.success) {
        setIsAuthenticated(true);
      } else {
        setIsAuthenticated(false);
        window.location.href = `${process.env.NEXT_PUBLIC_AUTH_URL}/${locale}/login?redirect=${encodeURIComponent(`/${locale}/vacancies/applications`)}`;
      }
    });

    return () => {
      active = false;
    };
  }, [locale]);

  React.useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;

    getMyJobApplications().then((result) => {
      if (!active) return;
      if (result.success) {
        setApplications(result.data.data);
      }
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  if (isAuthenticated !== true) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Spinner className="h-6 w-6" />
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] bg-background py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-10">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            {t("vacancies.my_applications", { defaultValue: "My applications" })}
          </h1>
          <Button variant="outline" className="gap-2">
            <a href={`/${locale}/vacancies`} className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
              {t("vacancies.vacancies", { defaultValue: "Vacancies" })}
            </a>
          </Button>
        </header>

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full rounded-xl" />
            ))}
          </div>
        ) : applications.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-16 gap-4">
            <ClipboardList className="h-16 w-16 text-muted-foreground" />
            <p className="text-muted-foreground">
              {t("vacancies.no_applications", { defaultValue: "You haven't applied to any vacancies yet." })}
            </p>
            <Button variant="outline">
              <a href={`/${locale}/vacancies`}>
                {t("vacancies.vacancies", { defaultValue: "Vacancies" })}
              </a>
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {applications.map((application) => (
              <Card key={application.id}>
                <CardContent className="flex items-center justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <p className="font-medium truncate">{application.vacancy?.title || "-"}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(application.created_at).toLocaleDateString(locale)}
                    </p>
                    {application.cv && (
                      <a
                        href={application.cv}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                      >
                        <FileText className="h-3 w-3" />
                        {t("vacancies.resume", { defaultValue: "Resume" })}
                      </a>
                    )}
                  </div>
                  <Badge variant={statusVariant[application.status] ?? "outline"}>
                    {t(`vacancies.status.${application.status}`, { defaultValue: application.status })}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
