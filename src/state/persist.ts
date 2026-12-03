import { useAtomValue } from "jotai";
import { useEffect } from "react";
import { mouseJiggler } from "@/lib/mouseJiggler";
import * as storage from "@/lib/storage";
import {
  customResolutionsAtom,
  jigglerAtom,
  mouseModeAtom,
  mouseStyleAtom,
  resolutionAtom,
  rotationAtom,
  scaleModeAtom,
  toolbarCollapsedAtom,
  toolbarPosAtom,
  videoDeviceIdAtom,
  wheelDirectionAtom,
  wheelIntervalAtom,
} from "@/state/atoms";

/** Preference persistence — one write per changed slice, mounted once by
 *  App. The jiggler sync lives here too: the panel's atom setter shadows
 *  storage.setJiggler, so the write must ride the atom. */
export function usePersistedSettings() {
  /* Jiggler mode follows the atom (also on boot) and persists with the
     other preferences. */
  const jiggler = useAtomValue(jigglerAtom);
  useEffect(() => {
    mouseJiggler.setMode(jiggler);
    storage.setJiggler(jiggler);
  }, [jiggler]);

  const videoDeviceId = useAtomValue(videoDeviceIdAtom);
  const resolution = useAtomValue(resolutionAtom);
  const customResolutions = useAtomValue(customResolutionsAtom);
  const scaleMode = useAtomValue(scaleModeAtom);
  const rotation = useAtomValue(rotationAtom);
  const mouseStyle = useAtomValue(mouseStyleAtom);
  const mouseMode = useAtomValue(mouseModeAtom);
  const wheelDirection = useAtomValue(wheelDirectionAtom);
  const wheelInterval = useAtomValue(wheelIntervalAtom);
  const toolbarCollapsed = useAtomValue(toolbarCollapsedAtom);
  const toolbarPos = useAtomValue(toolbarPosAtom);

  useEffect(() => storage.setVideoDeviceId(videoDeviceId), [videoDeviceId]);
  useEffect(() => storage.setVideoResolution(resolution), [resolution]);
  useEffect(() => storage.setCustomResolutions(customResolutions), [customResolutions]);
  useEffect(() => storage.setScaleMode(scaleMode), [scaleMode]);
  useEffect(() => storage.setVideoRotation(rotation), [rotation]);
  useEffect(() => storage.setMouseStyle(mouseStyle), [mouseStyle]);
  useEffect(() => storage.setMouseMode(mouseMode), [mouseMode]);
  useEffect(() => storage.setWheelDirection(wheelDirection), [wheelDirection]);
  useEffect(() => storage.setWheelInterval(wheelInterval), [wheelInterval]);
  useEffect(() => storage.setToolbarCollapsed(toolbarCollapsed), [toolbarCollapsed]);
  useEffect(() => storage.setToolbarPos(toolbarPos), [toolbarPos]);
}
