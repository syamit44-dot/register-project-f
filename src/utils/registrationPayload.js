import { isValidRegistrationEmail, validateFarmInformation } from "./registrationValidation.js";

const equipmentFields = [
  { output: "device", enabled: "model_enabled", models: "device_models", communication: "device_communication", modelField: "modelTemp", serialField: "controllerSN" },
  { output: "alarm", enabled: "alarm_enabled", models: "alarms", communication: "alarm_communication", modelField: "modelAlarm", serialField: "serialNumber" },
  { output: "silonic", enabled: "silonic_enabled", models: "silonic_models", communication: "silonic_communication", modelField: "modelSilonic", serialField: "serialNumber" },
  { output: "egg", enabled: "egg_enabled", models: "egg_models", communication: "egg_communication", modelField: "modelEgg", serialField: "serialNumber" },
];

export class RegistrationInputError extends Error {
  constructor(message, step) {
    super(message);
    this.step = step;
  }
}

export const APP_USERNAME_MAX_LENGTH = 50;

export function isValidAppUsername(value) {
  return typeof value === "string" && value === value.trim()
    && value.length <= APP_USERNAME_MAX_LENGTH && /^[a-z0-9]+@[a-z0-9]+$/.test(value);
}

export function sanitizeAppUsername(value) {
  const [name, ...farm] = value.toLowerCase().replace(/[^a-z0-9@]/g, "").split("@");
  return (farm.length ? `${name}@${farm.join("")}` : name).slice(0, APP_USERNAME_MAX_LENGTH);
}

export const MAIN_APP_USERS_PER_MODEL = 5;

export function duplicateAppUsernames(users) {
  const seen = new Set();
  const duplicates = new Set();
  for (const { username } of users) {
    const name = username?.trim();
    if (!name) continue;
    if (seen.has(name)) duplicates.add(name);
    seen.add(name);
  }
  return duplicates;
}

export function appUserCounts(users) {
  const main = users.filter((user) => !user.is_dealer);
  return {
    main: main.length,
    superusers: main.filter((user) => user.user_type === "super").length,
    distributors: users.length - main.length,
  };
}

// Step 2 (devices). `lenient` skips incomplete houses instead of throwing, so the app-user step can
// still be checked on its own (used by registrationStepStatus for the stepper).
function collectEquipment(data, t, original, productFamily, lenient = false) {
  const equipment = { device: [], alarm: [], silonic: [], egg: [] };
  const appModelIds = new Set();

  const houseCount = Number(data.house_count);
  if (data.houses.length < houseCount && !lenient) {
    const house = t("numberedHouse", { number: data.houses.length + 1 });
    throw new RegistrationInputError(t("registrationHouseNeedsEquipment", { house }), 1);
  }
  data.houses.slice(0, houseCount).forEach((house, index) => {
    const enabled = equipmentFields.filter((field) => house[field.enabled]);
    const houseName = t("numberedHouse", { number: index + 1 });
    if (enabled.length === 0) {
      if (lenient) return;
      throw new RegistrationInputError(t("registrationHouseNeedsEquipment", { house: houseName }), 1);
    }
    for (const field of enabled) {
      const item = house[field.models]?.[0];
      // AviCore controllers are always SmartLink; the backend copies the controller S/N into smartlinkSN.
      const forcedSmartlink = productFamily === "avicore" && field.output === "device";
      const communication = house[field.communication];
      const type = forcedSmartlink || communication?.smartlink ? "SMARTLINK" : communication?.tempview ? "TEMPVIEW" : "";
      const needsSmartlinkSerial = field.output === "device" && type === "SMARTLINK" && !forcedSmartlink;
      if (!item?.model_id || !item.serial_number?.trim() || !type
        || (needsSmartlinkSerial && !house.smartlink_serial_number?.trim())) {
        if (lenient) continue;
        throw new RegistrationInputError(t("registrationHouseIncomplete", { house: houseName }), 1);
      }
      const row = {
        house: String(index + 1),
        type,
        [field.modelField]: item.model_id,
        [field.serialField]: item.serial_number.trim(),
      };
      const id = item.id ?? original?.houses[index]?.[field.models]?.[0]?.id;
      if (id) row.id = id;
      if (field.output === "device") {
        appModelIds.add(String(item.model_id));
        if (needsSmartlinkSerial) row.smartlinkSN = house.smartlink_serial_number.trim();
      }
      if (field.output === "silonic") {
        row.useApp = type === "SMARTLINK" && Boolean(house.silonic_use_app);
        if (row.useApp) appModelIds.add(String(item.model_id));
      }
      equipment[field.output].push(row);
    }
  });
  return { equipment, appModelIds };
}

