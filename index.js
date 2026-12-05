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

  exports.onLoad = () => {
    unregister = registerCommand({
      name: "rec",
      displayName: "rec",
      description: "Try to record: start, stop, info",
      displayDescription: "Try to record: start, stop, info",
      applicationId: "-1",
      inputType: 1,
      type: 1,
      options: [
        { name: "action", displayName: "action", description: "start / stop / info",
          displayDescription: "start / stop / info", type: 3, required: true },
      ],
      execute: (args) => {
        try {
          const a = String((args.find(x => x.name === "action") || {}).value || "").trim().toLowerCase();
          const mod = findRec();
          if (a === "info") {
            if (!mod) return { content: "ما لقيت أداة تسجيل" };
            return { content: "لقيت أداة، دوالها: " + Object.keys(mod).join(", ") };
          }
          if (!mod) { toast("ما لقيت أداة تسجيل", false); return; }
          if (a === "start") {
            return Promise.resolve(mod.startRecording())
              .then(() => { toast("بدأ التسجيل", true); })
              .catch((e) => { toast("خطأ: " + e.message, false); });
          } else if (a === "stop") {
            return Promise.resolve(mod.stopRecording())
              .then((res) => {
                let out = "";
                try { out = typeof res === "string" ? res : JSON.stringify(res); } catch (_) {}
                toast("وقف التسجيل", true);
                if (out) return { content: "النتيجة: " + out };
              })
              .catch((e) => { toast("خطأ: " + e.message, false); });
          } else {
            toast("اكتب: start أو stop أو info", false);
          }
        } catch (e) {
          toast("خطأ: " + e.message, false);
        }
      },
    });
  };

  exports.onUnload = () => unregister && unregister();
  return exports;
})({});
