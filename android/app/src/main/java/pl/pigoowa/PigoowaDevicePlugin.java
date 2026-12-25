package pl.pigoowa;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Context;
import android.content.Intent;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.media.Ringtone;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * The few things of the phone that Capacitor has no ready plugin for: the notification channels (with the alarm
 * sound), the alarm volume and the application's own settings screen.
 */
@CapacitorPlugin(name = "PigoowaDevice")
public class PigoowaDevicePlugin extends Plugin {

  /** On a locked phone the notification shows no medicine name: health data should not be readable by a passer-by. */
  private static final long VISIBILITY_PRIVATE = 0;
  private static final long PREVIEW_MS = 3000;
  private static final long[] VIBRATION = {0, 400, 200, 400};

  private final Handler handler = new Handler(Looper.getMainLooper());
  private Ringtone preview;

  /** Channel ids used by earlier versions; removed so the phone's settings list only what exists now. */
  private static final String[] OLD_CHANNELS = {
    "pigoowa-doses", "pigoowa-appointments", "pigoowa-stock"
  };

  /**
   * One channel per kind of reminder and per sound. A channel's sound cannot be changed after it was created, so the
   * choice between "alarm" and "normal" is a choice between two channels.
   */
  @PluginMethod
  public void createChannels(PluginCall call) {
    try {
      NotificationManager manager = getContext().getSystemService(NotificationManager.class);
      for (String old : OLD_CHANNELS) manager.deleteNotificationChannel(old);
      // The names and descriptions come from the application, in the language it is shown in (the phone lists the
      // channels in its settings); creating a channel again with another name renames it, the sound stays.
      JSObject texts = call.getObject("channels", new JSObject());
      String alarmSuffix = call.getString("alarmSuffix", "alarm");
      String[][] kinds = {
        {"dose", text(texts, "dose", "name"), text(texts, "dose", "description")},
        {"appointment", text(texts, "appointment", "name"), text(texts, "appointment", "description")},
        {"stock", text(texts, "stock", "name"), text(texts, "stock", "description")},
      };
      for (String[] kind : kinds) {
        manager.createNotificationChannel(channel(kind, "alarm", alarmSuffix));
        manager.createNotificationChannel(channel(kind, "normal", alarmSuffix));
      }
      call.resolve();
    } catch (Exception error) {
      call.reject("Cannot create notification channels", error);
    }
  }

  private static String text(JSObject texts, String kind, String field) {
    JSObject entry = texts.getJSObject(kind);
    String value = entry == null ? null : entry.getString(field);
    return value == null ? kind : value;
  }

  private NotificationChannel channel(String[] kind, String sound, String alarmSuffix) {
    boolean alarm = sound.equals("alarm");
    NotificationChannel channel =
        new NotificationChannel(
            "pigoowa." + kind[0] + "." + sound,
            alarm ? kind[1] + " (" + alarmSuffix + ")" : kind[1],
            NotificationManager.IMPORTANCE_HIGH);
    channel.setDescription(kind[2]);
    channel.setLockscreenVisibility((int) VISIBILITY_PRIVATE);
    channel.enableVibration(true);
    channel.setVibrationPattern(VIBRATION);
    channel.enableLights(true);
    if (alarm) {
      AudioAttributes attributes =
          new AudioAttributes.Builder()
              .setUsage(AudioAttributes.USAGE_ALARM)
              .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
              .build();
      channel.setSound(alarmSound(), attributes);
    }
    return channel;
  }

  private Uri alarmSound() {
    Uri uri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
    if (uri == null) uri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
    return uri;
  }

  @PluginMethod
  public void getAlarmVolume(PluginCall call) {
    AudioManager audio = (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
    JSObject result = new JSObject();
    result.put("level", audio.getStreamVolume(AudioManager.STREAM_ALARM));
    result.put("max", audio.getStreamMaxVolume(AudioManager.STREAM_ALARM));
    call.resolve(result);
  }

  @PluginMethod
  public void setAlarmVolume(PluginCall call) {
    Integer level = call.getInt("level");
    if (level == null) {
      call.reject("level is required");
      return;
    }
    try {
      AudioManager audio = (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
      int max = audio.getStreamMaxVolume(AudioManager.STREAM_ALARM);
      audio.setStreamVolume(AudioManager.STREAM_ALARM, Math.max(1, Math.min(level, max)), 0);
      call.resolve();
    } catch (Exception error) {
      call.reject("Cannot set the alarm volume", error);
    }
  }

  /** Rings the alarm sound for a few seconds, at the alarm volume, so the person can judge the loudness. */
  @PluginMethod
  public void previewAlarm(PluginCall call) {
    handler.post(
        () -> {
          try {
            stopPreview();
            preview = RingtoneManager.getRingtone(getContext(), alarmSound());
            preview.setAudioAttributes(
                new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_ALARM)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .build());
            preview.play();
            handler.postDelayed(this::stopPreview, PREVIEW_MS);
            call.resolve();
          } catch (Exception error) {
            call.reject("Cannot play the alarm sound", error);
          }
        });
  }

  private void stopPreview() {
    if (preview != null) {
      preview.stop();
      preview = null;
    }
  }

  @PluginMethod
  public void openNotificationSettings(PluginCall call) {
    try {
      Intent intent = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS);
      intent.putExtra(Settings.EXTRA_APP_PACKAGE, getContext().getPackageName());
      intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
      getContext().startActivity(intent);
      call.resolve();
    } catch (Exception error) {
      call.reject("Cannot open notification settings", error);
    }
  }
}
