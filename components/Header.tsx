"use client";
import { signOut } from "next-auth/react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Bell, X, Trash2, BookHeart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Session } from "next-auth";
import { toast } from "sonner";

interface Notification {
  id: string;
  title: string;
  message: string;
  readAt: string | null;
  createdAt: string;
  donationId?: string | null;
  requestId?: string | null;
}

type NotificationType = 'donation' | 'request' | 'match' | 'offer' | 'system';

// Infer notification type from title and IDs
function getNotificationType(notification: Notification): NotificationType {
  const title = notification.title.toLowerCase();
  
  // Check title patterns for specific types
  if (title.includes('match') && notification.donationId && notification.requestId) {
    return 'match';
  }
  if (title.includes('offer')) {
    return 'offer';
  }
  if (title.includes('donation') || notification.donationId) {
    return 'donation';
  }
  if (title.includes('request') || notification.requestId) {
    return 'request';
  }
  
  return 'system';
}

// Get color classes based on notification type
function getNotificationColor(type: NotificationType, isUnread: boolean): string {
  if (isUnread) {
    switch (type) {
      case 'donation':
        return 'bg-green-50 border-l-4 border-green-500';
      case 'request':
        return 'bg-purple-50 border-l-4 border-purple-500';
      case 'match':
        return 'bg-blue-50 border-l-4 border-blue-500';
      case 'offer':
        return 'bg-yellow-50 border-l-4 border-yellow-500';
      default:
        return 'bg-gray-50 border-l-4 border-gray-500';
    }
  }
  
  return 'bg-white border-l-4 border-gray-300';
}

interface HeaderProps {
  session: Session | null;
  status: "loading" | "authenticated" | "unauthenticated";
}

export default function Header({ session, status }: HeaderProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const fetchNotifications = async () => {
    if (!session?.user?.id) return;
    setLoading(true);
    try {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const data = await res.json();
        setNotifications(data || []);
      }
    } catch (e) {
      console.error("Failed to fetch notifications", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === "authenticated") {
      fetchNotifications();
    }
  }, [status, session?.user?.id]);

  // Listen for custom refresh event from forms
  useEffect(() => {
    const handleRefresh = () => {
      fetchNotifications();
    };

    window.addEventListener('refreshNotifications', handleRefresh);
    
    return () => {
      window.removeEventListener('refreshNotifications', handleRefresh);
    };
  }, [status, session?.user?.id]);

  const markAsRead = async (ids: string[]) => {
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids }),
      });
      fetchNotifications();
    } catch (e) {
      console.error("Failed to mark as read", e);
    }
  };

  const deleteNotification = async (id: string) => {
    try {
      const res = await fetch("/api/notifications", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: [id] }),
      });

      if (res.ok) {
        toast.success("Notification deleted");
        fetchNotifications();
      } else {
        throw new Error("Failed to delete");
      }
    } catch (e) {
      console.error("Failed to delete notification", e);
      toast.error("Failed to delete notification");
    }
  };

  const deleteAllNotifications = async () => {
    if (!confirm("Are you sure you want to delete all notifications?")) return;

    try {
      const allIds = notifications.map((n) => n.id);
      const res = await fetch("/api/notifications", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: allIds }),
      });

      if (res.ok) {
        toast.success("All notifications deleted");
        fetchNotifications();
      } else {
        throw new Error("Failed to delete");
      }
    } catch (e) {
      console.error("Failed to delete notifications", e);
      toast.error("Failed to delete notifications");
    }
  };

  // Handle notification click with navigation
  const handleNotificationClick = async (notification: Notification) => {
    // Mark as read
    if (!notification.readAt) {
      await markAsRead([notification.id]);
    }

    // Navigate based on user role
    setShowDropdown(false);
    
    if (session?.user?.role === 'DONOR') {
      router.push('/donor?tab=my-donations');
    } else if (session?.user?.role === 'REQUESTER') {
      router.push('/requester?tab=my-requests');
    }
  };

  const unreadCount = notifications.filter((n) => !n.readAt).length;

  return (
    <header className="border-b border-gray-200 sticky top-0 z-50 backdrop-blur-sm bg-gray-100/80">
      <div className="container mx-auto px-6 py-4 flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
            <BookHeart className="w-6 h-6 text-white" />
          </div>
          <div> 
            <h1 className="text-2xl font-bold text-gray-900">DonateSG</h1>
            <div className="text-sm font-medium text-gray-800">
            {status === "loading" && <span>Loading session…</span>}
            {status === "authenticated" && (
              <span>
                Signed in as {session?.user?.name || session?.user?.email}
              </span>
            )}
          </div>
          </div>
        </div>
        
        <nav className="flex items-center space-x-4">
          {/* Notification Bell */}
          {status === "authenticated" && (
            <div className="relative">
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="relative p-2 rounded-lg hover:bg-gray-200 transition"
                aria-label="Notifications"
              >
                <Bell className="w-6 h-6 text-gray-700" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>

              {showDropdown && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-gray-200 z-50 max-h-96 overflow-y-auto">
                  <div className="p-4 border-b border-gray-200">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-gray-900">Notifications</h3>
                      <button
                        onClick={() => setShowDropdown(false)}
                        className="p-1 rounded-lg hover:bg-gray-100 transition"
                        aria-label="Close notifications"
                      >
                        <X className="w-4 h-4 text-gray-500" />
                      </button>
                    </div>
                    <div className="flex gap-2">
                      {unreadCount > 0 && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            const unreadIds = notifications.filter((n) => !n.readAt).map((n) => n.id);
                            markAsRead(unreadIds);
                          }}
                          className="text-xs text-blue-600 hover:text-blue-700 h-7"
                        >
                          Mark all read
                        </Button>
                      )}
                      {notifications.length > 0 && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={deleteAllNotifications}
                          className="text-xs text-red-600 hover:text-red-700 h-7"
                        >
                          <Trash2 className="w-3 h-3 mr-1" />
                          Clear all
                        </Button>
                      )}
                    </div>
                  </div>

                  {loading ? (
                    <div className="p-4 text-center text-gray-500 text-sm">Loading...</div>
                  ) : notifications.length === 0 ? (
                    <div className="p-8 text-center text-gray-500 text-sm">
                      No notifications yet
                    </div>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {notifications.slice(0, 10).map((notif) => {
                        const notifType = getNotificationType(notif);
                        const colorClass = getNotificationColor(notifType, !notif.readAt);
                        
                        return (
                          <div
                            key={notif.id}
                            className={`group relative p-4 hover:bg-gray-50 transition cursor-pointer ${colorClass}`}
                            onClick={() => handleNotificationClick(notif)}
                          >
                            <div className="pr-8">
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex-1">
                                  <h4 className="font-semibold text-sm text-gray-900 mb-1">
                                    {notif.title}
                                  </h4>
                                  <p className="text-xs text-gray-600 whitespace-pre-wrap line-clamp-3">
                                    {notif.message}
                                  </p>
                                  <p className="text-xs text-gray-400 mt-2">
                                    {new Date(notif.createdAt).toLocaleString()}
                                  </p>
                                </div>
                                {!notif.readAt && (
                                  <div className="w-2 h-2 rounded-full bg-blue-500 mt-1 shrink-0"></div>
                                )}
                              </div>
                            </div>
                          
                            {/* Delete button */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteNotification(notif.id);
                              }}
                              className="absolute top-3 right-3 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-100 transition-all"
                              aria-label="Delete notification"
                            >
                              <Trash2 className="w-3.5 h-3.5 text-red-600" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className="px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium"
        >
          Sign out
        </button>
        </nav>
      </div>
    </header>
  );
}
