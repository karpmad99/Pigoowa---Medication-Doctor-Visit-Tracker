package pl.pigoowa;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

  @Override
  public void onCreate(Bundle savedInstanceState) {
    // Plugins of this app must be registered before the bridge starts.
    registerPlugin(PigoowaDevicePlugin.class);
    super.onCreate(savedInstanceState);
  }
}
