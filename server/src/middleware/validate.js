import { badRequest } from '../utils/ApiError.js';

export function validate(schema, target = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[target]);
    if (!result.success) {
      const formatted = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || target,
        message: issue.message,
      }));
      return next(badRequest('Validation failed. Please check your input.', formatted));
    }
    req[target] = result.data;
    return next();
  };
}
