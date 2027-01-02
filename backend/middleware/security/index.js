const { helmetSecurity } = require("./helmet.middleware");
const { getMongoHealthStatus, mongoHealthGuard } = require("./mongoHealth.middleware");
const { preventNoSqlInjection } = require("./nosqlInjection.middleware");
const { preventSqlInjection } = require("./sqlInjection.middleware");
const { rejectXmlContentType, preventXmlInjection } = require("./xmlInjection.middleware");

module.exports = {
  helmetSecurity,
  getMongoHealthStatus,
  mongoHealthGuard,
  preventNoSqlInjection,
  preventSqlInjection,
  rejectXmlContentType,
  preventXmlInjection,
};
