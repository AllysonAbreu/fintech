const dateFormat = require('dateformat');

const MAX_LOGS = 1000;
const logs = [];
const SENSITIVE_TEXT_PATTERN = /\b(?:client[_-]?(?:id|secret|identifier|document)|company[_-]?document|document(?:o)?(?:[_ -]?number)?|cpf|cnpj|name|nome|access[_-]?token|authorization|email|phone|mobile|address|password|secret|api[_-]?key)\b/i;

const isFullySensitiveKey = (key) => {
       const normalizedKey = String(key).toLowerCase().replace(/[^a-z0-9]/g, '');
       return /(?:secret|password|passwd|token|authorization|cookie|apikey|email|phone|mobile|address|birth|username|clientid|identifier|barcode|cardnumber|cvv|pin|accountnumber|message|raw)/.test(normalizedKey)
              || /^(?:id|paymentid|transactionid|requestid|traceid|correlationid|protocolid|userid|companyid)$/.test(normalizedKey);
};

const isHalfMaskedKey = (key) => /(?:name|nome|document|documento|cpf|cnpj|passport|taxid|ssn)/i.test(String(key));
const isLetterOrNumber = (character) => /[\p{L}\p{N}]/u.test(character);

const maskHalf = (value) => {
       if (value === null || value === undefined) {
              return value;
       }

       const characters = Array.from(String(value));
       const sensitiveIndexes = characters
              .map((character, index) => isLetterOrNumber(character) ? index : -1)
              .filter((index) => index >= 0);
       const visibleCount = Math.floor(sensitiveIndexes.length / 2);
       const firstMaskedIndex = sensitiveIndexes[visibleCount];

       if (firstMaskedIndex === undefined) {
              return characters.join('');
       }

       return characters.map((character, index) => (
              isLetterOrNumber(character) && index >= firstMaskedIndex ? '*' : character
       )).join('');
};

const sanitize = (value, key) => {
       if (key && isFullySensitiveKey(key)) {
              return '[REDACTED]';
       }
       if (key && isHalfMaskedKey(key)) {
              return maskHalf(value);
       }
       if (Array.isArray(value)) {
              return value.map((item) => sanitize(item));
       }
       if (value && typeof value === 'object') {
              return Object.keys(value).reduce((result, property) => {
                     result[property] = sanitize(value[property], property);
                     return result;
              }, {});
       }
       if (typeof value === 'string') {
              try {
                     const parsed = JSON.parse(value);
                     if (parsed && typeof parsed === 'object') {
                            return JSON.stringify(sanitize(parsed));
                     }
              } catch (error) {
                     return SENSITIVE_TEXT_PATTERN.test(value) ? '[REDACTED LOG ENTRY]' : value;
              }
              return SENSITIVE_TEXT_PATTERN.test(value) ? '[REDACTED LOG ENTRY]' : value;
       }
       return value;
};

const log = (message) => {
       const sanitizedMessage = sanitize(message);
       logs.push({
              timestamp: dateFormat(new Date(), 'dd/mm/yyyy HH:MM:ss'),
              message: typeof sanitizedMessage === 'string'
                     ? sanitizedMessage
                     : JSON.stringify(sanitizedMessage),
              sanitized: true
       });

       if (logs.length > MAX_LOGS) {
              logs.shift();
       }
};

const getLogs = () => logs.map((entry) => {
       const message = entry.sanitized ? entry.message : sanitize(entry.message);
       return {
              timestamp: entry.timestamp,
              message: typeof message === 'string' ? message : JSON.stringify(message)
       };
});

module.exports = { log, getLogs };
