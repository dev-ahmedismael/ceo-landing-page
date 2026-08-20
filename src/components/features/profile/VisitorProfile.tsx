"use client";

import React, { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Mail, MessageSquare, Phone } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { useAppStore } from "@/providers/StoreProvider";
import { getMyTickets, TicketResource, TicketStatus } from "@/actions/workspace/ticket.actions";

function statusClass(status: TicketStatus | string) {
  switch (status) {
    case "solved":
      return "bg-green-500/10 text-green-500 border-green-500/20";
    case "in_progress":
      return "bg-blue-500/10 text-blue-500 border-blue-500/20";
    default:
      return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
  }
}

export default function VisitorProfile() {
  const t = useTranslations("my_tickets");
  const user = useAppStore((state) => state.user);

  const [tickets, setTickets] = useState<TicketResource[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    (async () => {
      const res = await getMyTickets();
      if (cancelled) return;

      if (res.success) setTickets(res.data.data);
      setLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [user]);

  const fullName = `${user?.first_name ?? ""} ${user?.last_name ?? ""}`.trim();
  const initials = fullName
    ? fullName
        .split(" ")
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join("")
    : "US";

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
      {user && (
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <Avatar className="h-16 w-16 border">
              {user.avatar && <AvatarImage src={user.avatar} alt={fullName} />}
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            <div className="space-y-1">
              <p className="text-lg font-semibold">{fullName}</p>
              {user.email && (
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Mail className="size-3.5" />
                  {user.email}
                </p>
              )}
              {user.phone && (
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Phone className="size-3.5" />
                  {user.phone}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{t("title")}</CardTitle>
          <CardDescription>{t("description")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {loading ? (
            <div className="flex justify-center py-8">
              <Spinner />
            </div>
          ) : tickets.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-8 text-center text-muted-foreground">
              <MessageSquare className="size-6" />
              <p className="text-sm">{t("empty")}</p>
            </div>
          ) : (
            tickets.map((ticket) => (
              <div key={ticket.id} className="rounded-lg border p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-medium">{ticket.subject}</p>
                    <p className="text-xs text-muted-foreground">
                      {t("sent_on")} {ticket.created_at}
                    </p>
                  </div>
                  <Badge variant="outline" className={statusClass(ticket.status.value)}>
                    {ticket.status.label}
                  </Badge>
                </div>

                <p className="mt-3 text-sm whitespace-pre-wrap text-muted-foreground">
                  {ticket.message}
                </p>

                <Separator className="my-3" />

                <p className="text-xs font-medium">{t("replies")}</p>
                {ticket.replies && ticket.replies.length > 0 ? (
                  <div className="mt-2 space-y-2">
                    {ticket.replies.map((reply) => (
                      <div key={reply.id} className="rounded-md bg-muted p-3">
                        <p className="text-sm whitespace-pre-wrap">{reply.message}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {reply.created_at}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1 text-xs text-muted-foreground">{t("no_replies")}</p>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
