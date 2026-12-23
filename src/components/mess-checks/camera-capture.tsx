"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Takes the photo from the live camera. There is deliberately no file or gallery picker. */
export function CameraCapture({ onPhoto }: { onPhoto: (photo: Blob | null) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (preview) return;
    let stream: MediaStream | null = null;
    let stopped = false;
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment", width: { ideal: 1280 } }, audio: false });
        if (stopped) return stream.getTracks().forEach((t) => t.stop());
        if (video.current) {
          video.current.srcObject = stream;
          await video.current.play();
        }
      } catch {
        if (!stopped) setError("Camera not available. Allow camera access for this site in your browser, then open this again.");
      }
    })();
    return () => {
      stopped = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [preview]);

  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  function capture() {
    const v = video.current;
    if (!v?.videoWidth) return;
    const scale = Math.min(1, 1280 / Math.max(v.videoWidth, v.videoHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(v.videoWidth * scale);
    canvas.height = Math.round(v.videoHeight * scale);
    canvas.getContext("2d")?.drawImage(v, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        setPreview(URL.createObjectURL(blob));
        onPhoto(blob);
      },
      "image/jpeg",
      0.75,
    );
  }

  if (error) return <p role="alert" className="rounded-lg border border-warning-fg/30 bg-warning-bg p-3 text-sm font-semibold text-warning-fg">{error}</p>;

  return (
    <div className="space-y-2">
      {preview ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="The photo you took" className="max-h-72 w-full rounded-lg border border-border object-cover" />
      ) : (
        <video ref={video} playsInline muted onLoadedMetadata={() => setReady(true)} className="max-h-72 w-full rounded-lg border border-border bg-surface-2 object-cover" />
      )}
      {preview ? (
        <Button type="button" variant="outline" className="w-full" onClick={() => { setReady(false); setPreview(null); onPhoto(null); }}>
          <RotateCcw /> Retake
        </Button>
      ) : (
        <Button type="button" variant="outline" className="w-full" onClick={capture} disabled={!ready}>
          <Camera /> Take photo
        </Button>
      )}
    </div>
  );
}
