"use client";

import React from "react";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { Briefcase, CalendarClock, Plus, Trash2 } from "lucide-react";
import { VacancyResource } from "@/actions/workspace/vacancy.actions";
import { applyToVacancy, ExperienceEntry } from "@/actions/workspace/job-application.actions";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Field, FieldGroup, FieldDescription } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";

interface ApplyFormValues {
  id_number: string;
  address: string;
  nationality: string;
  date_of_birth: string;
  gender: string;
  marital_status: string;
  emergency_contact_name: string;
  emergency_contact_phone: string;
  experiences: ExperienceEntry[];
}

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

  const { register, control, handleSubmit, reset } = useForm<ApplyFormValues>({
    defaultValues: {
      id_number: "",
      address: "",
      nationality: "",
      date_of_birth: "",
      gender: "",
      marital_status: "",
      emergency_contact_name: "",
      emergency_contact_phone: "",
      experiences: [],
    },
  });

  const { fields: experienceFields, append: appendExperience, remove: removeExperience } = useFieldArray({
    control,
    name: "experiences",
  });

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

  const onSubmit = async (values: ApplyFormValues) => {
    setIsSubmitting(true);

    const result = await applyToVacancy(vacancy.id, resumeFile, {
      id_number: values.id_number || undefined,
      address: values.address || undefined,
      nationality: values.nationality || undefined,
      date_of_birth: values.date_of_birth || undefined,
      gender: values.gender || undefined,
      marital_status: values.marital_status || undefined,
      emergency_contact_name: values.emergency_contact_name || undefined,
      emergency_contact_phone: values.emergency_contact_phone || undefined,
      experiences: values.experiences.length > 0 ? values.experiences : undefined,
    });
    setIsSubmitting(false);

    if (result.success) {
      toast.success(
        t("vacancies.application_submitted", { defaultValue: "Application submitted successfully" }),
      );
      setResumeFile(null);
      reset();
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
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{vacancy.title}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              <div className="max-h-[70vh] overflow-y-auto pe-1 -me-1">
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

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field>
                      <Label>{t("vacancies.id_number", { defaultValue: "ID Number" })}</Label>
                      <Input {...register("id_number")} />
                    </Field>
                    <Field>
                      <Label>{t("vacancies.nationality", { defaultValue: "Nationality" })}</Label>
                      <Input {...register("nationality")} />
                    </Field>
                    <Field className="sm:col-span-2">
                      <Label>{t("vacancies.address", { defaultValue: "Address" })}</Label>
                      <Input {...register("address")} />
                    </Field>
                    <Field>
                      <Label>{t("vacancies.date_of_birth", { defaultValue: "Date of Birth" })}</Label>
                      <Input type="date" {...register("date_of_birth")} />
                    </Field>
                    <Field>
                      <Label>{t("vacancies.gender", { defaultValue: "Gender" })}</Label>
                      <Input {...register("gender")} />
                    </Field>
                    <Field>
                      <Label>{t("vacancies.marital_status", { defaultValue: "Marital Status" })}</Label>
                      <Input {...register("marital_status")} />
                    </Field>
                    <Field>
                      <Label>{t("vacancies.emergency_contact_name", { defaultValue: "Emergency Contact Name" })}</Label>
                      <Input {...register("emergency_contact_name")} />
                    </Field>
                    <Field className="sm:col-span-2">
                      <Label>{t("vacancies.emergency_contact_phone", { defaultValue: "Emergency Contact Phone" })}</Label>
                      <Input {...register("emergency_contact_phone")} />
                    </Field>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <Label>{t("vacancies.experience", { defaultValue: "Experience" })}</Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="gap-2"
                      onClick={() =>
                        appendExperience({
                          title: "",
                          organization: "",
                          description: "",
                          start_date: "",
                          end_date: "",
                          type: "work",
                        })
                      }
                    >
                      <Plus className="h-4 w-4" />
                      {t("buttons.add", { defaultValue: "Add" })}
                    </Button>
                  </div>

                  {experienceFields.map((field, index) => (
                    <div key={field.id} className="rounded-lg border p-3 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-muted-foreground">#{index + 1}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeExperience(index)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <Field>
                          <Label>{t("vacancies.exp_title", { defaultValue: "Title" })}</Label>
                          <Input {...register(`experiences.${index}.title`, { required: true })} />
                        </Field>
                        <Field>
                          <Label>{t("vacancies.exp_organization", { defaultValue: "Organization" })}</Label>
                          <Input {...register(`experiences.${index}.organization`, { required: true })} />
                        </Field>
                        <Field>
                          <Label>{t("vacancies.exp_type", { defaultValue: "Type" })}</Label>
                          <Controller
                            name={`experiences.${index}.type`}
                            control={control}
                            render={({ field: typeField }) => (
                              <Select value={typeField.value} onValueChange={typeField.onChange}>
                                <SelectTrigger className="w-full">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="work">{t("vacancies.work", { defaultValue: "Work" })}</SelectItem>
                                  <SelectItem value="education">{t("vacancies.education", { defaultValue: "Education" })}</SelectItem>
                                </SelectContent>
                              </Select>
                            )}
                          />
                        </Field>
                        <Field>
                          <Label>{t("vacancies.exp_start_date", { defaultValue: "Start Date" })}</Label>
                          <Input type="date" {...register(`experiences.${index}.start_date`, { required: true })} />
                        </Field>
                        <Field>
                          <Label>{t("vacancies.exp_end_date", { defaultValue: "End Date" })}</Label>
                          <Input type="date" {...register(`experiences.${index}.end_date`)} />
                        </Field>
                        <Field className="sm:col-span-2">
                          <Label>{t("vacancies.exp_description", { defaultValue: "Description" })}</Label>
                          <Input {...register(`experiences.${index}.description`)} />
                        </Field>
                      </div>
                    </div>
                  ))}
                </FieldGroup>
              </div>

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
