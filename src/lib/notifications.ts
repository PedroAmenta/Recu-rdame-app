// src/lib/notifications.ts
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Forma clásica con return explícito. Evita errores de parseo/tipos.
Notifications.setNotificationHandler({
  async handleNotification() {
    // Si tu editor insiste con tipos, este cast lo hace compatible en todas las versiones
    return {
      shouldShowAlert: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    } as any;
  },
});

export async function ensureDailyReminder(hour = 9, minute = 0) {
  // 1) Permisos
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') return false;

  // 2) Canal Android
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('daily', {
      name: 'Recordatorio diario',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  // 3) Evitar duplicados
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled.map((s) =>
      Notifications.cancelScheduledNotificationAsync(s.identifier)
    )
  );

  // 4) Programar diaria
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Actividad diaria',
      body: 'Toca para realizar la estimulación de hoy',
    },
    trigger: { hour, minute, repeats: true, channelId: 'daily' },
  });

  return true;
}
