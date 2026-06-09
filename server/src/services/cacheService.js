const NodeCache = require('node-cache');
const { CACHE_TTL } = require('../config/constants');

const cache = new NodeCache({ stdTTL: CACHE_TTL, checkperiod: 120 });

const get = (key) => cache.get(key);

const set = (key, value, ttl = CACHE_TTL) => cache.set(key, value, ttl);

const del = (key) => cache.del(key);

const flush = () => cache.flushAll();

const getStats = () => cache.getStats();

module.exports = { get, set, del, flush, getStats };
