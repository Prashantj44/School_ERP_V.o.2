import { AnnouncementItem, NotificationItem } from '../types';
import { INITIAL_ANNOUNCEMENTS, INITIAL_NOTIFICATIONS } from './mockData';

let announcementsStore = [...INITIAL_ANNOUNCEMENTS];
let notificationsStore = [...INITIAL_NOTIFICATIONS];

export const communicationService = {
  async getAnnouncements(): Promise<AnnouncementItem[]> {
    return [...announcementsStore];
  },

  async createAnnouncement(data: Omit<AnnouncementItem, 'id' | 'publishedAt'>): Promise<AnnouncementItem> {
    const newAnc: AnnouncementItem = {
      ...data,
      id: `anc-${Date.now()}`,
      publishedAt: 'Just now',
    };
    announcementsStore = [newAnc, ...announcementsStore];
    return newAnc;
  },
};

export const notificationsService = {
  async getNotifications(): Promise<NotificationItem[]> {
    return [...notificationsStore];
  },

  async markAsRead(id: string): Promise<void> {
    const n = notificationsStore.find((item) => item.id === id);
    if (n) n.isRead = true;
  },

  async markAllAsRead(): Promise<void> {
    notificationsStore.forEach((item) => {
      item.isRead = true;
    });
  },
};
