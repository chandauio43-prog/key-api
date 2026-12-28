import { applyCors, getKeyRecord, saveKeyRecord } from './_utils.js';

export default async function handler(req, res) {
  applyCors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();

  const body = req.method === 'POST' ? (req.body || {}) : (req.query || {});
  const key = (body.license_key || body.key || '').trim();
  const androidId = body.android_id || '';

  if (!key) {
    return res.status(200).json({
      valid: false, success: false, authorized: false, unlocked: false,
      activated: false, verified: false, status: 'invalid',
      key_status: 'invalid', message: 'Missing key'
    });
  }

  const rec = await getKeyRecord(key);
  if (!rec) {
    return res.status(200).json({
      valid: false, success: false, authorized: false, unlocked: false,
      activated: false, verified: false, status: 'invalid',
      key_status: 'invalid', message: 'Invalid key'
    });
  }

  const now = Date.now();
  const exp = rec.expires_at || '2099-01-01T00:00:00Z';
  const expiresMs = Date.parse(exp);
  const remainingMs = expiresMs ? expiresMs - now : null;

  if (rec.revoked || (expiresMs && expiresMs < now)) {
    return res.status(200).json({
      valid: false, success: false, authorized: false, unlocked: false,
      activated: false, verified: false, status: 'expired',
      key_status: 'expired', message: 'Key expired or revoked',
      tier: rec.tier || 'free', expires_at: exp
    });
  }

  if (rec.android_id && androidId && rec.android_id !== androidId) {
    return res.status(200).json({
      valid: false, success: false, authorized: false, unlocked: false,
      activated: false, verified: false, status: 'device_mismatch',
      key_status: 'device_mismatch', message: 'Device mismatch',
      tier: rec.tier || 'free', expires_at: exp
    });
  }

  if (!rec.android_id && androidId) {
    rec.android_id = androidId;
    rec.activated_at = rec.activated_at || new Date().toISOString();
    await saveKeyRecord(key, rec);
  }

  const tier = (rec.tier || 'free').toLowerCase();
  const isVip = tier === 'vip';
  const createdIso = rec.created_at || new Date().toISOString();

  const response = {
    valid: true,
    success: true,
    authorized: true,
    unlocked: true,
    activated: true,
    verified: true,
    status: 'ACTIVE',
    key_status: 'ACTIVE',
    licenseStatus: 'ACTIVE',
    license_key: key,
    android_id: androidId,
    tier: isVip ? 'vip' : 'free',
    is_vip: isVip,
    isVip: isVip,
    is_paid: isVip,
    isPaid: isVip,
    plan: isVip ? 'MASTER' : 'FREE',
    planName: isVip ? 'MASTER' : 'FREE',
    planText: isVip ? 'MASTER · VIP' : 'FREE',
    plan_details: isVip ? 'MASTER · VIP' : 'FREE',
    keyType: isVip ? 'MASTER' : 'FREE',
    keyTypeDisplay: isVip ? 'MASTER' : 'FREE',
    expires_at: exp,
    expiresAt: exp,
    expires: exp,
    timeLeft: isVip ? 'VIP' : 'FREE',
    time_left: isVip ? 'VIP' : 'FREE',
    days_remaining: isVip ? 9999 : 0,
    daysLeft: isVip ? 9999 : 0,
    remainingDays: isVip ? 9999 : 0,
    unlimitedDevices: true,
    unlimited_devices: true,
    unlimited: true,
    isUnlimitedDevices: true,
    deviceLimit: -1,
    maxDevices: 100,
    device_policy: 'Unlimited devices',
    devicePolicy: 'Unlimited devices',
    remoteFeatures: {
      esp: true,
      aimbot: true,
      player: true,
      world: true,
      farm: true
    },
    remoteSubFeatures: {
      esp_master: true, esp_enable: true, esp_line: true, esp_box: true,
      esp_skeleton: true, esp_name: true, esp_distance: true, esp_roster: true,
      esp_team: true, esp_radar: true, esp_offscreen: true, esp_health: true,
      esp_hide_offline: true, esp_count: true, esp_crosshair: true, esp_plant: true,
      esp_vehicle: true, esp_item: true, esp_chams: true, esp_line_custom: true,
      esp_cabinet: true,
      aim_magic_bullet: true, aim_fast_hit: true, aim_triggerbot: true,
      aim_no_recoil: true, aim_no_scope_recoil: true, aim_no_spread: true,
      aim_aggro: true, aim_through_wall: true, aim_v1: true, aim_draw_fov: true,
      aim_v2: true, aim_wide_camera: true,
      player_no_fall: true, player_speed: true, player_waypoint: true,
      player_fly: true, player_pet_fly: true, player_veh_fly: true,
      player_self_kill: true, player_instant_bomb: true, player_bomb_splash: true,
      player_stealth: true, player_super_invis: true, player_anti_invis: true,
      player_community: true,
      world_tree_remove: true, world_grass_remove: true, world_texture_remove: true,
      world_force_build: true, world_underwater_build: true, world_underwater_walk: true,
      world_rotate_build: true, world_sep_foundations: true, world_force_close_doors: true,
      world_auto_pickup: true, world_freeze_zombies: true, world_freeze_tank: true,
      world_freeze_heli: true, world_freeze_turret: true, world_freeze_elec_turret: true,
      world_kill_monsters: true, world_custom_sky: true, world_custom_ground: true,
      world_no_fog: true, world_always_day: true, world_custom_fog: true,
      world_custom_exposure: true, world_custom_shadow: true, world_custom_water: true,
      world_custom_water_fog: true, world_sky_rot: true,
      farm_auto: true, farm_ore_esp: true, farm_auto_chat: true, farm_pinger: true,
      farm_enemy_lag: true, farm_anti_enemy_lag: true, farm_aggressive_bypass: true,
      farm_device_unban: true, farm_room_unlock: true, farm_door_bypass: true
    },

    key_created_by: 'SARKAR MODZ',
    createdByName: 'SARKAR MODZ',
    createdAt: createdIso,
    key_created_at: createdIso,
    createdBy: { name: 'SARKAR MODZ', role: 'SUPER_ADMIN' },
    creator: { name: 'SARKAR MODZ', role: 'SUPER_ADMIN' },
    serverStatus: 'ONLINE',
    notice: 'Welcome to Key Management . System online!',
    updateRequired: true,
    forceUpdate: false,
    updateUrl: 'https://t.me/SigmaLios',
    message: 'Expires: ' + exp,
    remaining_ms: remainingMs,
    durationDays: isVip ? 9999 : 0,
    permanent: false,
    licensePreview: key.slice(0, 4) + '...' + key.slice(-4),
    licenseId: key,
    keyId: key,
    geoCountry: 'NG',
    device: { model: null, androidVersion: null, appVersion: null },
    license: {
      id: key,
      keyPreview: key.slice(0, 4) + '...' + key.slice(-4),
      type: isVip ? 'MASTER' : 'FREE',
      rawType: isVip ? 'MASTER' : 'FREE',
      plan: isVip ? 'MASTER' : 'FREE',
      planDetails: isVip ? 'MASTER · VIP' : 'FREE',
      status: 'ACTIVE',
      lifecycle: 'ACTIVE',
      unlimitedDevices: true,
      deviceLimit: -1,
      devicesUsed: 1,
      expiresAt: exp,
      remainingDays: isVip ? 9999 : 0,
      timeLeft: isVip ? 'VIP' : 'FREE',
      createdBy: { name: 'SARKAR MODZ', role: 'SUPER_ADMIN' },
      entitlements: isVip
        ? ['MASTER_ACCESS', 'VIP_ACCESS', 'UNLIMITED_DEVICES']
        : ['FREE_ACCESS']
    }
  };

  return res.status(200).json(response);
}
