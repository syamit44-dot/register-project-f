const FARM_STATUSES = { PENDING: "pending", EDIT: "edited", APPROVE: "approved", REJECT: "rejected" };

export function toFarmSummary({ farm, device, alarm, egg, silonic, userapp }, modelNames) {
  const equipment = [
    ...device.map((item) => ({ ...item, modelId: item.modelTemp })),
    ...alarm.map((item) => ({ ...item, modelId: item.modelAlarm })),
    ...egg.map((item) => ({ ...item, modelId: item.modelEgg })),
    ...silonic.map((item) => ({ ...item, modelId: item.modelSilonic })),
  ];
  const houses = new Map();
  for (const item of equipment) {
    if (!houses.has(item.house)) {
      houses.set(item.house, { id: item.house, name: `House ${item.house}`, equipment: [] });
    }
    const house = houses.get(item.house);
    house.equipment.push({
      id: `${item.modelId}-${item.id}`,
      model: modelNames.get(item.modelId) ?? item.modelId,
      platform: item.type?.toLowerCase(),
      serialNumber: item.controllerSN || item.serialNumber,
      smartlinkSerial: item.smartlinkSN,
    });
  }
  const platforms = new Set(equipment.map((item) => item.type?.toLowerCase()).filter(Boolean));

  return {
    id: farm.id,
    product_family: farm.product_family ?? "standard",
    icon_id: farm.icon_id,
    icon_text: farm.icon_text,
    farm_name: farm.nameFarm,
    farm_short: farm.companyName,
    house_count: Number(farm.numbOfHouse),
    status: FARM_STATUSES[farm.status] ?? "pending",
    platform: platforms.size > 1 ? "SmartLink / TempView" : platforms.values().next().value,
    platforms: [...platforms],
    device_model: [...new Set(device.map((item) => modelNames.get(item.modelTemp) ?? item.modelTemp))].join(", "),
    address: farm.address1,
    subdistrict: farm.address2,
    district: farm.townCity,
    province: farm.province,
    country: farm.country,
    postal_code: farm.postcode,
    timezone: farm.timezone,
    contact_name: farm.contact,
    contact_phone: farm.mobile,
    contact_email: farm.emailFarm,
    dealer_name: farm.saleName,
    dealer_contact: farm.saleContract,
    note: farm.note,
    pdpa_consent: farm.pdpa_consent,
    created_at: farm.date_created,
    updated_at: farm.date_edit,
    houses: [...houses.values()].sort((a, b) => Number(a.id) - Number(b.id)),
    app_users: userapp.map(({ id, username, userType, isDealer, userEmail, deviceModel }) => ({
      id,
      username,
      email: userEmail,
      is_dealer: Boolean(isDealer),
      device_model: deviceModel,
      model_name: modelNames.get(deviceModel) ?? deviceModel,
      user_type: userType === "Superuser" ? "super" : "normal",
    })),
  };
}
