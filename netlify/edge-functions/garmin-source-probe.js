// Live receiver for the form-garmin-ingress project. Tests live in FORM-iOS integrations/garmin-push.
const respond = status => new Response(null, { status, headers: { 'cache-control': 'no-store' } });
const HEALTH = ['dailies', 'sleeps', 'hrv', 'userMetrics'];
const routes = new Map(['activities', 'activityDetails', 'activityFiles', ...HEALTH]
  .map(name => [`/integrations/garmin/${name}`, name]));
const limits = { activities: 2, activityDetails: 60, activityFiles: 2, dailies: 30, sleeps: 10, hrv: 10, userMetrics: 2 };
const rpcs = { activities: 'form_garmin_receive_activities', activityDetails: 'form_garmin_receive_activity_details',
  activityFiles: 'form_garmin_receive_activity_files', ...Object.fromEntries(HEALTH.map(n => [n, 'form_garmin_receive_daily'])) };

// Health pushes: one date and the listed numbers. Heart-rate, sleep-stage and HRV time series are dropped here.
const healthFields = {
  dailies: ['durationInSeconds', 'steps', 'activeTimeInSeconds', 'moderateIntensityDurationInSeconds',
    'vigorousIntensityDurationInSeconds', 'restingHeartRateInBeatsPerMinute', 'averageStressLevel', 'maxStressLevel',
    'bodyBatteryChargedValue', 'bodyBatteryDrainedValue'],
  sleeps: ['durationInSeconds', 'deepSleepDurationInSeconds', 'lightSleepDurationInSeconds', 'remSleepInSeconds',
    'awakeDurationInSeconds'],
  hrv: ['lastNightAvg', 'lastNight5MinHigh'],
  userMetrics: ['vo2Max', 'fitnessAge'],
};

// Activity Details: the same rules as supabase/functions/_shared/garmin/activity-details.mjs (a test holds the two
// together). Positions and every unlisted field are dropped here and never leave the gateway.
// Sample: [offset s, metres, heart rate, timer s, cadence as sent, elevation m, air temperature C, power W]
const RUN = /(^|_)(RUN|RUNNING)$/;
const within = (value, low, high, places = 0) => Number.isFinite(value) && value >= low && value <= high
  ? Math.round(value * 10 ** places) / 10 ** places : null;

export function details(item) {
  if (!item || typeof item.userId !== 'string' || !item.userId.trim() || item.userId.length > 256) return null;
  const raw = item.activityId ?? item.summary?.activityId;
  const activityId = typeof raw === 'number' && Number.isSafeInteger(raw) ? String(raw) : raw;
  if (typeof activityId !== 'string' || !/^[A-Za-z0-9_.:-]{1,128}$/.test(activityId)) return null;
  const summary = item.summary ?? {};
  const start = summary.startTimeInSeconds;
  if (summary.manual === true || !Number.isInteger(start) || start < 0 || !Array.isArray(item.samples)) return null;
  const type = typeof summary.activityType === 'string' && /^[A-Z_]{1,80}$/.test(summary.activityType)
    ? summary.activityType : null;
  const extras = type === null || RUN.test(type);
  const samples = [];
  let last = -1;
  for (const s of item.samples) {
    const offset = s?.startTimeInSeconds - start, metres = s?.totalDistanceInMeters;
    if (!Number.isFinite(offset) || offset < 0 || offset <= last || !Number.isFinite(metres) || metres < 0) continue;
    const timer = Number.isFinite(s.timerDurationInSeconds) ? s.timerDurationInSeconds : offset;
    samples.push([offset, Math.round(metres * 100) / 100, within(s.heartRate, 30, 240), timer,
      extras ? within(s.stepsPerMinute, 0, 400, 1) : null,
      extras ? within(s.elevationInMeters, -500, 9000, 1) : null,
      extras ? within(s.airTemperatureCelcius ?? s.airTemperatureCelsius, -60, 70, 1) : null,
      extras ? within(s.powerInWatts, 0, 3000) : null]);
    last = offset;
  }
  if (!samples.length) return null;
  const step = Math.ceil(samples.length / 40000);
  const laps = (Array.isArray(item.laps) ? item.laps : []).map(l => l?.startTimeInSeconds - start)
    .filter(o => Number.isFinite(o) && o >= 0).slice(0, 600);
  const event = { userId: item.userId, activityId, laps, samples: step > 1 ? samples.filter((_, i) => i % step === 0) : samples,
    startTimeInSeconds: start };
  if (type) event.activityType = type;
  if (Number.isInteger(summary.startTimeOffsetInSeconds) && Math.abs(summary.startTimeOffsetInSeconds) < 100000) {
    event.startTimeOffsetInSeconds = summary.startTimeOffsetInSeconds;
  }
  if (typeof summary.deviceName === 'string' && /^[\p{L}\p{N} ._()+-]{1,80}$/u.test(summary.deviceName)) {
    event.deviceName = summary.deviceName;
  }
  return event;
}

