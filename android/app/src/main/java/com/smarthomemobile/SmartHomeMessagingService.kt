package com.smarthomemobile

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.media.AudioAttributes
import android.media.RingtoneManager
import android.os.Build
import androidx.core.app.NotificationCompat
import com.google.firebase.messaging.FirebaseMessagingService
import com.google.firebase.messaging.RemoteMessage

/**
 * Native FCM service untuk handle background/quit notifications.
 * Foreground notifications dihandle oleh @react-native-firebase/messaging JS.
 */
class SmartHomeMessagingService : FirebaseMessagingService() {

    companion object {
        const val CHANNEL_ID = "smarthome_default_v2"
        const val CHANNEL_ALARM_ID = "smarthome_alarm_v2"
    }

    override fun onNewToken(token: String) {
        super.onNewToken(token)
        // Token refresh dihandle oleh @react-native-firebase/messaging JS (onTokenRefresh)
    }

    override fun onMessageReceived(remoteMessage: RemoteMessage) {
        super.onMessageReceived(remoteMessage)
        // Foreground dihandle JS, background/quit dihandle native
        // Tampilkan notifikasi system untuk background/quit state
        val title = remoteMessage.notification?.title ?: remoteMessage.data["title"] ?: "Smart Home"
        val body = remoteMessage.notification?.body ?: remoteMessage.data["body"] ?: ""
        if (body.isBlank() && title.isBlank()) return

        showSystemNotification(
            title = title,
            body = body,
            isAlarm = remoteMessage.data["type"] == "alarm"
        )
    }

    private fun showSystemNotification(title: String, body: String, isAlarm: Boolean) {
        val channelId = if (isAlarm) CHANNEL_ALARM_ID else CHANNEL_ID
        val notificationManager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val soundUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)
            val audioAttributes = AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_NOTIFICATION)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .build()

            notificationManager.createNotificationChannel(
                NotificationChannel(CHANNEL_ID, "Smart Home", NotificationManager.IMPORTANCE_DEFAULT).apply {
                    setSound(soundUri, audioAttributes)
                    enableVibration(true)
                }
            )
            notificationManager.createNotificationChannel(
                NotificationChannel(CHANNEL_ALARM_ID, "Alarm", NotificationManager.IMPORTANCE_HIGH).apply {
                    setSound(soundUri, audioAttributes)
                    enableVibration(true)
                    vibrationPattern = longArrayOf(0, 400, 200, 400)
                }
            )
        }

        val intent = Intent(this, MainActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP)
        }
        val pendingIntent = PendingIntent.getActivity(
            this, 0, intent,
            PendingIntent.FLAG_ONE_SHOT or PendingIntent.FLAG_IMMUTABLE
        )

        val notification = NotificationCompat.Builder(this, channelId)
            .setSmallIcon(android.R.drawable.ic_dialog_info)
            .setContentTitle(title)
            .setContentText(body)
            .setAutoCancel(true)
            .setContentIntent(pendingIntent)
            .setPriority(if (isAlarm) NotificationCompat.PRIORITY_HIGH else NotificationCompat.PRIORITY_DEFAULT)
            .build()

        notificationManager.notify(System.currentTimeMillis().toInt(), notification)
    }
}
