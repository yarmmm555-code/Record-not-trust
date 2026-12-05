(function (exports) {
  const { registerCommand } = vendetta.commands;
  const { findByProps } = vendetta.metro;
  let unregister;

  const toast = (msg, ok) => {
    try {
      const icon = vendetta.ui.assets.getAssetIDByName(ok ? "Check" : "ic_close_16px");
      vendetta.ui.toasts.showToast(msg, icon);
    } catch (e) {
      try { vendetta.ui.toasts.showToast(msg); } catch (_) {}
    }
  };

  const findRec = () =>
    findByProps("startRecording", "stopRecording") || findByProps("startRecording");

  const getUri = (rec) => {
    if (!rec) return "";
    if (typeof rec === "string") return rec;
    return rec.audioFilePath || rec.uri || rec.path || rec.filePath || rec.url || rec.file || "";
  };

  exports.onLoad = () => {
    unregister = registerCommand({
      name: "rec",
      displayName: "rec",
      description: "Record: start, stop, status",
      displayDescription: "Record: start, stop, status",
      applicationId: "-1",
      inputType: 1,
      type: 1,
      options: [
        { name: "action", displayName: "action", description: "start / stop / status",
          displayDescription: "start / stop / status", type: 3, required: true },
      ],
      execute: (args) => {
        try {
          const a = String((args.find(x => x.name === "action") || {}).value || "").trim().toLowerCase();
          const mod = findRec();
          if (!mod) { toast("ما لقيت أداة تسجيل", false); return; }

          if (a === "status") {
            return Promise.resolve(mod.isRecording ? mod.isRecording() : false)
              .then((r) => ({ content: "يسجل الحين: " + String(r) }))
              .catch((e) => { toast("خطأ: " + e.message, false); });
          }

          if (a === "start") {
            return Promise.resolve(mod.requestPermissions ? mod.requestPermissions() : true)
              .then(() => mod.startRecording())
              .then(() => { toast("بدأ التسجيل", true); })
              .catch((e) => { toast("خطأ: " + e.message, false); });
          }

          if (a === "startmic") {
            return Promise.resolve(mod.requestPermissions ? mod.requestPermissions() : true)
              .then(() => mod.startRecording({ microphoneEnabled: true, microphone: true, audio: true }))
              .then(() => { toast("بدأ التسجيل مع الميكروفون", true); })
              .catch((e) => { toast("خطأ: " + e.message, false); });
          }

          if (a === "stop") {
            return Promise.resolve(mod.stopRecording())
              .then((res) => Promise.resolve(mod.getLatestRecording ? mod.getLatestRecording() : res).then((latest) => [res, latest]))
              .then((pair) => {
                const rec = pair[1] || pair[0];
                const uri = getUri(rec);
                let out = "";
                try { out = typeof rec === "string" ? rec : JSON.stringify(rec); } catch (_) {}
                toast("وقف التسجيل", true);
                if (uri) {
                  try {
                    const RN = vendetta.metro.common.ReactNative;
                    const url = uri.indexOf("file://") === 0 ? uri : "file://" + uri;
                    RN.Share.share({ url: url });
                  } catch (_) {}
                }
                return { content: "النتيجة: " + out };
              })
              .catch((e) => { toast("خطأ: " + e.message, false); });
          }

          toast("اكتب: start أو startmic أو stop أو status", false);
        } catch (e) {
          toast("خطأ: " + e.message, false);
        }
      },
    });
  };

  exports.onUnload = () => unregister && unregister();
  return exports;
})({});
