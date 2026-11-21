export function matchesFarmPlatforms(platforms, selected) {
  return selected.length === 0 || selected.some((platform) => (
    platform === "SmartLink / TempView"
      ? ["smartlink", "tempview"].every((type) => platforms.includes(type))
      : platforms.includes(platform)
  ));
}
