export class HttpError extends Error {
    constructor(status = 500, message = 'Internal Server Error', code = 'ERROR', details = '') {
        super(message);
        this.status = status;
        this.code = code;
        this.details = details;
    }
}