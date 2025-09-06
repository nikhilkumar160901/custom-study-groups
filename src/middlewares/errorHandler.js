import { fail } from '../utils/apiResponse.js';


export function errorHandler(err, req, res, next) {
const status = err.status || 500;
const code = err.code || 'INTERNAL_ERROR';
const details = err.details || (err.stack || '').toString();
return fail(res, status, err.message || 'Internal Server Error', code, details);
}