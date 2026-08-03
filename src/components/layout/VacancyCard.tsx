"use client";

import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { Briefcase, CalendarClock } from "lucide-react";
import { VacancyResource } from "@/actions/workspace/vacancy.actions";
import { applyToVacancy } from "@/actions/workspace/job-application.actions";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Field, FieldGroup, FieldDescription } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";

interface VacancyCardProps {
  vacancy: VacancyResource;
  isAuthenticated: boolean;
}

export default function VacancyCard({ vacancy, isAuthenticated }: VacancyCardProps) {
  const t = useTranslations();
  const locale = useLocale();

  const [open, setOpen] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [resumeFile, setResumeFile] = React.useState<File | null>(null);

  const positionName =
    vacancy.position?.name_localized ||
    vacancy.position?.name?.[locale] ||
    vacancy.position?.name?.["en"] ||
    "";

  const departmentName =
    vacancy.position?.department?.name?.[locale] ||
    vacancy.position?.department?.name?.["en"] ||
    "";

  const handleApplyClick = (e: React.MouseEvent) => {
    if (!isAuthenticated) {
      e.preventDefault();
      window.location.href = `${process.env.NEXT_PUBLIC_AUTH_URL}/${locale}/login?redirect=${encodeURIComponent(
        `/${locale}/vacancies`,
      )}`;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const result = await applyToVacancy(vacancy.id, resumeFile);
    setIsSubmitting(false);

    if (result.success) {
      toast.success(
        t("vacancies.application_submitted", { defaultValue: "Application submitted successfully" }),
      );
      setResumeFile(null);
      setOpen(false);
    } else {
      toast.error(result.error);
    }
  };

  return (
    <Card className="flex flex-col overflow-hidden">
      <CardHeader>
        <p className="font-semibold text-lg line-clamp-2">{vacancy.title}</p>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {positionName && (
            <Badge variant="outline" className="gap-1">
              <Briefcase className="h-3 w-3" />
              {positionName}
              {departmentName ? ` · ${departmentName}` : ""}
            </Badge>
          )}
          {vacancy.end_date && (
            <Badge variant="outline" className="gap-1">
              <CalendarClock className="h-3 w-3" />
              {t("vacancies.apply_by", { defaultValue: "Apply by" })}{" "}
              {new Date(vacancy.end_date).toLocaleDateString(locale)}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex-1">
        {vacancy.description && (
          <p className="text-sm text-muted-foreground line-clamp-3">{vacancy.description}</p>
        )}
      </CardContent>
      <CardFooter>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger render={<Button className="w-full" onClick={handleApplyClick} />}>
            {t("vacancies.apply", { defaultValue: "Apply" })}
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{vacancy.title}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} noValidate>
              <FieldGroup>
                <Field>
                  <Label>{t("vacancies.resume", { defaultValue: "Resume (PDF)" })}</Label>
                  <Input
                    type="file"
                    accept="application/pdf"
                    onChange={(e) => setResumeFile(e.target.files?.[0] ?? null)}
                  />
                  <FieldDescription>
                    {t("vacancies.resume_hint", { defaultValue: "PDF only, up to 5MB." })}
                  </FieldDescription>
                </Field>
              </FieldGroup>

              <DialogFooter className="mt-4">
                <DialogClose render={<Button type="button" variant="outline" />}>
                  {t("buttons.cancel", { defaultValue: "Cancel" })}
                </DialogClose>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && <Spinner className="me-2" />}
                  {t("vacancies.submit_application", { defaultValue: "Submit application" })}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </CardFooter>
    </Card>
  );
}
