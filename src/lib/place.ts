import { useSyncExternalStore } from "react";

/** Where the visitor last was on the walk, in stops. Kept in memory only, so nothing is stored on the device. */
let place: number | null = null;

export const rememberPlace = (progress: number) => {
  place = progress;
};

export const rememberedPlace = () => place;

/** Null until someone has walked. It can't change while another page is open. */
export const useRememberedPlace = () => useSyncExternalStore(() => () => {}, rememberedPlace, () => null);
