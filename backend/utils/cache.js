const NodeCache = require('node-cache');

// Cache with TTL from environment or default 5 minutes
const cache = new NodeCache({ 
  stdTTL: process.env.CACHE_TTL || 300,
  checkperiod: 60 
});

const getCacheKey = (prefix, params) => {
  return `${prefix}:${JSON.stringify(params)}`;
};

module.exports = {
  cache,
  getCacheKey
};