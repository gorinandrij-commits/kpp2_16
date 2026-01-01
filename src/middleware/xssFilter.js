const createDOMPurify = require("dompurify");
const { JSDOM } = require("jsdom");

const window = new JSDOM("").window;
const DOMPurify = createDOMPurify(window);

const xssFilterOutput = (req, res, next) => {
  const originalJson = res.json;

  res.json = function (data) {
    const sanitize = (obj) => {
      if (typeof obj === "string") {
        return DOMPurify.sanitize(obj, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] });
      }
      if (Array.isArray(obj)) return obj.map(sanitize);
      if (typeof obj === "object" && obj !== null) {
        const newObj = {};
        for (const key in obj) newObj[key] = sanitize(obj[key]);
        return newObj;
      }
      return obj;
    };

    originalJson.call(this, sanitize(data));
  };

  next();
};

module.exports = { xssFilterOutput };
