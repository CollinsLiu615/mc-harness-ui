/**
 * Host half of the Minecraft UI skin.
 *
 * Two jobs:
 *
 *   1. Register the `sessionCost` projection — the fold that turns a session's
 *      provider-reported token usage into money. It replays the durable log,
 *      keeps peak and off-peak buckets apart, and prices each model route with
 *      the official DeepSeek table. The Client half (`client.js`) reads the
 *      wire view; the two surfaces (the line above the composer and the
 *      advancement-style toast) therefore always agree.
 *   2. Nothing else. Everything visible lives in the Client half.
 *
 * Price reference: https://api-docs.deepseek.com/zh-cn/quick_start/pricing
 * Peak hours are Beijing time (UTC+8), Monday through Friday, 09:00-12:00 and
 * 14:00-18:00; off-peak prices are half of the peak prices. Chinese statutory
 * holidays are not excluded — the plugin has no holiday calendar.
 *
 * Lifted from the author's standalone `@local/dsh-session-cost` so one plugin
 * carries the whole look; that package can be turned off once this one is on
 * (both register the same key, and a shared key is reference counted, so having
 * both enabled is harmless as well).
 */

/**
 * The projection registry is the only Host service this capability needs.
 * Without it the plugin stays inactive instead of throwing.
 */
export const inject = ['sessionProjections'];

/** Peak prices in currency units per 1M tokens (DeepSeek flash tier). */
const DEFAULT_PRICE = Object.freeze({
  input: 2,
  output: 8,
  cacheRead: 0.04,
  cacheWrite: 0,
});

/** DeepSeek's "pro" tier, matched when the row config does not override it. */
const BUILTIN_MODELS = Object.freeze({
  'deepseek-v4-pro': Object.freeze({ input: 9, output: 27, cacheRead: 0.3, cacheWrite: 0 }),
});