// Step 3 (app users), checked against the controllers chosen in step 2.
function collectAppUsers(data, t, isDealer, original, appModelIds) {
  const appUsers = data.app_users.filter((user) => user.device_model || user.email || user.username !== "default1234");
  const [duplicateUsername] = duplicateAppUsernames(appUsers);
  if (duplicateUsername) {
    throw new RegistrationInputError(t("appUsernameDuplicate", { username: duplicateUsername }), 2);
  }
  const usersByModel = new Map();
  for (const user of appUsers) {
    const model = String(user.device_model ?? "");
    if (!usersByModel.has(model)) usersByModel.set(model, []);
    usersByModel.get(model).push(user);
  }
  for (const [model, users] of usersByModel) {
    if (!appModelIds.has(model)) throw new RegistrationInputError(t("registrationUserNeedsController"), 2);
    const counts = appUserCounts(users);
    const previous = appUserCounts(original?.app_users.filter((user) => String(user.device_model) === model) ?? []);
    if (counts.main > Math.max(MAIN_APP_USERS_PER_MODEL, previous.main)) {
      throw new RegistrationInputError(t("userLimitWarning"), 2);
    }
    if (counts.superusers > Math.max(1, previous.superusers)) {
      throw new RegistrationInputError(t("appSuperuserLimit"), 2);
    }
    if (counts.distributors > Number(isDealer)) throw new RegistrationInputError(t("dealerAppUserLimit"), 2);
  }

  return appUsers.map((user) => {
    const model = String(user.device_model ?? "");
    const previous = original?.app_users.find((item) => item.id === user.id || (!user.id && item.username === user.username));
    if (previous?.username !== user.username && !isValidAppUsername(user.username)) {
      throw new RegistrationInputError(t("registrationAppUsernameInvalid"), 2);
    }
    const email = user.email?.trim() || null;
    if (email && email !== previous?.email && !isValidRegistrationEmail(email)) {
      throw new RegistrationInputError(t("registrationInvalidAppEmail", { username: user.username }), 2);
    }
    return {
      username: user.username,
      ...(previous ? { id: previous.id } : {}),
      deviceModel: Number(model),
      userType: user.user_type === "super" ? "Superuser" : "Normaluser",
      isDealer: Boolean(user.is_dealer),
      userEmail: email,
    };
  });
}

export function registrationPayload(data, t, isDealer = false, original = null, productFamily = "temp") {
  const farmError = validateFarmInformation(data, t, original);
  if (farmError) throw new RegistrationInputError(farmError, 0);
  const { equipment, appModelIds } = collectEquipment(data, t, original, productFamily);
  const farmName = data.farm_name.trim();
  const userapp = collectAppUsers(data, t, isDealer, original, appModelIds);

  return {
    farm: {
      ...(original ? { id: original.id, date_edit: original.date_edit } : {}),
      nameFarm: farmName,
      companyName: data.farm_short.trim(),
      numbOfHouse: String(data.house_count),
      address1: data.address,
      address2: data.subdistrict,
      townCity: data.district,
      province: data.province,
      country: data.country || undefined,
      postcode: data.postal_code,
      timezone: data.timezone || undefined,
      contact: data.contact_name,
      mobile: data.contact_phone,
      emailFarm: data.contact_email,
      saleName: data.dealer_name,
      saleContract: {
        phone: data.dealer_contact_phone,
        line: data.dealer_contact_line,
        email: data.dealer_contact_email,
        other_label: data.dealer_contact_other_label,
        other_value: data.dealer_contact_other_value,
      },
      note: data.note,
      pdpa_consent: data.pdpa_consent,
    },
    ...equipment,
    userapp,
  };
}

// Per-step completeness for the stepper: each step is judged on its own required fields
// (optional fields don't count), so a later step can be complete while an earlier one is not.
export function registrationStepStatus(data, t, isDealer = false, original = null, productFamily = "temp") {
  const passes = (check) => {
    try {
      check();
      return true;
    } catch (error) {
      if (!(error instanceof RegistrationInputError)) throw error;
      return false;
    }
  };
  const farm = !validateFarmInformation(data, t, original);
  const devices = passes(() => collectEquipment(data, t, original, productFamily));
  const { appModelIds } = collectEquipment(data, t, original, productFamily, true);
  // App users: at least one real (non-placeholder) user, each with a device model and username, and all rules pass.
  const addedUsers = data.app_users.filter((user) => user.device_model || user.email || user.username !== "default1234");
  const users = addedUsers.length > 0
    && addedUsers.every((user) => user.device_model && user.username?.trim())
    && passes(() => collectAppUsers(data, t, isDealer, original, appModelIds));
  const confirm = original ? farm && devices && users : Boolean(data.pdpa_consent);
  return [farm, devices, users, confirm];
}

export function registrationErrorMessage(error, t) {
  if (error instanceof RegistrationInputError) return error.message;
  const response = error.response?.data;
  if (response && typeof response === "object") {
    if (response.code === "app_username_duplicate" || response.code === "app_username_taken") {
      const key = response.code === "app_username_duplicate" ? "appUsernameDuplicate" : "appUsernameTaken";
      return t(key, { username: response.username });
    }
    const detail = response.detail ?? response.error ?? response.message;
    if (typeof detail === "string") return detail;
    if (detail && typeof detail === "object") {
      const messages = Object.entries(detail).flatMap(([field, errors]) => (
        Array.isArray(errors) ? errors.filter((message) => typeof message === "string").map((message) => `${field} — ${message}`) : []
      ));
      if (messages.length) return messages.join(" ");
    }
  }
  return t("submissionFailed");
}
