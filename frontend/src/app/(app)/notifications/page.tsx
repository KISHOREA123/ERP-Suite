"use client";

import { Bell, Mail, AppWindow, CheckCircle, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/layout/AppShell";
import { SectionCard } from "@/components/erp/primitives";
import { Button } from "@/components/ui/button";
import { useNotifications, useMarkNotificationRead, useMarkAllNotificationsRead } from "@/lib/queries";
import { useERPStore } from "@/lib/store";

export default function Notifications() {
  const { data: items = [], isLoading } = useNotifications();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();
  const decrementNotification = useERPStore((s) => s.decrementNotification);
  const clearNotifications = useERPStore((s) => s.clearNotifications);
  const unreadCount = items.filter((i: any) => i.unread).length;

  const handleMarkAsRead = (id: string) => {
    markRead.mutate(id, { onSuccess: () => decrementNotification() });
  };

  const handleClearAll = () => {
    markAllRead.mutate(undefined, { onSuccess: () => clearNotifications() });
  };

  return (
    <div>
      <PageHeader
        title="Notifications"
        subtitle={`You have ${unreadCount} unread system alerts.`}
        breadcrumbs={[{ label: "Home", to: "/" }, { label: "Notifications" }]}
        actions={
          unreadCount > 0 ? (
            <Button variant="outline" size="sm" onClick={handleClearAll} disabled={markAllRead.isPending}>
              <Trash2 className="h-4 w-4 mr-1.5" />
              Mark all read
            </Button>
          ) : undefined
        }
      />

      <SectionCard title="System Alerts" subtitle="Recent activity and approval notifications">
        {isLoading ? <div className="text-center py-8 text-muted-foreground">Loading...</div> : (
        <div className="divide-y divide-border">
          {items.map((item: any) => {
            const Icon = item.channel === "Email" ? Mail : AppWindow;
            return (
              <div
                key={item.id}
                className={`py-4 flex items-start gap-4 transition-colors ${
                  item.unread ? "bg-primary/5 -mx-5 px-5" : ""
                }`}
              >
                <div
                  className={`grid h-8 w-8 place-items-center rounded-lg ${
                    item.unread ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-sm ${item.unread ? "font-semibold" : "font-medium"}`}>
                      {item.title}
                    </span>
                    {item.unread && (
                      <span className="h-2 w-2 rounded-full bg-primary" />
                    )}
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                    <span>{item.channel} Notification</span>
                    <span>•</span>
                    <span>{item.time}</span>
                  </div>
                </div>
                {item.unread && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 text-xs text-primary"
                    onClick={() => handleMarkAsRead(item.id)}
                    disabled={markRead.isPending}
                  >
                    <CheckCircle className="h-3.5 w-3.5 mr-1" />
                    Mark read
                  </Button>
                )}
              </div>
            );
          })}
        </div>
        )}
      </SectionCard>
    </div>
  );
}
