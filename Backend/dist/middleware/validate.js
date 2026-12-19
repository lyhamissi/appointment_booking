"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = void 0;
const api_1 = require("../utils/api");
const validate = (schema, source = 'body') => (req, _res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
        const message = result.error.issues.map((i) => `${i.path.join('.') || 'value'}: ${i.message}`).join('; ');
        return next(new api_1.AppError(400, message, 'VALIDATION_ERROR'));
    }
    req[source] = result.data;
    next();
};
exports.validate = validate;