// Activity Files: only a run's own FIT file, recorded on the watch. The one-time link goes to the server, which
// downloads it once; the file itself never passes through here.
export function activityFile(item) {
  if (!item || typeof item.userId !== 'string' || !item.userId.trim() || item.userId.length > 256) return null;
  const activityId = typeof item.activityId === 'number' && Number.isSafeInteger(item.activityId)
    ? String(item.activityId) : item.activityId;
  if (typeof activityId !== 'string' || !/^[A-Za-z0-9_.:-]{1,128}$/.test(activityId)) return null;
  if (item.manual === true || item.fileType !== 'FIT' || typeof item.activityType !== 'string'
    || !RUN.test(item.activityType) || !Number.isInteger(item.startTimeInSeconds) || item.startTimeInSeconds < 0) return null;
  if (typeof item.callbackURL !== 'string' || item.callbackURL.length > 2000
    || !/^https:\/\/apis\.garmin\.com\/wellness-api\/rest\/activityFile\?[A-Za-z0-9_.~%=&+-]+$/.test(item.callbackURL)) return null;
  return { userId: item.userId, activityId, callbackURL: item.callbackURL, activityType: item.activityType,
    startTimeInSeconds: item.startTimeInSeconds };
}

export function healthDay(feed, item) {
  if (!item || typeof item.userId !== 'string' || !item.userId.trim() || item.userId.length > 256) return null;
  if (typeof item.calendarDate !== 'string' || !/^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(item.calendarDate)) return null;
  const event = { userId: item.userId, calendarDate: item.calendarDate };
  // Garmin sends -1 for "not enough data".
  for (const key of healthFields[feed]) if (Number.isFinite(item[key]) && item[key] >= 0 && item[key] <= 1e7) event[key] = item[key];
  const score = item.overallSleepScore?.value;
  if (feed === 'sleeps' && Number.isFinite(score) && score >= 0 && score <= 100) event.sleepScore = score;
  return Object.keys(event).length > 2 ? event : null;
}

function activity(item) {
  if (!item || ![item.userId, item.summaryId].every(id => typeof id === 'string' && id.trim() && id.length <= 256)) throw Error();
  const event = { userId: item.userId, summaryId: item.summaryId };
  for (const key of ['activityId', 'workoutId']) {
    if (item[key] == null) continue;
    if (typeof item[key] !== 'string' || !/^[A-Za-z0-9_.:-]{1,128}$/.test(item[key])) throw Error();
    event[key] = item[key];
  }
  if (typeof item.activityType === 'string' && /^[A-Z_]{1,80}$/.test(item.activityType)) event.activityType = item.activityType;
  for (const field of ['startTimeInSeconds', 'durationInSeconds', 'distanceInMeters',
    'averageHeartRateInBeatsPerMinute', 'maxHeartRateInBeatsPerMinute', 'averageSpeedInMetersPerSecond', 'totalElevationGainInMeters']) {
    if (Number.isFinite(item[field]) && item[field] >= 0) event[field] = item[field];
  }
  // Brand rule: data views name the device ("Garmin Forerunner 965"). Plain printable text only.
  if (typeof item.deviceName === 'string' && /^[\p{L}\p{N} ._()+-]{1,80}$/u.test(item.deviceName)) event.deviceName = item.deviceName;
  // A manual or web-uploaded activity never files itself.
  for (const flag of ['manual', 'isWebUpload']) if (typeof item[flag] === 'boolean') event[flag] = item[flag];
  return event;
}

