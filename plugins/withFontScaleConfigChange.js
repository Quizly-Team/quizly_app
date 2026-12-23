const { AndroidConfig, withAndroidManifest } = require("expo/config-plugins");

// 글자 크기를 바꿔도 Activity 를 다시 만들지 않는다. RN 이 onConfigurationChanged 에서 글자를 다시 잰다 (#112)
module.exports = function withFontScaleConfigChange(config) {
  return withAndroidManifest(config, (config) => {
    const activity = AndroidConfig.Manifest.getMainActivityOrThrow(config.modResults);
    const changes = activity.$["android:configChanges"].split("|");
    if (!changes.includes("fontScale")) {
      activity.$["android:configChanges"] = [...changes, "fontScale"].join("|");
    }
    return config;
  });
};
