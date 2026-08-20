"use client";

import React, { useEffect, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Send } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAppStore } from "@/providers/StoreProvider";
import { submitContactMessage } from "@/actions/workspace/ticket.actions";

const EMPTY_FORM = { name: "", email: "", phone: "", subject: "", message: "" };

export default function ContactUs() {
  const t = useTranslations("contact");
  const user = useAppStore((state) => state.user);

  const [form, setForm] = useState(EMPTY_FORM);
  const [isPending, startTransition] = useTransition();

  // Signed-in visitors should not retype what we already know about them.
  useEffect(() => {
    if (!user) return;

    setForm((current) => ({
      ...current,
      name: current.name || `${user.first_name ?? ""} ${user.last_name ?? ""}`.trim(),
      email: current.email || user.email || "",
      phone: current.phone || user.phone || "",
    }));
  }, [user]);

  const setField = (field: keyof typeof EMPTY_FORM) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    if (!form.name.trim() || !form.email.trim() || !form.subject.trim() || !form.message.trim()) {
      toast.error(t("required"));
      return;
    }

    startTransition(async () => {
      const res = await submitContactMessage({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        subject: form.subject.trim(),
        message: form.message.trim(),
      });

      if (res.success) {
        toast.success(t("success"));
        setForm(EMPTY_FORM);
      } else {
        toast.error(res.error || t("error"));
      }
    });
  };

  return (
    <section
      id="contact"
      className="w-full border-b bg-background px-4 py-20 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-3xl">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-3 text-lg text-muted-foreground">{t("description")}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="contact-name">{t("name")}</Label>
              <Input
                id="contact-name"
                value={form.name}
                onChange={setField("name")}
                placeholder={t("name_placeholder")}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-email">{t("email")}</Label>
              <Input
                id="contact-email"
                type="email"
                value={form.email}
                onChange={setField("email")}
                placeholder={t("email_placeholder")}
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="contact-phone">{t("phone")}</Label>
              <Input
                id="contact-phone"
                value={form.phone}
                onChange={setField("phone")}
                placeholder={t("phone_placeholder")}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-subject">{t("subject")}</Label>
              <Input
                id="contact-subject"
                value={form.subject}
                onChange={setField("subject")}
                placeholder={t("subject_placeholder")}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="contact-message">{t("message")}</Label>
            <Textarea
              id="contact-message"
              value={form.message}
              onChange={setField("message")}
              placeholder={t("message_placeholder")}
              rows={6}
              required
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            {user ? (
              <Link
                href="/profile"
                className="text-sm text-muted-foreground underline-offset-4 hover:underline"
              >
                {t("follow_up")}
              </Link>
            ) : (
              <span />
            )}

            <Button type="submit" className="gap-2" disabled={isPending}>
              <Send className="size-4" />
              {isPending ? t("sending") : t("send")}
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