const DEFAULT_CURRENCY = 'CNY';
const DEFAULT_OFF_PEAK_FACTOR = 0.5;
const MILLION = 1_000_000;
const BEIJING_OFFSET_MS = 8 * 60 * 60 * 1000;
const RATE_KEYS = ['peak', 'offpeak'];
const BUCKET_KEYS = [
  'uncachedInputTokens',
  'outputTokens',
  'cacheReadTokens',
  'cacheWriteTokens',
];

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function nonNegative(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function numberOr(value, fallback) {
  return nonNegative(value) ? value : fallback;
}

/**
 * DeepSeek peak pricing window, evaluated in Beijing time: Monday-Friday,
 * 09:00-12:00 and 14:00-18:00. Invalid timestamps price as off-peak.
 */
function isPeak(time) {
  if (typeof time !== 'number' || !Number.isFinite(time)) return false;
  const beijing = new Date(time + BEIJING_OFFSET_MS);
  const day = beijing.getUTCDay();
  if (day === 0 || day === 6) return false;
  const minutes = beijing.getUTCHours() * 60 + beijing.getUTCMinutes();
  return (minutes >= 9 * 60 && minutes < 12 * 60)
    || (minutes >= 14 * 60 && minutes < 18 * 60);
}

/** Normalize one price entry, falling back field by field. */
function normalizePrice(raw, fallback) {
  const source = isRecord(raw) ? raw : {};
  return {
    input: numberOr(source.input, fallback.input),
    output: numberOr(source.output, fallback.output),
    cacheRead: numberOr(source.cacheRead, fallback.cacheRead),
    cacheWrite: numberOr(source.cacheWrite, fallback.cacheWrite),
  };
}

/** Read the plugin row config; it carries no Config schema, so validate here. */
function normalizePricing(raw) {
  const source = isRecord(raw) ? raw : {};
  const defaultPrice = normalizePrice(source.default, DEFAULT_PRICE);

  const models = {};
  for (const [key, value] of Object.entries(BUILTIN_MODELS)) {
    models[key] = normalizePrice(value, defaultPrice);
  }
  if (isRecord(source.models)) {
    for (const [key, value] of Object.entries(source.models)) {
      if (typeof key !== 'string' || key.trim() === '') continue;
      models[key] = normalizePrice(value, defaultPrice);
    }
  }

  return {
    currency: source.currency === 'USD' ? 'USD' : DEFAULT_CURRENCY,
    offPeakFactor: numberOr(source.offPeakFactor, DEFAULT_OFF_PEAK_FACTOR),
    defaultPrice,
    models,
  };
}

function emptyBuckets() {
  return {
    uncachedInputTokens: 0,
    outputTokens: 0,
    cacheReadTokens: 0,
    cacheWriteTokens: 0,
  };
}

function emptyRates() {
  return { peak: emptyBuckets(), offpeak: emptyBuckets() };
}

function bucketsOf(usage) {
  return {
    uncachedInputTokens: numberOr(usage.inputTokens, 0),
    outputTokens: numberOr(usage.outputTokens, 0),
    cacheReadTokens: numberOr(usage.cacheReadTokens, 0),
    cacheWriteTokens: numberOr(usage.cacheWriteTokens, 0),
  };
}

function bucketsEqual(left, right) {
  return BUCKET_KEYS.every((key) => left[key] === right[key]);
}

function addBuckets(left, right) {
  return {
    uncachedInputTokens: left.uncachedInputTokens + right.uncachedInputTokens,
    outputTokens: left.outputTokens + right.outputTokens,
    cacheReadTokens: left.cacheReadTokens + right.cacheReadTokens,
    cacheWriteTokens: left.cacheWriteTokens + right.cacheWriteTokens,
  };
}

function subtractBuckets(left, right) {
  const result = {};
  for (const key of BUCKET_KEYS) result[key] = Math.max(0, left[key] - right[key]);
  return result;
}

/** The model route a request was dispatched with, when this event records one. */
function routeOf(event) {
  if (event.type === 'request/header') {
    const config = event.data?.header?.config;
    if (isRecord(config) && typeof config.provider === 'string' && typeof config.model === 'string') {
      return { provider: config.provider, model: config.model };
    }
    return null;
  }
  if (event.type === 'request/context') {
    const data = event.data;
    if (isRecord(data) && typeof data.provider === 'string' && typeof data.model === 'string') {
      return { provider: data.provider, model: data.model };
    }
  }
  return null;
}

/**
 * The usage sample one settlement reports for its attempt: the event's own
 * `usage`, or the last `usage` raw chunk of its compact stream.
 */
function usageOf(event) {
  if (event.type !== 'assistant/message' && event.type !== 'assistant/attempt') return undefined;
  const data = event.data;
  if (!isRecord(data)) return undefined;
  if (isRecord(data.usage)) return data.usage;
  const stream = data.stream;
  if (!Array.isArray(stream)) return undefined;
  for (let index = stream.length - 1; index >= 0; index -= 1) {
    const record = stream[index];
    if (isRecord(record) && record.type === 'chunk' && isRecord(record.chunk) && record.chunk.type === 'usage') {
      return isRecord(record.chunk.usage) ? record.chunk.usage : undefined;
    }
  }
  return undefined;
}

function assertBuckets(value, path) {
  if (!isRecord(value)) throw new TypeError(`${path} must be an object`);
  const result = {};
  for (const key of BUCKET_KEYS) {
    if (!nonNegative(value[key])) throw new TypeError(`${path}.${key} must be a non-negative number`);
    result[key] = value[key];
  }
  return result;
}

/**
 * Runtime schema for persisted state. The projection registry only calls
 * `parse`, so a dependency-free validator keeps the bundle import-free while
 * still rejecting corrupt or pre-v2 checkpoints (stateVersion discards those).
 */
const stateSchema = {
  parse(value) {
    if (!isRecord(value)) throw new TypeError('session cost state must be an object');
    if (!isRecord(value.byModel)) throw new TypeError('session cost state.byModel must be an object');
    const byModel = {};
    for (const [provider, models] of Object.entries(value.byModel)) {
      if (!isRecord(models)) throw new TypeError(`session cost state.byModel.${provider} must be an object`);
      byModel[provider] = {};
      for (const [model, rates] of Object.entries(models)) {
        if (!isRecord(rates)) throw new TypeError(`session cost state.byModel.${provider}.${model} must be an object`);
        byModel[provider][model] = {
          peak: assertBuckets(rates.peak, `byModel.${provider}.${model}.peak`),
          offpeak: assertBuckets(rates.offpeak, `byModel.${provider}.${model}.offpeak`),
        };
      }
    }
    let route = null;
    if (value.route !== null && value.route !== undefined) {
      if (!isRecord(value.route) || typeof value.route.provider !== 'string' || typeof value.route.model !== 'string') {
        throw new TypeError('session cost state.route must carry provider and model strings');
      }
      route = { provider: value.route.provider, model: value.route.model };
    }
    let last = null;
    if (value.last !== null && value.last !== undefined) {
      if (
        !isRecord(value.last)
        || !Number.isInteger(value.last.turn)
        || !Number.isInteger(value.last.step)
        || typeof value.last.provider !== 'string'
        || typeof value.last.model !== 'string'
        || !RATE_KEYS.includes(value.last.rate)
      ) {
        throw new TypeError('session cost state.last must carry turn, step, provider, model and rate');
      }
      last = {
        turn: value.last.turn,
        step: value.last.step,
        provider: value.last.provider,
        model: value.last.model,
        rate: value.last.rate,
        buckets: assertBuckets(value.last.buckets, 'last.buckets'),
      };
    }
    return { route, byModel, last };
  },
};

const viewSchema = {
  parse(value) {
    if (!isRecord(value)) throw new TypeError('session cost view must be an object');
    if (value.currency !== 'CNY' && value.currency !== 'USD') throw new TypeError('session cost view.currency must be CNY or USD');
    if (!nonNegative(value.amount)) throw new TypeError('session cost view.amount must be a non-negative number');
    if (!nonNegative(value.peakAmount) || !nonNegative(value.offpeakAmount)) throw new TypeError('session cost view time split must be non-negative');
    if (!Array.isArray(value.models) || value.models.some((model) => typeof model !== 'string')) throw new TypeError('session cost view.models must be strings');
    const view = {
      amount: value.amount,
      currency: value.currency,
      peakAmount: value.peakAmount,
      offpeakAmount: value.offpeakAmount,
      models: [...value.models],
    };
    for (const key of ['inputTokens', 'outputTokens', 'cacheReadTokens', 'cacheWriteTokens']) {
      if (!nonNegative(value[key])) throw new TypeError(`session cost view.${key} must be a non-negative number`);
      view[key] = value[key];
    }
    return view;
  },
};

function clampBuckets(buckets) {
  return {
    uncachedInputTokens: Math.max(0, buckets.uncachedInputTokens),
    outputTokens: Math.max(0, buckets.outputTokens),
    cacheReadTokens: Math.max(0, buckets.cacheReadTokens),
    cacheWriteTokens: Math.max(0, buckets.cacheWriteTokens),
  };
}

function priceBuckets(buckets, price) {
  return (
    buckets.uncachedInputTokens * price.input
    + buckets.cacheReadTokens * price.cacheRead
    + buckets.cacheWriteTokens * price.cacheWrite
    + buckets.outputTokens * price.output
  ) / MILLION;
}

function round6(value) {
  return Math.round(value * MILLION) / MILLION;
}

/** Price every model's peak and off-peak buckets and sum the session. */
function costOf(byModel, pricing) {
  const totals = emptyBuckets();
  let amount = 0;
  let peakAmount = 0;
  let offpeakAmount = 0;
  const models = [];

  for (const [provider, modelMap] of Object.entries(byModel)) {
    for (const [model, rates] of Object.entries(modelMap)) {
      const peak = clampBuckets(rates.peak);
      const offpeak = clampBuckets(rates.offpeak);
      const actual = addBuckets(peak, offpeak);
      for (const key of BUCKET_KEYS) totals[key] += actual[key];

      const price = pricing.models[`${provider}/${model}`]
        ?? pricing.models[model]
        ?? pricing.defaultPrice;
      const peakCost = priceBuckets(peak, price);
      const offpeakCost = priceBuckets(offpeak, price) * pricing.offPeakFactor;
      amount += peakCost + offpeakCost;
      peakAmount += peakCost;
      offpeakAmount += offpeakCost;

      const total = BUCKET_KEYS.reduce((sum, key) => sum + actual[key], 0);
      if (total > 0) models.push(`${provider}/${model}`);
    }
  }

  return Object.freeze({
    amount: round6(amount),
    currency: pricing.currency,
    peakAmount: round6(peakAmount),
    offpeakAmount: round6(offpeakAmount),
    models: Object.freeze(models),
    inputTokens: Math.round(totals.uncachedInputTokens),
    outputTokens: Math.round(totals.outputTokens),
    cacheReadTokens: Math.round(totals.cacheReadTokens),
    cacheWriteTokens: Math.round(totals.cacheWriteTokens),
  });
}

/** One definition per activation: the view cache is scoped to this price table. */
function makeDefinition(pricing) {
  /** Reuse the previous view while `byModel` is untouched (route-only events). */
  const views = new WeakMap();
  const view = (state) => {
    const cached = views.get(state.byModel);
    if (cached !== undefined) return cached;
    const computed = costOf(state.byModel, pricing);
    views.set(state.byModel, computed);
    return computed;
  };

  return {
    key: 'sessionCost',
    stateVersion: 2,
    stateSchema,
    init: () => ({ route: null, byModel: {}, last: null }),
    apply(state, event) {
      const route = routeOf(event);
      if (route !== null) {
        if (state.route !== null && state.route.provider === route.provider && state.route.model === route.model) return state;
        return { ...state, route };
      }

      if (event.type === 'llm/retry-started') {
        if (state.last === null) return state;
        const data = event.data;
        if (!isRecord(data) || data.turn !== state.last.turn || data.step !== state.last.step) return state;
        return { ...state, last: null };
      }

      if (event.type !== 'assistant/message' && event.type !== 'assistant/attempt') return state;
      const data = event.data;
      if (!isRecord(data) || !Number.isInteger(data.turn) || !Number.isInteger(data.step)) return state;
      const usage = usageOf(event);
      if (usage === undefined) return state;

      const buckets = bucketsOf(usage);
      const rate = isPeak(event.time) ? 'peak' : 'offpeak';
      const currentRoute = state.route ?? { provider: 'unknown', model: 'unknown' };
      const previous = state.last !== null && state.last.turn === data.turn && state.last.step === data.step
        ? state.last
        : null;
      if (
        previous !== null
        && previous.provider === currentRoute.provider
        && previous.model === currentRoute.model
        && previous.rate === rate
        && bucketsEqual(previous.buckets, buckets)
      ) {
        return state;
      }

      const byModel = {};
      for (const [provider, modelMap] of Object.entries(state.byModel)) {
        byModel[provider] = {};
        for (const [model, rates] of Object.entries(modelMap)) {
          byModel[provider][model] = {
            peak: { ...rates.peak },
            offpeak: { ...rates.offpeak },
          };
        }
      }

      if (previous !== null) {
        const entry = byModel[previous.provider]?.[previous.model];
        if (entry !== undefined) {
          entry[previous.rate] = subtractBuckets(entry[previous.rate], previous.buckets);
        }
      }

      const entry = byModel[currentRoute.provider]?.[currentRoute.model] ?? emptyRates();
      entry[rate] = addBuckets(entry[rate], buckets);
      byModel[currentRoute.provider] = {
        ...(byModel[currentRoute.provider] ?? {}),
        [currentRoute.model]: entry,
      };

      return {
        ...state,
        byModel,
        last: {
          turn: data.turn,
          step: data.step,
          provider: currentRoute.provider,
          model: currentRoute.model,
          rate,
          buckets,
        },
      };
    },
    wire: { viewSchema, view },
  };
}

/**
 * Mount the cost projection.
 *
 * @param ctx - Host context carrying `sessionProjections`.
 * @param config - optional row config: `currency`, `offPeakFactor`, `default`,
 *   and `models` price overrides. Prices are peak prices in currency units per
 *   1M tokens; off-peak usage is multiplied by `offPeakFactor`.
 */
export function apply(ctx, config) {
  const pricing = normalizePricing(config);
  ctx.effect(
    () => ctx.sessionProjections.register(makeDefinition(pricing)),
    'mc skin: session cost projection',
  );
}
