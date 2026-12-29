import { isRecord, storedValue } from "@/lib/stored-value";

export const topicsToTell = ["deadlines", "tests", "messages", "renewal", "practice"] as const;
export const waysToSend = ["phone", "email"] as const;

export type NotificationSetting = (typeof topicsToTell)[number] | (typeof waysToSend)[number];

/** `photo` is a small picture as a data address: it never leaves this browser. */
export type Profile = { phone: string; photo: string | null; notifications: Record<NotificationSetting, boolean> };

const firstSettings: Profile["notifications"] = {
  deadlines: true,
  tests: true,
  messages: true,
  renewal: true,
  practice: false,
  phone: true,
  email: false,
};

/** Only a picture this app made: a small JPEG as a data address. */
export const cleanPhoto = (photo: unknown) => (typeof photo === "string" && photo.startsWith("data:image/jpeg;base64,") ? photo : null);

export function cleanProfile(saved: unknown): Profile {
  const { phone, photo, notifications } = isRecord(saved) ? saved : {};
  const settings = isRecord(notifications) ? notifications : {};
  const setting = (id: NotificationSetting) => {
    const value = settings[id];
    return [id, typeof value === "boolean" ? value : firstSettings[id]];
  };
  return {
    phone: typeof phone === "string" ? phone : "",
    photo: cleanPhoto(photo),
    notifications: Object.fromEntries([...topicsToTell, ...waysToSend].map(setting)) as Profile["notifications"],
  };
}

const stores = new Map<string, ReturnType<typeof storedValue<Profile>>>();

function storeOf(accountId: string) {
  let store = stores.get(accountId);
  if (!store) {
    store = storedValue<Profile>(`profile.${accountId}`, cleanProfile);
    stores.set(accountId, store);
  }
  return store;
}

/** Only for screens inside StudentGate, where the browser has been read. */
export function useProfile(accountId: string): Profile {
  const saved = storeOf(accountId).useValue();
  return saved === "loading" ? cleanProfile(null) : saved;
}

export function updateProfile(accountId: string, change: Partial<Profile>) {
  const store = storeOf(accountId);
  store.write({ ...store.read(), ...change });
}

/** Empty is fine: the phone is optional. */
export const isPhone = (phone: string) => phone === "" || (/^\+?[\d\s()-]+$/.test(phone) && phone.replace(/\D/g, "").length >= 7);

const PHOTO_SIZE = 256;

/** Cuts a square from the middle and makes it small, so that it fits in the storage of the browser. */
export async function preparePhoto(file: File) {
  const picture = await createImageBitmap(file);
  const side = Math.min(picture.width, picture.height);
  const canvas = document.createElement("canvas");
  canvas.width = PHOTO_SIZE;
  canvas.height = PHOTO_SIZE;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("The photo could not be drawn");
  // a JPEG has no transparency: without white, see-through parts would be black
  context.fillStyle = "white";
  context.fillRect(0, 0, PHOTO_SIZE, PHOTO_SIZE);
  context.drawImage(picture, (picture.width - side) / 2, (picture.height - side) / 2, side, side, 0, 0, PHOTO_SIZE, PHOTO_SIZE);
  picture.close();
  return canvas.toDataURL("image/jpeg", 0.85);
}