// Several runs can be megabytes of samples; the database takes them in pieces.
function batches(events, route) {
  if (route !== 'activityDetails') return [events];
  const out = [];
  let current = [], size = 0;
  for (const event of events) {
    if (current.length && (current.length >= 50 || size + event.samples.length > 20000)) { out.push(current); current = []; size = 0; }
    current.push(event); size += event.samples.length;
  }
  if (current.length) out.push(current);
  return out;
}

export async function receive(request, siteId, env, send) {
  const url = new URL(request.url);
  const route = routes.get(url.pathname);
  if (siteId !== '2f8af10b-c7cf-418c-b3ad-6dc7b1864380' || url.hostname !== 'form-garmin-ingress.netlify.app' || !route) return respond(403);
  if (request.method !== 'POST') return respond(405);
  const limit = limits[route] * 1024 * 1024;
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') return respond(415);
  if (!env.GARMIN_GATEWAY_TOKEN || !env.FORM_SUPABASE_PUBLISHABLE_KEY) return respond(503);

  const reader = request.body?.getReader();
  if (!reader) return respond(400);
  const chunks = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > limit) {
        await reader.cancel();
        return respond(413);
      }
      chunks.push(value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk,offset); offset += chunk.length; }
    // Details are large: quote the long ids in the text instead of visiting every value with a reviver.
    const text = new TextDecoder().decode(bytes);
    const batch = route !== 'activities'
      ? JSON.parse(text.replace(/("activityId"\s*:\s*)([0-9]{1,40})(?=\s*[,}])/g, '$1"$2"'))
      : JSON.parse(text, (key, value, context) => {
      if ((key === 'activityId' || key === 'workoutId') && typeof value === 'number') {
        if (context?.source && /^[0-9]{1,40}$/.test(context.source)) return context.source;
        if (!Number.isSafeInteger(value) || value < 0) throw Error();
        return String(value);
      }
      return value;
    });
    if (!batch || Object.keys(batch).length !== 1 || !Object.hasOwn(batch,route) || !Array.isArray(batch[route])
      || !batch[route].length || batch[route].length > 1000) return respond(400);
    const reduce = { activities: activity, activityDetails: details, activityFiles: activityFile }[route]
      ?? (item => healthDay(route, item));
    const events = batch[route].map(item => reduce(item)).filter(Boolean);
    // Nothing to keep (a typed-in activity, a bike ride's file): Garmin still gets its 200.
    if (!events.length) return respond(200);
    try {
      for (const part of batches(events, route)) {
        const result = await send('https://pbgsjjegycacodiltbhn.supabase.co/rest/v1/rpc/' + rpcs[route], {
          method: 'POST', redirect: 'error', signal: AbortSignal.timeout(25000),
          headers: { 'content-type': 'application/json', apikey: env.FORM_SUPABASE_PUBLISHABLE_KEY, 'x-form-gateway': env.GARMIN_GATEWAY_TOKEN },
          body: JSON.stringify(HEALTH.includes(route) ? { feed: route, events: part } : { events: part }),
        });
        if (result.status !== 204) return respond(503);
      }
      return respond(200);
    } catch { return respond(503); }
  } catch { return respond(400); }
}

export default function gateway(request, context) {
  const env = {GARMIN_GATEWAY_TOKEN: Netlify.env.get('GARMIN_GATEWAY_TOKEN'), FORM_SUPABASE_PUBLISHABLE_KEY: Netlify.env.get('FORM_SUPABASE_PUBLISHABLE_KEY')};
  return receive(request, context.site.id, env, fetch);
}
export const config = {path:['/integrations/garmin/activities','/integrations/garmin/activityDetails',
  '/integrations/garmin/activityFiles','/integrations/garmin/dailies','/integrations/garmin/sleeps',
  '/integrations/garmin/hrv','/integrations/garmin/userMetrics']};
