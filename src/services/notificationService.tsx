import {
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import toast from 'react-hot-toast';
import { db } from './firebase';

interface AdminNotification {
  orderId: string;
  orderNumber: string;
  message: string;
  type: 'new_order' | 'payment_proof' | 'status_change';
  status: string;
}

type SoundType = 'notification' | 'success' | 'error';

class NotificationService {
  private audioContext: AudioContext | null = null;
  private isSoundEnabled = true;
  private pendingSounds: SoundType[] = [];
  private isMobile = false;
  private unlockBound = false;

  constructor() {
    this.isMobile =
      /Android|iPhone|iPad|iPod|BlackBerry|Opera Mini|IEMobile/i.test(
        navigator.userAgent
      );
    this.bindUnlock();
  }

  private bindUnlock(): void {
    if (this.unlockBound || typeof window === 'undefined') return;
    this.unlockBound = true;

    const unlock = () => {
      this.ensureAudioContext();
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      window.removeEventListener('touchstart', unlock);
    };

    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    window.addEventListener('touchstart', unlock, { passive: true });
  }

  public ensureAudioContext(): void {
    if (typeof window === 'undefined') return;

    try {
      if (!this.audioContext) {
        const Ctor =
          window.AudioContext || (window as any).webkitAudioContext;
        if (!Ctor) return;
        this.audioContext = new Ctor();
      }

      if (this.audioContext.state === 'suspended') {
        this.audioContext
          .resume()
          .then(() => this.flushPending())
          .catch(() => {});
      } else if (this.audioContext.state === 'running') {
        this.flushPending();
      }
    } catch {}
  }

  private flushPending(): void {
    if (!this.audioContext || this.audioContext.state !== 'running') return;
    const queue = this.pendingSounds.splice(0);
    queue.forEach((type) => this.playSoundInternal(type));
  }

  private playSound(type: SoundType): void {
    if (!this.isSoundEnabled) return;

    if (this.isMobile && navigator.vibrate) {
      try {
        navigator.vibrate([100, 50, 100]);
      } catch {}
    }

    if (!this.audioContext || this.audioContext.state !== 'running') {
      this.pendingSounds.push(type);
      return;
    }

    this.playSoundInternal(type);
  }

  private playSoundInternal(type: SoundType): void {
    if (!this.audioContext) return;

    try {
      const now = this.audioContext.currentTime;
      const m = this.isMobile;

      switch (type) {
        case 'notification':
          this.playTone(m ? 1000 : 800, m ? 0.06 : 0.08, now);
          this.playTone(
            m ? 1200 : 1000,
            m ? 0.06 : 0.08,
            now + (m ? 0.08 : 0.12)
          );
          break;

        case 'success':
          this.playTone(m ? 700 : 600, m ? 0.08 : 0.1, now);
          this.playTone(
            m ? 900 : 800,
            m ? 0.08 : 0.1,
            now + (m ? 0.08 : 0.1)
          );
          this.playTone(
            m ? 1100 : 1000,
            m ? 0.12 : 0.15,
            now + (m ? 0.16 : 0.2)
          );
          break;

        case 'error':
          this.playTone(m ? 500 : 400, m ? 0.15 : 0.2, now);
          this.playTone(
            m ? 400 : 300,
            m ? 0.2 : 0.3,
            now + (m ? 0.12 : 0.15)
          );
          break;

        default:
          this.playTone(700, 0.15, now);
      }
    } catch (error) {
      console.debug('Erro ao tocar som:', error);
    }
  }

  private playTone(
    frequency: number,
    duration: number,
    startTime: number
  ): void {
    if (!this.audioContext) return;

    try {
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      oscillator.frequency.value = frequency;
      oscillator.type = 'sine';

      const maxVolume = this.isMobile ? 0.4 : 0.3;

      gainNode.gain.setValueAtTime(0.01, startTime);
      gainNode.gain.linearRampToValueAtTime(maxVolume, startTime + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

      oscillator.start(startTime);
      oscillator.stop(startTime + duration);
    } catch {}
  }

  async checkNotificationExists(
    orderId: string,
    type?: string
  ): Promise<boolean> {
    try {
      const notificationsRef = collection(db, 'adminNotifications');
      const q = type
        ? query(
            notificationsRef,
            where('orderId', '==', orderId),
            where('type', '==', type)
          )
        : query(notificationsRef, where('orderId', '==', orderId));

      const snapshot = await getDocs(q);
      return !snapshot.empty;
    } catch (error) {
      console.error('Erro ao verificar notificação:', error);
      return false;
    }
  }

  showNotification(
    message: string,
    options?: {
      type?: 'success' | 'error' | 'info' | 'warning';
      duration?: number;
      icon?: string;
      onClick?: () => void;
      sound?: boolean;
    }
  ): void {
    const {
      type = 'info',
      duration = 6000,
      icon = '🔔',
      onClick,
      sound = true,
    } = options || {};

    if (sound) {
      const soundType: SoundType =
        type === 'success'
          ? 'success'
          : type === 'error'
          ? 'error'
          : 'notification';
      this.playSound(soundType);
    }

    const toastOptions: any = {
      duration,
      icon,
      style: {
        minWidth: '300px',
        maxWidth: '450px',
        padding: '14px 20px',
        borderRadius: '12px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
        fontSize: '14px',
        fontWeight: '600',
        cursor: onClick ? 'pointer' : 'default',
      },
    };

    if (onClick) {
      toastOptions.onClick = onClick;
    }

    switch (type) {
      case 'success':
        toast.success(message, toastOptions);
        break;

      case 'error':
        toast.error(message, toastOptions);
        break;

      case 'warning':
        toast.custom(
          (t) => (
            <div
              className={`${
                t.visible ? 'animate-enter' : 'animate-leave'
              } max-w-md w-full bg-yellow-50 border border-yellow-200 shadow-lg rounded-xl pointer-events-auto flex items-center gap-3 p-4`}
              onClick={() => {
                toast.dismiss(t.id);
                if (onClick) onClick();
              }}
            >
              <span className="text-2xl">⚠️</span>
              <div className="flex-1">
                <p className="text-sm font-medium text-yellow-800">
                  {message}
                </p>
              </div>
              <button
                type="button"
                className="text-yellow-500 hover:text-yellow-700"
                onClick={(e) => {
                  e.stopPropagation();
                  toast.dismiss(t.id);
                }}
              >
                ✕
              </button>
            </div>
          ),
          { duration }
        );
        break;

      default:
        toast(message, toastOptions);
    }

    this.sendBrowserNotification(message, { icon, onClick });
  }

  async saveAdminNotification(
    notification: AdminNotification
  ): Promise<boolean> {
    try {
      const exists = await this.checkNotificationExists(
        notification.orderId,
        notification.type
      );

      if (exists) {
        return true;
      }

      const notifRef = doc(collection(db, 'adminNotifications'));
      await setDoc(notifRef, {
        ...notification,
        read: false,
        createdAt: serverTimestamp(),
      });
      return true;
    } catch (error) {
      console.error('❌ Erro ao salvar notificação admin:', error);
      return false;
    }
  }

  async getAdminNotifications(limitCount = 50) {
    try {
      const q = query(
        collection(db, 'adminNotifications'),
        orderBy('createdAt', 'desc'),
        limit(limitCount)
      );

      const snapshot = await getDocs(q);
      return snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));
    } catch (error) {
      console.error('Erro ao buscar notificações:', error);
      return [];
    }
  }

  async getUnreadCount(): Promise<number> {
    try {
      const q = query(
        collection(db, 'adminNotifications'),
        where('read', '==', false)
      );

      const snapshot = await getDocs(q);
      return snapshot.size;
    } catch (error) {
      console.error('Erro ao contar notificações:', error);
      return 0;
    }
  }

  async markAsRead(notificationId: string): Promise<boolean> {
    try {
      await updateDoc(doc(db, 'adminNotifications', notificationId), {
        read: true,
        readAt: serverTimestamp(),
      });
      return true;
    } catch (error) {
      console.error('Erro ao marcar como lida:', error);
      return false;
    }
  }

  async markAllAsRead(notificationIds: string[]): Promise<boolean> {
    try {
      const batch = writeBatch(db);

      notificationIds.forEach((id) => {
        const notifRef = doc(db, 'adminNotifications', id);
        batch.update(notifRef, { read: true });
      });

      await batch.commit();
      return true;
    } catch (error) {
      console.error('Erro ao marcar todas como lidas:', error);
      return false;
    }
  }

  async clearAll(notificationIds: string[]): Promise<boolean> {
    try {
      const batch = writeBatch(db);

      notificationIds.forEach((id) => {
        const notifRef = doc(db, 'adminNotifications', id);
        batch.delete(notifRef);
      });

      await batch.commit();
      return true;
    } catch (error) {
      console.error('Erro ao limpar notificações:', error);
      return false;
    }
  }

  onAdminNotifications(callback: (notifications: any[]) => void) {
    const q = query(
      collection(db, 'adminNotifications'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );

    return onSnapshot(q, (snapshot) => {
      const notifications = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));
      callback(notifications);
    });
  }

  private sendBrowserNotification(
    message: string,
    options?: { icon?: string; onClick?: () => void }
  ): void {
    if (!('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;

    try {
      const notification = new Notification('🛒 Twendy Create', {
        body: message,
        icon: options?.icon || '/favicon.ico',
      });

      setTimeout(() => notification.close(), 8000);

      notification.onclick = () => {
        window.focus();
        notification.close();
        if (options?.onClick) {
          options.onClick();
        }
      };
    } catch (error) {
      console.debug('Erro ao enviar notificação:', error);
    }
  }

  toggleSound(enabled: boolean): void {
    this.isSoundEnabled = enabled;
    if (!enabled) {
      this.pendingSounds = [];
    }
  }

  isSoundOn(): boolean {
    return this.isSoundEnabled;
  }

  testSound(): void {
    this.ensureAudioContext();

    if (this.isMobile && navigator.vibrate) {
      navigator.vibrate([100, 50, 100, 50, 100]);
    }

    this.playSound('notification');
    setTimeout(() => {
      this.playSound('success');
    }, 300);
    setTimeout(() => {
      this.playSound('error');
    }, 700);
    setTimeout(() => {
      if (this.isMobile) {
        toast.success(
          '📱 Modo mobile detectado - verifique o volume do dispositivo'
        );
      }
    }, 1000);
  }
}

export const notificationService = new NotificationService();

export const testNotificationSound = (): void => {
  notificationService.testSound();
};

export const showNotification = (
  message: string,
  options?: Parameters<typeof notificationService.showNotification>[1]
): void => {
  notificationService.showNotification(message, options);
};

export default notificationService;