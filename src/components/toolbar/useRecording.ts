import { toast as pushToast } from "@hezhijie0327/zjdesign";
import { getDefaultStore, useAtomValue, useSetAtom } from "jotai";
import { useCallback, useEffect, useRef } from "react";
import { useI18n } from "@/lib/i18n";
import { downloadBlob, StreamRecorder } from "@/lib/recorder";
import { recordingAtom, recordingDurationAtom, videoStreamAtom } from "@/state/atoms";

/** The stream-recording lifecycle behind the toolbar's REC button: a lazy
 *  StreamRecorder, a 1 s duration ticker in the global atom, auto-stop when
 *  the stream dies (dongle re-enumeration, demo stop) and unmount cleanup. */
export function useRecording() {
  const { t } = useI18n();
  const recording = useAtomValue(recordingAtom);
  const setRecording = useSetAtom(recordingAtom);
  const setDuration = useSetAtom(recordingDurationAtom);
  const stream = useAtomValue(videoStreamAtom);

  const recorderRef = useRef<StreamRecorder | null>(null);
  const timerRef = useRef<number | null>(null);

  const getRecorder = () => {
    recorderRef.current ??= new StreamRecorder();
    return recorderRef.current;
  };

  const stopRecording = useCallback(async (): Promise<void> => {
    let recorder = recorderRef.current;
    if (!recorder) {
      recorder = new StreamRecorder();
      recorderRef.current = recorder;
    }
    const blob = await recorder.stop();
    setRecording(false);
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setDuration(0);
    if (blob) {
      downloadBlob(blob, `zjkvm-recording-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.webm`);
    }
    pushToast(t("toast.recSaved"));
  }, [t, setRecording, setDuration]);

  const toggleRecording = async () => {
    if (recording) {
      await stopRecording();
      return;
    }
    if (!stream) {
      pushToast(t("toast.recFail"), "danger");
      return;
    }
    try {
      // Write errors must end the session — silently "recording" a dead
      // stream while the timer runs is worse than stopping with a toast.
      await getRecorder().start(stream, () => {
        pushToast(t("toast.recFail"), "danger");
        void stopRecording();
      });
      setRecording(true);
      setDuration(0);
      timerRef.current = window.setInterval(() => {
        const store = getDefaultStore();
        store.set(recordingDurationAtom, (seconds) => seconds + 1);
      }, 1000);
    } catch {
      pushToast(t("toast.recFail"), "danger");
    }
  };

  /* The stream dying while recording (dongle re-enumeration, demo stop) must
     stop the recording too — otherwise the timer keeps running on a dead
     track and the saved file is blank. */
  useEffect(() => {
    if (!stream && recording) {
      void stopRecording();
    }
  }, [stream, recording, stopRecording]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) clearInterval(timerRef.current);
    };
  }, []);

  return { recording, toggleRecording };
}
