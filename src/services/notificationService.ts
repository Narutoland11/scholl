import { getMessaging, getToken, onMessage } from 'firebase/messaging';
import { doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { db } from '../config/firebase';

export class NotificationService {
  private static messaging = getMessaging();

  // Solicitar permissão e obter token FCM
  static async requestPermission(userId: string): Promise<string | null> {
    try {
      const permission = await Notification.requestPermission();
      
      if (permission === 'granted') {
        const token = await getToken(this.messaging, {
          vapidKey: process.env.REACT_APP_FIREBASE_VAPID_KEY
        });
        
        if (token) {
          // Salvar token no Firestore
          await this.saveTokenToDatabase(userId, token);
          return token;
        }
      }
      
      return null;
    } catch (error) {
      console.error('Erro ao solicitar permissão de notificação:', error);
      return null;
    }
  }

  // Salvar token FCM no banco de dados
  private static async saveTokenToDatabase(userId: string, token: string) {
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        fcmTokens: arrayUnion(token),
        lastTokenUpdate: new Date()
      });
    } catch (error) {
      console.error('Erro ao salvar token FCM:', error);
    }
  }

  // Configurar listener para mensagens em primeiro plano
  static setupForegroundMessageListener(callback: (payload: any) => void) {
    return onMessage(this.messaging, (payload) => {
      console.log('Mensagem recebida em primeiro plano:', payload);
      callback(payload);
    });
  }

  // Enviar notificação local (fallback)
  static showLocalNotification(title: string, body: string, options?: NotificationOptions) {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        body,
        icon: '/logo192.png',
        badge: '/logo192.png',
        ...options
      });
    }
  }

  // Criar notificação de reserva
  static async notifyReservationConfirmed(userId: string, reservationDetails: {
    computerNumber: number;
    date: string;
    startTime: string;
    endTime: string;
  }) {
    const title = '✅ Reserva Confirmada';
    const body = `Sua reserva para o PC #${reservationDetails.computerNumber} foi confirmada para ${reservationDetails.date} às ${reservationDetails.startTime}`;
    
    this.showLocalNotification(title, body, {
      tag: 'reservation-confirmed',
      requireInteraction: true
    });
  }

  // Criar notificação de lembrete
  static async notifyReservationReminder(userId: string, reservationDetails: {
    computerNumber: number;
    startTime: string;
    minutesUntilStart: number;
  }) {
    const title = '⏰ Lembrete de Reserva';
    const body = `Sua sessão no PC #${reservationDetails.computerNumber} começa em ${reservationDetails.minutesUntilStart} minutos (${reservationDetails.startTime})`;
    
    this.showLocalNotification(title, body, {
      tag: 'reservation-reminder',
      requireInteraction: true,
      actions: [
        { action: 'view', title: 'Ver Detalhes' },
        { action: 'cancel', title: 'Cancelar' }
      ]
    });
  }

  // Criar notificação de fim de sessão
  static async notifySessionEnding(userId: string, reservationDetails: {
    computerNumber: number;
    minutesRemaining: number;
  }) {
    const title = '⏱️ Sessão Terminando';
    const body = `Sua sessão no PC #${reservationDetails.computerNumber} termina em ${reservationDetails.minutesRemaining} minutos`;
    
    this.showLocalNotification(title, body, {
      tag: 'session-ending',
      requireInteraction: true,
      actions: [
        { action: 'extend', title: 'Estender' },
        { action: 'finish', title: 'Finalizar' }
      ]
    });
  }

  // Criar notificação de manutenção
  static async notifyMaintenance(title: string, message: string) {
    this.showLocalNotification(`🔧 ${title}`, message, {
      tag: 'maintenance',
      requireInteraction: true
    });
  }

  // Criar notificação de problema resolvido
  static async notifyIssueResolved(userId: string, issueTitle: string) {
    const title = '✅ Problema Resolvido';
    const body = `O problema "${issueTitle}" foi resolvido pela equipe técnica`;
    
    this.showLocalNotification(title, body, {
      tag: 'issue-resolved'
    });
  }
}
